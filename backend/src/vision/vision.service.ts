import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthContext } from '../auth/auth.service';
import { AuditService } from '../shared/audit/audit.service';
import { ImageProcessor } from '../shared/images/image-processor';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import type { CreateVisualGoalDto } from './dto/create-visual-goal.dto';
import type { ListVisualGoalsDto } from './dto/list-visual-goals.dto';
import type { UpdateVisualGoalDto } from './dto/update-visual-goal.dto';
import { toVisualGoalResponse, type VisualGoalResponse } from './vision-response.mapper';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export interface VisionStatistics {
  total: number;
  completed: number;
  in_progress: number;
  not_started: number;
  overall_percentage: number;
}

export interface UploadedFileInput {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

@Injectable()
export class VisionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly imageProcessor: ImageProcessor,
    private readonly storage: S3StorageAdapter,
  ) {}

  async create(
    userId: string,
    dto: CreateVisualGoalDto,
    file: UploadedFileInput,
    ctx: AuthContext,
  ): Promise<VisualGoalResponse> {
    const goal = await this.prisma.goal.findFirst({
      where: { id: dto.linkedGoalId, userId },
    });
    if (!goal) {
      throw new BadRequestException({
        code: 'INVALID_LINKED_GOAL',
        message: 'Linked goal does not exist or does not belong to you',
      });
    }

    const processed = await this.imageProcessor.processVisionImage(file.buffer, file.mimetype);

    const stored = await this.storage.save(processed.buffer, processed.mimeType, userId);

    let createdId: string;
    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const vg = await tx.visualGoal.create({
          data: {
            userId,
            goalId: dto.linkedGoalId,
            title: dto.title,
            description: dto.description?.trim() || null,
            targetDate: dto.targetDate ? new Date(dto.targetDate) : null,
          },
        });
        await tx.image.create({
          data: {
            userId,
            key: stored.key,
            mimeType: processed.mimeType,
            sizeBytes: processed.sizeBytes,
            width: processed.width,
            height: processed.height,
            visualGoalId: vg.id,
          },
        });
        return vg;
      });
      createdId = created.id;
    } catch (err) {
      await this.storage.delete(stored.key);
      throw err;
    }

    await this.auditService.log({
      userId,
      action: 'VISUAL_GOAL_CREATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { visualGoalId: createdId, goalId: dto.linkedGoalId },
    });

    return this.fetchAndMap(userId, createdId);
  }

  async list(userId: string, query: ListVisualGoalsDto) {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = {
      userId,
      goal: { status: { not: 'COMPLETED' as const } },
    };

    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.visualGoal.findMany({
          where,
          include: { goal: true, image: true },
          // Alphabetical DESC on status: 'NOT_STARTED' > 'IN_PROGRESS' > 'COMPLETED'
          // matches spec §3.7.5 (NOT_STARTED first, IN_PROGRESS, then COMPLETED).
          orderBy: [
            { goal: { status: 'desc' } },
            { goal: { progress: 'desc' } },
            { createdAt: 'desc' },
          ],
          take: limit + 1,
          ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        }),
        this.prisma.visualGoal.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1].id : null;

      return {
        data: items.map(toVisualGoalResponse),
        next_cursor: nextCursor,
        has_more: hasMore,
        total,
      };
    } catch (err) {
      if ((err as { code?: string }).code === 'P2025') {
        throw new BadRequestException({
          code: 'INVALID_CURSOR',
          message: 'Cursor is invalid',
        });
      }
      throw err;
    }
  }

  async listCompleted(userId: string, query: ListVisualGoalsDto) {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = {
      userId,
      goal: { status: 'COMPLETED' as const },
    };

    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.visualGoal.findMany({
          where,
          include: { goal: true, image: true },
          orderBy: [{ goal: { completedAt: 'desc' } }, { createdAt: 'desc' }],
          take: limit + 1,
          ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        }),
        this.prisma.visualGoal.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1].id : null;

      return {
        data: items.map(toVisualGoalResponse),
        next_cursor: nextCursor,
        has_more: hasMore,
        total,
      };
    } catch (err) {
      if ((err as { code?: string }).code === 'P2025') {
        throw new BadRequestException({
          code: 'INVALID_CURSOR',
          message: 'Cursor is invalid',
        });
      }
      throw err;
    }
  }

  async statistics(userId: string): Promise<VisionStatistics> {
    const goals = await this.prisma.goal.findMany({
      where: { VisualGoal: { some: { userId } } },
      select: { status: true, progress: true },
    });

    const total = goals.length;
    const completed = goals.filter((g) => g.status === 'COMPLETED').length;
    const inProgress = goals.filter((g) => g.status === 'IN_PROGRESS').length;
    const notStarted = goals.filter((g) => g.status === 'NOT_STARTED').length;
    const overall =
      total === 0 ? 0 : Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / total);

    return {
      total,
      completed,
      in_progress: inProgress,
      not_started: notStarted,
      overall_percentage: overall,
    };
  }

  async getById(userId: string, id: string): Promise<VisualGoalResponse> {
    const vg = await this.prisma.visualGoal.findFirst({
      where: { id, userId },
      include: { goal: true, image: true },
    });
    if (!vg) {
      throw new NotFoundException({
        code: 'VISUAL_GOAL_NOT_FOUND',
        message: 'Visual goal not found',
      });
    }
    return toVisualGoalResponse(vg);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateVisualGoalDto,
    ctx: AuthContext,
  ): Promise<VisualGoalResponse> {
    const existing = await this.prisma.visualGoal.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'VISUAL_GOAL_NOT_FOUND',
        message: 'Visual goal not found',
      });
    }

    if (dto.linkedGoalId !== undefined) {
      const goal = await this.prisma.goal.findFirst({
        where: { id: dto.linkedGoalId, userId },
      });
      if (!goal) {
        throw new BadRequestException({
          code: 'INVALID_LINKED_GOAL',
          message: 'Linked goal does not exist or does not belong to you',
        });
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.targetDate !== undefined) {
      data.targetDate = new Date(dto.targetDate);
    }
    if (dto.linkedGoalId !== undefined) data.goalId = dto.linkedGoalId;

    if (Object.keys(data).length > 0) {
      await this.prisma.visualGoal.update({
        where: { id },
        data,
      });

      await this.auditService.log({
        userId,
        action: 'VISUAL_GOAL_UPDATED',
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        metadata: { visualGoalId: id, fields: Object.keys(data) },
      });
    }

    return this.fetchAndMap(userId, id);
  }

  async replaceImage(
    userId: string,
    id: string,
    file: UploadedFileInput,
    ctx: AuthContext,
  ): Promise<VisualGoalResponse> {
    const existing = await this.prisma.visualGoal.findFirst({
      where: { id, userId },
      include: { image: true },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'VISUAL_GOAL_NOT_FOUND',
        message: 'Visual goal not found',
      });
    }

    const processed = await this.imageProcessor.processVisionImage(file.buffer, file.mimetype);

    const stored = await this.storage.save(processed.buffer, processed.mimeType, userId);

    try {
      await this.prisma.$transaction(async (tx) => {
        if (existing.image) {
          await tx.image.delete({ where: { id: existing.image.id } });
        }
        await tx.image.create({
          data: {
            userId,
            key: stored.key,
            mimeType: processed.mimeType,
            sizeBytes: processed.sizeBytes,
            width: processed.width,
            height: processed.height,
            visualGoalId: existing.id,
          },
        });
      });
    } catch (err) {
      await this.storage.delete(stored.key);
      throw err;
    }

    if (existing.image) {
      await this.storage.delete(existing.image.key);
    }

    await this.auditService.log({
      userId,
      action: 'VISUAL_GOAL_IMAGE_REPLACED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { visualGoalId: id },
    });

    return this.fetchAndMap(userId, id);
  }

  async remove(userId: string, id: string, ctx: AuthContext): Promise<void> {
    const existing = await this.prisma.visualGoal.findFirst({
      where: { id, userId },
      include: { image: true },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'VISUAL_GOAL_NOT_FOUND',
        message: 'Visual goal not found',
      });
    }

    await this.prisma.visualGoal.delete({ where: { id } });

    if (existing.image) {
      await this.storage.delete(existing.image.key);
    }

    await this.auditService.log({
      userId,
      action: 'VISUAL_GOAL_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { visualGoalId: id },
    });
  }

  private async fetchAndMap(userId: string, id: string): Promise<VisualGoalResponse> {
    const vg = await this.prisma.visualGoal.findFirst({
      where: { id, userId },
      include: { goal: true, image: true },
    });
    if (!vg) {
      throw new NotFoundException({
        code: 'VISUAL_GOAL_NOT_FOUND',
        message: 'Visual goal not found',
      });
    }
    return toVisualGoalResponse(vg);
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthContext } from '../auth/auth.service';
import { AuditService } from '../shared/audit/audit.service';
import { NotificationService } from '../shared/notifications/notification.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import type { CreateGoalDto } from './dto/create-goal.dto';
import type { CreateSubtaskDto } from './dto/create-subtask.dto';
import type { ListGoalsDto } from './dto/list-goals.dto';
import {
  toGoalResponse,
  type GoalResponse,
  type GoalRow,
  type SubtaskRow,
} from './goal-response.mapper';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export interface GoalStatistics {
  total: number;
  completed: number;
  in_progress: number;
  not_started: number;
  overall_percentage: number;
}

@Injectable()
export class GoalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly notificationService: NotificationService,
    private readonly storage: S3StorageAdapter,
  ) {}

  async create(userId: string, dto: CreateGoalDto, ctx: AuthContext): Promise<GoalResponse> {
    const start = new Date(dto.startDate);
    const end = new Date(dto.deadline);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException({
        code: 'INVALID_DATE',
        message: 'Invalid date format',
      });
    }
    if (end < start) {
      throw new BadRequestException({
        code: 'INVALID_DATE_RANGE',
        message: 'Deadline must not be earlier than start date',
      });
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const goal = await tx.goal.create({
        data: {
          user: { connect: { id: userId } },
          name: dto.name,
          description: dto.description ?? null,
          startDate: start,
          deadline: end,
          priority: dto.priority,
          status: 'NOT_STARTED',
          progress: 0,
        },
      });

      const allSubtasks: SubtaskRow[] = [];

      const createTree = async (
        subtasks: CreateSubtaskDto[],
        parentId: string | null,
      ): Promise<void> => {
        for (const st of subtasks) {
          const created = await tx.goalSubtask.create({
            data: {
              name: st.name,
              goalId: goal.id,
              parentSubtaskId: parentId,
            },
          });
          allSubtasks.push(created);
          if (st.subtasks && st.subtasks.length > 0) {
            await createTree(st.subtasks, created.id);
          }
        }
      };

      if (dto.subtasks && dto.subtasks.length > 0) {
        await createTree(dto.subtasks, null);
      }

      return { goal, subtasks: allSubtasks };
    });

    await this.auditService.log({
      userId,
      action: 'GOAL_CREATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { goalId: result.goal.id },
    });

    return toGoalResponse(result.goal, result.subtasks);
  }

  async list(userId: string, query: ListGoalsDto) {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = {
      userId,
      ...(query.priority ? { priority: query.priority } : {}),
    };

    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.goal.findMany({
          where,
          orderBy: [{ deadline: 'asc' }, { id: 'asc' }],
          take: limit + 1,
          ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        }),
        this.prisma.goal.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1].id : null;

      return {
        data: items.map((g) => toGoalResponse(g, [])),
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

  async listCompleted(userId: string, query: ListGoalsDto) {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = { userId, status: 'COMPLETED' };

    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.goal.findMany({
          where,
          orderBy: [{ completedAt: 'desc' }, { id: 'asc' }],
          take: limit + 1,
          ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        }),
        this.prisma.goal.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1].id : null;

      return {
        data: items.map((g) => toGoalResponse(g, [])),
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

  async getById(userId: string, goalId: string): Promise<GoalResponse> {
    const goal = await this.prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: { subtasks: true },
    });
    if (!goal) {
      throw new NotFoundException({
        code: 'GOAL_NOT_FOUND',
        message: 'Goal not found',
      });
    }
    return toGoalResponse(goal, goal.subtasks);
  }

  async remove(userId: string, goalId: string, ctx: AuthContext): Promise<void> {
    // Collect image keys of linked visual goals before DB cascade removes them.
    const visualGoals = await this.prisma.visualGoal.findMany({
      where: { goalId, userId },
      include: { image: true },
    });
    const imageKeys = visualGoals.map((vg) => vg.image?.key).filter((k): k is string => !!k);

    const result = await this.prisma.goal.deleteMany({
      where: { id: goalId, userId },
    });
    if (result.count === 0) {
      throw new NotFoundException({
        code: 'GOAL_NOT_FOUND',
        message: 'Goal not found',
      });
    }

    for (const key of imageKeys) {
      await this.storage.delete(key);
    }

    await this.auditService.log({
      userId,
      action: 'GOAL_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { goalId },
    });
  }

  async statistics(userId: string): Promise<GoalStatistics> {
    const goals = await this.prisma.goal.findMany({
      where: { userId },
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

  async setSubtaskCompletion(
    userId: string,
    goalId: string,
    subtaskId: string,
    complete: boolean,
    ctx: AuthContext,
  ): Promise<GoalResponse> {
    const goal = await this.prisma.goal.findFirst({
      where: { id: goalId, userId },
      include: { subtasks: true },
    });
    if (!goal) {
      throw new NotFoundException({
        code: 'GOAL_NOT_FOUND',
        message: 'Goal not found',
      });
    }

    const subtask = goal.subtasks.find((s) => s.id === subtaskId);
    if (!subtask) {
      throw new NotFoundException({
        code: 'SUBTASK_NOT_FOUND',
        message: 'Subtask not found',
      });
    }

    const hasChildren = goal.subtasks.some((s) => s.parentSubtaskId === subtaskId);
    if (hasChildren) {
      throw new BadRequestException({
        code: 'NON_TERMINAL_SUBTASK',
        message: 'Only terminal subtasks can be marked completed',
      });
    }

    const now = new Date();
    const updatedFlat: SubtaskRow[] = goal.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completedAt: complete ? now : null } : s,
    );

    const ancestorUpdates: Array<{ id: string; completedAt: Date | null }> = [];
    let parentId: string | null = subtask.parentSubtaskId;
    while (parentId) {
      const parent = updatedFlat.find((s) => s.id === parentId);
      if (!parent) break;
      const children = updatedFlat.filter((s) => s.parentSubtaskId === parentId);
      const allDone = children.length > 0 && children.every((c) => c.completedAt !== null);
      const parentCompletedAt: Date | null = allDone
        ? new Date(Math.max(...children.map((c) => c.completedAt!.getTime())))
        : null;
      parent.completedAt = parentCompletedAt;
      ancestorUpdates.push({ id: parent.id, completedAt: parentCompletedAt });
      parentId = parent.parentSubtaskId;
    }

    const terminals = updatedFlat.filter(
      (s) => !updatedFlat.some((c) => c.parentSubtaskId === s.id),
    );
    const totalTerminal = terminals.length;
    const completedTerminal = terminals.filter((s) => s.completedAt !== null).length;
    const progress =
      totalTerminal === 0 ? 0 : Math.round((completedTerminal / totalTerminal) * 100);

    let status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED';
    if (progress === 0) status = 'NOT_STARTED';
    else if (progress === 100) status = 'COMPLETED';
    else status = 'IN_PROGRESS';

    const wasCompleted = goal.status === 'COMPLETED';
    const completedAt = status === 'COMPLETED' ? (wasCompleted ? goal.completedAt : now) : null;

    await this.prisma.$transaction([
      this.prisma.goalSubtask.update({
        where: { id: subtaskId },
        data: { completedAt: complete ? now : null },
      }),
      ...ancestorUpdates.map((u) =>
        this.prisma.goalSubtask.update({
          where: { id: u.id },
          data: { completedAt: u.completedAt },
        }),
      ),
      this.prisma.goal.update({
        where: { id: goal.id },
        data: { progress, status, completedAt },
      }),
    ]);

    if (status === 'COMPLETED' && !wasCompleted) {
      await this.notificationService.create({
        userId,
        type: 'GOAL_COMPLETED',
        title: 'Goal completed',
        message: `Your goal "${goal.name}" has been completed.`,
        dedupKey: `goal_completed:${goal.id}`,
        metadata: { goalId: goal.id, goalName: goal.name },
      });
    }

    await this.auditService.log({
      userId,
      action: complete ? 'SUBTASK_COMPLETED' : 'SUBTASK_UNCOMPLETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { goalId: goal.id, subtaskId, progress, status },
    });

    const updatedGoal: GoalRow = {
      ...goal,
      progress,
      status,
      completedAt,
    };
    return toGoalResponse(updatedGoal, updatedFlat);
  }
}

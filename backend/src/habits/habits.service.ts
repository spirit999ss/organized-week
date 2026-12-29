import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthContext } from '../auth/auth.service';
import { AuditService } from '../shared/audit/audit.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import type { CreateHabitDto } from './dto/create-habit.dto';
import type { ListHabitsDto } from './dto/list-habits.dto';
import type { UpdateHabitDto } from './dto/update-habit.dto';
import type { UpsertHabitRecordDto } from './dto/upsert-record.dto';
import { toHabitResponse, type HabitResponse } from './habit-response.mapper';

const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

export interface HabitStatistics {
  total: number;
  active: number;
  completed: number;
  archived: number;
  overall_percentage: number;
}

function dateOnlyUTC(d: Date | string): Date {
  const dt = typeof d === 'string' ? new Date(d) : d;
  return new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
}

function todayUTC(): Date {
  return dateOnlyUTC(new Date());
}

@Injectable()
export class HabitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(userId: string, dto: CreateHabitDto, ctx: AuthContext): Promise<HabitResponse> {
    const start = dateOnlyUTC(dto.startDate);

    const created = await this.prisma.habit.create({
      data: {
        userId,
        name: dto.name.trim(),
        description: dto.description?.trim() || null,
        targetQuantity: dto.targetQuantity ?? null,
        unit: dto.unit?.trim() || null,
        targetDurationDays: dto.targetDurationDays ?? null,
        startDate: start,
        scheduledWeekdays: dto.scheduledWeekdays,
        mandatory: dto.mandatory ?? false,
        subtasks: dto.subtasks
          ? {
              create: dto.subtasks.map((s, idx) => ({
                name: s.name.trim(),
                position: idx,
              })),
            }
          : undefined,
      },
      include: { subtasks: true, records: true },
    });

    await this.auditService.log({
      userId,
      action: 'HABIT_CREATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { habitId: created.id },
    });

    return toHabitResponse(created);
  }

  async list(userId: string, query: ListHabitsDto) {
    const limit = Math.min(query.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = {
      userId,
      ...(query.includeArchived ? {} : { archivedAt: null }),
    };

    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.habit.findMany({
          where,
          include: { subtasks: true, records: true },
          orderBy: [{ mandatory: 'desc' }, { createdAt: 'desc' }],
          take: limit + 1,
          ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
        }),
        this.prisma.habit.count({ where }),
      ]);

      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      const nextCursor = hasMore ? items[items.length - 1].id : null;
      const today = todayUTC();

      return {
        data: items.map((h) => toHabitResponse(h, today)),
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

  async getById(userId: string, id: string): Promise<HabitResponse> {
    const habit = await this.prisma.habit.findFirst({
      where: { id, userId },
      include: { subtasks: true, records: true },
    });
    if (!habit) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }
    return toHabitResponse(habit);
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateHabitDto,
    ctx: AuthContext,
  ): Promise<HabitResponse> {
    const existing = await this.prisma.habit.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.description !== undefined) {
      data.description = dto.description.trim() || null;
    }
    if (dto.targetQuantity !== undefined) {
      data.targetQuantity = dto.targetQuantity;
    }
    if (dto.unit !== undefined) data.unit = dto.unit.trim() || null;
    if (dto.targetDurationDays !== undefined) {
      data.targetDurationDays = dto.targetDurationDays;
    }
    if (dto.startDate !== undefined) {
      data.startDate = dateOnlyUTC(dto.startDate);
    }
    if (dto.scheduledWeekdays !== undefined) {
      data.scheduledWeekdays = dto.scheduledWeekdays;
    }
    if (dto.mandatory !== undefined) data.mandatory = dto.mandatory;

    if (Object.keys(data).length > 0) {
      await this.prisma.habit.update({ where: { id }, data });
      await this.auditService.log({
        userId,
        action: 'HABIT_UPDATED',
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        metadata: { habitId: id, fields: Object.keys(data) },
      });
    }

    return this.fetchAndMap(userId, id);
  }

  async archive(userId: string, id: string, ctx: AuthContext): Promise<HabitResponse> {
    const existing = await this.prisma.habit.findFirst({
      where: { id, userId },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }
    if (!existing.archivedAt) {
      await this.prisma.habit.update({
        where: { id },
        data: { archivedAt: new Date() },
      });
      await this.auditService.log({
        userId,
        action: 'HABIT_ARCHIVED',
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        metadata: { habitId: id },
      });
    }
    return this.fetchAndMap(userId, id);
  }

  async remove(userId: string, id: string, ctx: AuthContext): Promise<void> {
    const result = await this.prisma.habit.deleteMany({
      where: { id, userId },
    });
    if (result.count === 0) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }
    await this.auditService.log({
      userId,
      action: 'HABIT_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { habitId: id },
    });
  }

  async upsertRecord(
    userId: string,
    habitId: string,
    dto: UpsertHabitRecordDto,
    ctx: AuthContext,
  ): Promise<HabitResponse> {
    const habit = await this.prisma.habit.findFirst({
      where: { id: habitId, userId },
    });
    if (!habit) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }

    const date = dateOnlyUTC(dto.date);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException({
        code: 'INVALID_DATE',
        message: 'Invalid date format',
      });
    }

    const today = todayUTC();
    if (date.getTime() > today.getTime()) {
      throw new BadRequestException({
        code: 'FUTURE_DATE_NOT_ALLOWED',
        message: 'Cannot record a future date',
      });
    }

    const habitStart = dateOnlyUTC(habit.startDate);
    if (date.getTime() < habitStart.getTime()) {
      throw new BadRequestException({
        code: 'DATE_BEFORE_START',
        message: 'Cannot record a date before the habit start date',
      });
    }

    const weekday = date.getUTCDay();
    if (!habit.scheduledWeekdays.includes(weekday)) {
      throw new BadRequestException({
        code: 'UNSCHEDULED_WEEKDAY',
        message: 'This date is not a scheduled weekday for this habit',
      });
    }

    await this.prisma.habitRecord.upsert({
      where: { uq_habit_records_habit_date: { habitId, date } },
      update: { status: dto.status },
      create: { habitId, date, status: dto.status },
    });

    await this.auditService.log({
      userId,
      action: 'HABIT_RECORD_UPSERTED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: {
        habitId,
        date: date.toISOString().slice(0, 10),
        status: dto.status,
      },
    });

    return this.fetchAndMap(userId, habitId);
  }

  async deleteRecord(
    userId: string,
    habitId: string,
    dateParam: string,
    ctx: AuthContext,
  ): Promise<HabitResponse> {
    const habit = await this.prisma.habit.findFirst({
      where: { id: habitId, userId },
    });
    if (!habit) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }

    const date = dateOnlyUTC(dateParam);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException({
        code: 'INVALID_DATE',
        message: 'Invalid date format',
      });
    }

    await this.prisma.habitRecord.deleteMany({
      where: { habitId, date },
    });

    await this.auditService.log({
      userId,
      action: 'HABIT_RECORD_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { habitId, date: date.toISOString().slice(0, 10) },
    });

    return this.fetchAndMap(userId, habitId);
  }

  async statistics(userId: string): Promise<HabitStatistics> {
    const habits = await this.prisma.habit.findMany({
      where: { userId, archivedAt: null },
      include: { subtasks: true, records: true },
    });

    const today = todayUTC();
    const responses = habits.map((h) => toHabitResponse(h, today));

    const total = responses.length;
    const completed = responses.filter((h) => h.status === 'COMPLETED').length;
    const active = total - completed;
    const archived = await this.prisma.habit.count({
      where: { userId, archivedAt: { not: null } },
    });
    const overall =
      total === 0 ? 0 : Math.round(responses.reduce((sum, h) => sum + h.progress, 0) / total);

    return {
      total,
      active,
      completed,
      archived,
      overall_percentage: overall,
    };
  }

  private async fetchAndMap(userId: string, id: string): Promise<HabitResponse> {
    const habit = await this.prisma.habit.findFirst({
      where: { id, userId },
      include: { subtasks: true, records: true },
    });
    if (!habit) {
      throw new NotFoundException({
        code: 'HABIT_NOT_FOUND',
        message: 'Habit not found',
      });
    }
    return toHabitResponse(habit);
  }
}

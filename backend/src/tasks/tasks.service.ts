import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { AuthContext } from '../auth/auth.service';
import { AuditService } from '../shared/audit/audit.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import type { CreateTaskDto } from './dto/create-task.dto';
import type { ListTasksDto } from './dto/list-tasks.dto';
import { toTaskResponse, type TaskResponse } from './task-response.mapper';

const DEFAULT_LIMIT = 20,
  MAX_LIMIT = 100;
const dUTC = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d;
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()));
};

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(userId: string, dto: CreateTaskDto, ctx: AuthContext): Promise<TaskResponse> {
    const s = dUTC(dto.startDate),
      due = dUTC(dto.dueDate),
      sch = dUTC(dto.scheduledDate);
    if ([s, due, sch].some((x) => Number.isNaN(x.getTime()))) {
      throw new BadRequestException({ code: 'INVALID_DATE', message: 'Invalid date' });
    }
    if (due < s) {
      throw new BadRequestException({
        code: 'INVALID_DATE_RANGE',
        message: 'dueDate must be >= startDate',
      });
    }
    const created = await this.prisma.task.create({
      data: {
        userId,
        title: dto.title.trim(),
        description: dto.description?.trim() || null,
        startDate: s,
        dueDate: due,
        scheduledDate: sch,
        priority: dto.priority,
        ...(dto.subtasks && dto.subtasks.length > 0
          ? {
              subtasks: {
                create: dto.subtasks.map((x, i) => ({ name: x.name.trim(), position: i })),
              },
            }
          : {}),
      },
      include: { subtasks: true },
    });
    await this.auditService.log({
      userId,
      action: 'TASK_CREATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId: created.id },
    });
    return toTaskResponse(created);
  }

  async list(userId: string, q: ListTasksDto) {
    const limit = Math.min(q.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const filter = q.filter ?? 'PENDING';
    const where = {
      userId,
      ...(filter === 'COMPLETED' ? { completedAt: { not: null } } : { completedAt: null }),
    };
    try {
      const [rows, total] = await this.prisma.$transaction([
        this.prisma.task.findMany({
          where,
          include: { subtasks: true },
          orderBy: [{ scheduledDate: 'asc' }, { createdAt: 'asc' }],
          take: limit + 1,
          ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
        }),
        this.prisma.task.count({ where }),
      ]);
      const hasMore = rows.length > limit;
      const items = hasMore ? rows.slice(0, limit) : rows;
      return {
        data: items.map(toTaskResponse),
        next_cursor: hasMore ? items[items.length - 1].id : null,
        has_more: hasMore,
        total,
      };
    } catch (err) {
      if ((err as { code?: string }).code === 'P2025') {
        throw new BadRequestException({ code: 'INVALID_CURSOR', message: 'Cursor is invalid' });
      }
      throw err;
    }
  }

  async weekly(
    userId: string,
    startDateStr: string,
  ): Promise<{ data: Record<string, TaskResponse[]> }> {
    const start = dUTC(startDateStr);
    if (Number.isNaN(start.getTime())) {
      throw new BadRequestException({ code: 'INVALID_DATE', message: 'Invalid date' });
    }
    const end = new Date(start.getTime() + 6 * 86400000);
    const rows = await this.prisma.task.findMany({
      where: { userId, scheduledDate: { gte: start, lte: end }, completedAt: null },
      include: { subtasks: true },
      orderBy: [{ priority: 'desc' }, { createdAt: 'asc' }],
    });
    const data: Record<string, TaskResponse[]> = {};
    for (const t of rows) {
      const key = t.scheduledDate.toISOString().slice(0, 10);
      (data[key] = data[key] || []).push(toTaskResponse(t));
    }
    return { data };
  }

  async getById(userId: string, id: string): Promise<TaskResponse> {
    const t = await this.prisma.task.findFirst({
      where: { id, userId },
      include: { subtasks: true },
    });
    if (!t) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    return toTaskResponse(t);
  }

  async reprogram(
    userId: string,
    id: string,
    scheduledDateStr: string,
    ctx: AuthContext,
  ): Promise<TaskResponse> {
    const t = await this.prisma.task.findFirst({
      where: { id, userId },
      include: { subtasks: true },
    });
    if (!t) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    if (t.completedAt !== null) {
      throw new BadRequestException({
        code: 'TASK_ALREADY_COMPLETED',
        message: 'Cannot reprogram a completed task',
      });
    }
    const sch = dUTC(scheduledDateStr);
    if (Number.isNaN(sch.getTime())) {
      throw new BadRequestException({ code: 'INVALID_DATE', message: 'Invalid date' });

      const userRow = await this.prisma.user.findUnique({
        where: { id: userId },
        select: { timezone: true },
      });
      const userTz = userRow?.timezone || 'UTC';
      const todayLocalStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: userTz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date());
      const todayLocal = dUTC(todayLocalStr);
      if (sch.getTime() < todayLocal.getTime()) {
        throw new BadRequestException({
          code: 'PAST_DATE_NOT_ALLOWED',
          message: 'Cannot reprogram to a date in the past',
        });
      }
    }
    await this.prisma.task.update({ where: { id }, data: { scheduledDate: sch } });
    await this.auditService.log({
      userId,
      action: 'TASK_REPROGRAMMED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId: id, newDate: scheduledDateStr },
    });
    const updated = await this.prisma.task.findFirst({
      where: { id },
      include: { subtasks: true },
    });
    return toTaskResponse(updated!);
  }

  async toggleSubtask(
    userId: string,
    taskId: string,
    subtaskId: string,
    complete: boolean,
    ctx: AuthContext,
  ): Promise<TaskResponse> {
    const t = await this.prisma.task.findFirst({
      where: { id: taskId, userId },
      include: { subtasks: true },
    });
    if (!t) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    const st = t.subtasks.find((s) => s.id === subtaskId);
    if (!st)
      throw new NotFoundException({ code: 'SUBTASK_NOT_FOUND', message: 'Subtask not found' });
    const now = new Date();
    const updatedSubs = t.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completedAt: complete ? now : null } : s,
    );
    const allDone = updatedSubs.length > 0 && updatedSubs.every((s) => s.completedAt !== null);
    const newCompletedAt = allDone ? (t.completedAt ?? now) : null;
    await this.prisma.$transaction([
      this.prisma.taskSubtask.update({
        where: { id: subtaskId },
        data: { completedAt: complete ? now : null },
      }),
      this.prisma.task.update({ where: { id: taskId }, data: { completedAt: newCompletedAt } }),
    ]);
    await this.auditService.log({
      userId,
      action: complete ? 'SUBTASK_COMPLETED' : 'SUBTASK_UNCOMPLETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId, subtaskId, completed: complete },
    });
    return this.getById(userId, taskId);
  }

  async completeManual(userId: string, id: string, ctx: AuthContext): Promise<TaskResponse> {
    const t = await this.prisma.task.findFirst({
      where: { id, userId },
      include: { subtasks: true },
    });
    if (!t) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    if (t.subtasks.length > 0) {
      throw new BadRequestException({
        code: 'HAS_SUBTASKS',
        message: 'Tasks with subtasks complete automatically when all subtasks are done',
      });
    }
    if (t.completedAt !== null) return toTaskResponse(t);
    const now = new Date();
    await this.prisma.task.update({ where: { id }, data: { completedAt: now } });
    await this.auditService.log({
      userId,
      action: 'TASK_COMPLETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId: id },
    });
    return this.getById(userId, id);
  }

  async uncompleteManual(userId: string, id: string, ctx: AuthContext): Promise<TaskResponse> {
    const t = await this.prisma.task.findFirst({
      where: { id, userId },
      include: { subtasks: true },
    });
    if (!t) throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    if (t.completedAt === null) return toTaskResponse(t);
    await this.prisma.task.update({ where: { id }, data: { completedAt: null } });
    await this.auditService.log({
      userId,
      action: 'TASK_UNCOMPLETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId: id },
    });
    return this.getById(userId, id);
  }

  async remove(userId: string, id: string, ctx: AuthContext): Promise<void> {
    const r = await this.prisma.task.deleteMany({ where: { id, userId } });
    if (r.count === 0)
      throw new NotFoundException({ code: 'TASK_NOT_FOUND', message: 'Task not found' });
    await this.auditService.log({
      userId,
      action: 'TASK_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { taskId: id },
    });
  }
}

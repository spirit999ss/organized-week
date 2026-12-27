import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TasksService } from './tasks.service';

const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };
const baseTask = () => ({
  id: 'task-1',
  userId: 'user-id',
  title: 'Do X',
  description: null as string | null,
  startDate: new Date('2026-12-27'),
  dueDate: new Date('2026-12-30'),
  scheduledDate: new Date('2026-12-27'),
  priority: 'MEDIUM',
  completedAt: null as Date | null,
  createdAt: new Date(),
  updatedAt: new Date(),
  subtasks: [] as {
    id: string;
    taskId: string;
    name: string;
    position: number;
    completedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }[],
});

describe('TasksService', () => {
  let svc: TasksService;
  let prisma: {
    task: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
      count: jest.Mock;
    };
    taskSubtask: { update: jest.Mock };
    $transaction: jest.Mock;
  };
  let audit: { log: jest.Mock };

  beforeEach(() => {
    prisma = {
      task: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        deleteMany: jest.fn(),
        count: jest.fn(),
      },
      taskSubtask: { update: jest.fn().mockResolvedValue({}) },
      $transaction: jest.fn((a: unknown) =>
        Array.isArray(a) ? Promise.all(a) : Promise.resolve(),
      ),
    };
    audit = { log: jest.fn().mockResolvedValue(undefined) };
    svc = new TasksService(prisma as unknown as PrismaService, audit as unknown as AuditService);
  });

  it('create builds task with subtasks', async () => {
    prisma.task.create.mockResolvedValue({
      ...baseTask(),
      subtasks: [
        {
          id: 's1',
          taskId: 'task-1',
          name: 'Part 1',
          position: 0,
          completedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    });
    const r = await svc.create(
      'user-id',
      {
        title: 'Do X',
        startDate: '2026-12-27',
        dueDate: '2026-12-30',
        scheduledDate: '2026-12-27',
        priority: 'MEDIUM',
        subtasks: [{ name: 'Part 1' }],
      },
      ctx,
    );
    expect(r.subtasks).toHaveLength(1);
    expect(audit.log).toHaveBeenCalledWith(expect.objectContaining({ action: 'TASK_CREATED' }));
  });

  it('rejects dueDate before startDate', async () => {
    await expect(
      svc.create(
        'user-id',
        {
          title: 'X',
          startDate: '2026-12-30',
          dueDate: '2026-12-27',
          scheduledDate: '2026-12-27',
          priority: 'LOW',
        },
        ctx,
      ),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('completeManual only works for tasks without subtasks', async () => {
    prisma.task.findFirst.mockResolvedValue({
      ...baseTask(),
      subtasks: [
        {
          id: 's1',
          taskId: 'task-1',
          name: 'x',
          position: 0,
          completedAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ],
    });
    await expect(svc.completeManual('user-id', 'task-1', ctx)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('toggleSubtask auto-completes task when last subtask done', async () => {
    const now = new Date();
    prisma.task.findFirst.mockResolvedValueOnce({
      ...baseTask(),
      subtasks: [
        {
          id: 's1',
          taskId: 'task-1',
          name: 'x',
          position: 0,
          completedAt: now,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 's2',
          taskId: 'task-1',
          name: 'y',
          position: 1,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
    });
    prisma.task.update.mockResolvedValueOnce({});
    prisma.task.findFirst.mockResolvedValueOnce({
      ...baseTask(),
      completedAt: new Date(),
      subtasks: [
        {
          id: 's1',
          taskId: 'task-1',
          name: 'x',
          position: 0,
          completedAt: now,
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 's2',
          taskId: 'task-1',
          name: 'y',
          position: 1,
          completedAt: now,
          createdAt: now,
          updatedAt: now,
        },
      ],
    });
    const r = await svc.toggleSubtask('user-id', 'task-1', 's2', true, ctx);
    expect(r.completed).toBe(true);
  });

  it('reprogram changes scheduledDate only', async () => {
    prisma.task.findFirst.mockResolvedValueOnce(baseTask());
    prisma.task.findFirst.mockResolvedValueOnce({
      ...baseTask(),
      scheduledDate: new Date('2027-01-05'),
    });
    const r = await svc.reprogram('user-id', 'task-1', '2027-01-05', ctx);
    expect(prisma.task.update).toHaveBeenCalledWith({
      where: { id: 'task-1' },
      data: { scheduledDate: new Date('2027-01-05T00:00:00.000Z') },
    });
    expect(r.scheduledDate).toBe('2027-01-05');
  });

  it('reprogram rejects completed tasks', async () => {
    prisma.task.findFirst.mockResolvedValue({ ...baseTask(), completedAt: new Date() });
    await expect(svc.reprogram('user-id', 'task-1', '2027-01-05', ctx)).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('remove throws TASK_NOT_FOUND when nothing deleted', async () => {
    prisma.task.deleteMany.mockResolvedValue({ count: 0 });
    await expect(svc.remove('user-id', 'x', ctx)).rejects.toBeInstanceOf(NotFoundException);
  });
});

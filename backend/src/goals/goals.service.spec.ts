import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { NotificationService } from '../shared/notifications/notification.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import { GoalsService } from './goals.service';

const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };

const baseGoal = () => ({
  id: 'goal-1',
  userId: 'user-id',
  name: 'Launch',
  description: null as string | null,
  startDate: new Date('2026-12-01'),
  deadline: new Date('2027-01-15'),
  priority: 'HIGH',
  status: 'NOT_STARTED',
  progress: 0,
  completedAt: null as Date | null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const sub = (id: string, parentId: string | null, completedAt: Date | null = null) => ({
  id,
  goalId: 'goal-1',
  parentSubtaskId: parentId,
  name: 'Sub ' + id,
  completedAt,
  createdAt: new Date('2026-12-01'),
  updatedAt: new Date('2026-12-01'),
});

describe('GoalsService', () => {
  let service: GoalsService;
  let prisma: {
    goal: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
      count: jest.Mock;
    };
    goalSubtask: { create: jest.Mock; update: jest.Mock };
    $transaction: jest.Mock;
    visualGoal: { findMany: jest.Mock };
  };
  let auditService: { log: jest.Mock };
  let notificationService: { create: jest.Mock };
  let storage: { delete: jest.Mock; save: jest.Mock; getPresignedGetUrl: jest.Mock };

  beforeEach(() => {
    prisma = {
      goal: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        deleteMany: jest.fn(),
        count: jest.fn(),
      },
      goalSubtask: {
        create: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
      },
      visualGoal: { findMany: jest.fn().mockResolvedValue([]) },
      $transaction: jest.fn((arg: unknown) => {
        if (Array.isArray(arg)) return Promise.all(arg);
        if (typeof arg === 'function') {
          return (arg as (t: unknown) => unknown)(prisma);
        }
        return Promise.resolve();
      }),
    };
    auditService = { log: jest.fn().mockResolvedValue(undefined) };
    notificationService = { create: jest.fn().mockResolvedValue(undefined) };
    storage = {
      delete: jest.fn().mockResolvedValue(undefined),
      save: jest.fn(),
      getPresignedGetUrl: jest.fn(),
    };
    service = new GoalsService(
      prisma as unknown as PrismaService,
      auditService as unknown as AuditService,
      notificationService as unknown as NotificationService,
      storage as unknown as S3StorageAdapter,
    );
  });

  describe('create', () => {
    it('creates a goal with nested subtasks in a transaction', async () => {
      prisma.goal.create.mockResolvedValue(baseGoal());
      let counter = 0;
      prisma.goalSubtask.create.mockImplementation(
        async ({ data }: { data: { parentSubtaskId: string | null } }) => {
          counter++;
          return sub('st-' + counter, data.parentSubtaskId, null);
        },
      );

      const result = await service.create(
        'user-id',
        {
          name: 'Launch',
          startDate: '2026-12-01',
          deadline: '2027-01-15',
          priority: 'HIGH',
          subtasks: [
            { name: 'Backend', subtasks: [{ name: 'AUTH' }, { name: 'GOALS' }] },
            { name: 'Frontend' },
          ],
        },
        ctx,
      );

      expect(prisma.$transaction).toHaveBeenCalledWith(expect.any(Function));
      expect(prisma.goal.create).toHaveBeenCalled();
      expect(prisma.goalSubtask.create).toHaveBeenCalledTimes(4);
      expect(result.subtasks).toHaveLength(2);
      expect(result.subtasks[0].subtasks).toHaveLength(2);
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'GOAL_CREATED' }),
      );
    });

    it('rejects when deadline is before start date', async () => {
      await expect(
        service.create(
          'user-id',
          {
            name: 'Launch',
            startDate: '2027-01-01',
            deadline: '2026-12-01',
            priority: 'HIGH',
          },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects invalid date', async () => {
      await expect(
        service.create(
          'user-id',
          {
            name: 'Launch',
            startDate: 'not-a-date',
            deadline: '2027-01-01',
            priority: 'HIGH',
          },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('creates goal without subtasks', async () => {
      prisma.goal.create.mockResolvedValue(baseGoal());
      const result = await service.create(
        'user-id',
        {
          name: 'Launch',
          startDate: '2026-12-01',
          deadline: '2027-01-15',
          priority: 'LOW',
        },
        ctx,
      );
      expect(prisma.goalSubtask.create).not.toHaveBeenCalled();
      expect(result.subtasks).toEqual([]);
    });
  });

  describe('list', () => {
    it('returns paginated items with has_more and next_cursor', async () => {
      prisma.goal.findMany.mockResolvedValue([
        baseGoal(),
        { ...baseGoal(), id: 'goal-2' },
        { ...baseGoal(), id: 'goal-3' },
      ]);
      prisma.goal.count.mockResolvedValue(3);

      const result = await service.list('user-id', { limit: 2 });

      expect(result.data).toHaveLength(2);
      expect(result.has_more).toBe(true);
      expect(result.next_cursor).toBe('goal-2');
      expect(result.total).toBe(3);
    });

    it('filters by priority', async () => {
      prisma.goal.findMany.mockResolvedValue([]);
      prisma.goal.count.mockResolvedValue(0);

      await service.list('user-id', { priority: 'HIGH' });

      expect(prisma.goal.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ priority: 'HIGH' }),
        }),
      );
    });

    it('throws INVALID_CURSOR for bad cursor', async () => {
      prisma.goal.findMany.mockRejectedValue({ code: 'P2025' });
      await expect(service.list('user-id', { cursor: 'bad' })).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('getById', () => {
    it('returns goal with subtasks tree', async () => {
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        subtasks: [sub('a', null), sub('a1', 'a')],
      });

      const result = await service.getById('user-id', 'goal-1');

      expect(result.subtasks).toHaveLength(1);
      expect(result.subtasks[0].subtasks).toHaveLength(1);
    });

    it('throws GOAL_NOT_FOUND', async () => {
      prisma.goal.findFirst.mockResolvedValue(null);
      await expect(service.getById('user-id', 'missing')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes goal and logs audit', async () => {
      prisma.goal.deleteMany.mockResolvedValue({ count: 1 });
      await service.remove('user-id', 'goal-1', ctx);
      expect(prisma.goal.deleteMany).toHaveBeenCalledWith({
        where: { id: 'goal-1', userId: 'user-id' },
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'GOAL_DELETED' }),
      );
    });

    it('throws GOAL_NOT_FOUND when nothing deleted', async () => {
      prisma.goal.deleteMany.mockResolvedValue({ count: 0 });
      await expect(service.remove('user-id', 'missing', ctx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('deletes S3 images for linked visual goals', async () => {
      prisma.goal.deleteMany.mockResolvedValue({ count: 1 });
      prisma.visualGoal.findMany.mockResolvedValue([
        { id: 'vg-1', image: { id: 'img-1', key: 'users/user-id/a.jpg' } },
        { id: 'vg-2', image: null },
        { id: 'vg-3', image: { id: 'img-2', key: 'users/user-id/b.jpg' } },
      ]);

      await service.remove('user-id', 'goal-1', ctx);

      expect(prisma.visualGoal.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { goalId: 'goal-1', userId: 'user-id' },
        }),
      );
      expect(storage.delete).toHaveBeenCalledTimes(2);
      expect(storage.delete).toHaveBeenCalledWith('users/user-id/a.jpg');
      expect(storage.delete).toHaveBeenCalledWith('users/user-id/b.jpg');
    });
  });

  describe('statistics', () => {
    it('computes totals and average progress', async () => {
      prisma.goal.findMany.mockResolvedValue([
        { status: 'COMPLETED', progress: 100 },
        { status: 'IN_PROGRESS', progress: 40 },
        { status: 'IN_PROGRESS', progress: 60 },
        { status: 'NOT_STARTED', progress: 0 },
      ]);

      const result = await service.statistics('user-id');

      expect(result.total).toBe(4);
      expect(result.completed).toBe(1);
      expect(result.in_progress).toBe(2);
      expect(result.not_started).toBe(1);
      expect(result.overall_percentage).toBe(50);
    });

    it('returns zeroes when user has no goals', async () => {
      prisma.goal.findMany.mockResolvedValue([]);
      const result = await service.statistics('user-id');
      expect(result).toEqual({
        total: 0,
        completed: 0,
        in_progress: 0,
        not_started: 0,
        overall_percentage: 0,
      });
    });
  });

  describe('setSubtaskCompletion', () => {
    it('completes a terminal subtask and updates progress', async () => {
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        subtasks: [sub('a', null), sub('a1', 'a'), sub('a2', 'a')],
      });

      await service.setSubtaskCompletion('user-id', 'goal-1', 'a1', true, ctx);

      expect(prisma.goalSubtask.update).toHaveBeenCalledTimes(2);
      expect(prisma.goal.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'goal-1' },
          data: expect.objectContaining({
            progress: 50,
            status: 'IN_PROGRESS',
          }),
        }),
      );
    });

    it('transitions to COMPLETED and notifies when all terminals complete', async () => {
      const now = new Date();
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        status: 'IN_PROGRESS',
        progress: 50,
        subtasks: [sub('a', null), sub('a1', 'a', now), sub('a2', 'a', null)],
      });

      await service.setSubtaskCompletion('user-id', 'goal-1', 'a2', true, ctx);

      expect(prisma.goal.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            progress: 100,
            status: 'COMPLETED',
          }),
        }),
      );
      expect(notificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'GOAL_COMPLETED',
          dedupKey: 'goal_completed:goal-1',
        }),
      );
    });

    it('uncompletes a terminal and recalculates', async () => {
      const now = new Date();
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        status: 'COMPLETED',
        progress: 100,
        completedAt: now,
        subtasks: [sub('a', null, now), sub('a1', 'a', now), sub('a2', 'a', now)],
      });

      await service.setSubtaskCompletion('user-id', 'goal-1', 'a1', false, ctx);

      expect(prisma.goal.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            progress: 50,
            status: 'IN_PROGRESS',
            completedAt: null,
          }),
        }),
      );
    });

    it('rejects non-terminal subtask', async () => {
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        subtasks: [sub('a', null), sub('a1', 'a')],
      });

      await expect(
        service.setSubtaskCompletion('user-id', 'goal-1', 'a', true, ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws SUBTASK_NOT_FOUND', async () => {
      prisma.goal.findFirst.mockResolvedValue({
        ...baseGoal(),
        subtasks: [sub('a', null)],
      });

      await expect(
        service.setSubtaskCompletion('user-id', 'goal-1', 'missing', true, ctx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws GOAL_NOT_FOUND', async () => {
      prisma.goal.findFirst.mockResolvedValue(null);
      await expect(
        service.setSubtaskCompletion('user-id', 'missing', 'a', true, ctx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });
});

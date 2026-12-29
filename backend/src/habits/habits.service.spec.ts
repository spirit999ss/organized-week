import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { HabitsService } from './habits.service';

const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };

const baseHabit = () => ({
  id: 'habit-1',
  userId: 'user-id',
  name: 'Exercise',
  description: null as string | null,
  targetQuantity: null as number | null,
  unit: null as string | null,
  targetDurationDays: null as number | null,
  startDate: new Date('2026-12-01'),
  scheduledWeekdays: [1, 3, 5],
  mandatory: false,
  archivedAt: null as Date | null,
  createdAt: new Date('2026-12-01'),
  updatedAt: new Date('2026-12-01'),
  subtasks: [] as {
    id: string;
    habitId: string;
    name: string;
    position: number;
    createdAt: Date;
  }[],
  records: [] as {
    id: string;
    habitId: string;
    date: Date;
    status: string;
    createdAt: Date;
    updatedAt: Date;
  }[],
});

describe('HabitsService', () => {
  let service: HabitsService;
  let prisma: {
    habit: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
      count: jest.Mock;
    };
    habitSubtask: { create: jest.Mock };
    habitRecord: {
      upsert: jest.Mock;
      deleteMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let auditService: { log: jest.Mock };

  beforeEach(() => {
    prisma = {
      habit: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn().mockResolvedValue({}),
        deleteMany: jest.fn(),
        count: jest.fn(),
      },
      habitSubtask: { create: jest.fn() },
      habitRecord: {
        upsert: jest.fn().mockResolvedValue({}),
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      $transaction: jest.fn((arg: unknown) => {
        if (Array.isArray(arg)) return Promise.all(arg);
        if (typeof arg === 'function') {
          return (arg as (t: unknown) => unknown)(prisma);
        }
        return Promise.resolve();
      }),
    };
    auditService = { log: jest.fn().mockResolvedValue(undefined) };
    service = new HabitsService(
      prisma as unknown as PrismaService,
      auditService as unknown as AuditService,
    );
  });

  describe('create', () => {
    it('creates a habit with subtasks', async () => {
      prisma.habit.create.mockResolvedValue({
        ...baseHabit(),
        subtasks: [
          { id: 'st-1', habitId: 'habit-1', name: 'Stretch', position: 0, createdAt: new Date() },
          { id: 'st-2', habitId: 'habit-1', name: 'Run', position: 1, createdAt: new Date() },
        ],
      });

      const result = await service.create(
        'user-id',
        {
          name: 'Exercise',
          startDate: '2026-12-01',
          scheduledWeekdays: [1, 3, 5],
          subtasks: [{ name: 'Stretch' }, { name: 'Run' }],
        },
        ctx,
      );

      expect(prisma.habit.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'Exercise',
            scheduledWeekdays: [1, 3, 5],
            subtasks: {
              create: [
                { name: 'Stretch', position: 0 },
                { name: 'Run', position: 1 },
              ],
            },
          }),
          include: { subtasks: true, records: true },
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_CREATED' }),
      );
      expect(result.id).toBe('habit-1');
    });

    it('creates a habit without subtasks', async () => {
      prisma.habit.create.mockResolvedValue(baseHabit());
      await service.create(
        'user-id',
        { name: 'Water', startDate: '2026-12-01', scheduledWeekdays: [0, 1, 2, 3, 4, 5, 6] },
        ctx,
      );
      const call = prisma.habit.create.mock.calls[0][0];
      expect(call.data.subtasks).toBeUndefined();
    });
  });

  describe('list', () => {
    it('excludes archived by default and paginates', async () => {
      prisma.habit.findMany.mockResolvedValue([baseHabit(), { ...baseHabit(), id: 'habit-2' }]);
      prisma.habit.count.mockResolvedValue(2);

      const result = await service.list('user-id', { limit: 1 });

      expect(prisma.habit.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ userId: 'user-id', archivedAt: null }),
          take: 2,
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.has_more).toBe(true);
      expect(result.next_cursor).toBe('habit-1');
      expect(result.total).toBe(2);
    });

    it('includes archived when includeArchived=true', async () => {
      prisma.habit.findMany.mockResolvedValue([]);
      prisma.habit.count.mockResolvedValue(0);
      await service.list('user-id', { includeArchived: true });
      const call = prisma.habit.findMany.mock.calls[0][0];
      expect(call.where).not.toHaveProperty('archivedAt');
    });

    it('rejects invalid cursor', async () => {
      prisma.habit.findMany.mockRejectedValue({ code: 'P2025' });
      await expect(service.list('user-id', { cursor: 'bad' })).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('getById', () => {
    it('returns a habit for its owner', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      const result = await service.getById('user-id', 'habit-1');
      expect(result.id).toBe('habit-1');
    });

    it('throws HABIT_NOT_FOUND when missing', async () => {
      prisma.habit.findFirst.mockResolvedValue(null);
      await expect(service.getById('user-id', 'nope')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates allowed fields and logs audit', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());

      await service.update(
        'user-id',
        'habit-1',
        { name: 'Exercise v2', scheduledWeekdays: [2, 4] },
        ctx,
      );

      expect(prisma.habit.update).toHaveBeenCalledWith({
        where: { id: 'habit-1' },
        data: expect.objectContaining({
          name: 'Exercise v2',
          scheduledWeekdays: [2, 4],
        }),
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_UPDATED' }),
      );
    });

    it('skips update when no fields provided', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await service.update('user-id', 'habit-1', {}, ctx);
      expect(prisma.habit.update).not.toHaveBeenCalled();
    });

    it('throws when habit not found', async () => {
      prisma.habit.findFirst.mockResolvedValue(null);
      await expect(service.update('user-id', 'nope', { name: 'x' }, ctx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });

    it('rejects date before habit startDate', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await expect(
        service.upsertRecord(
          'user-id',
          'habit-1',
          { date: '2026-11-15', status: 'COMPLETED' },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.habitRecord.upsert).not.toHaveBeenCalled();
    });

    it('rejects date on an unscheduled weekday', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await expect(
        service.upsertRecord(
          'user-id',
          'habit-1',
          { date: '2026-12-03', status: 'COMPLETED' },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.habitRecord.upsert).not.toHaveBeenCalled();
    });
  });

  describe('archive', () => {
    it('sets archivedAt and logs audit', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await service.archive('user-id', 'habit-1', ctx);
      expect(prisma.habit.update).toHaveBeenCalledWith({
        where: { id: 'habit-1' },
        data: expect.objectContaining({ archivedAt: expect.any(Date) }),
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_ARCHIVED' }),
      );
    });

    it('is idempotent when already archived', async () => {
      prisma.habit.findFirst.mockResolvedValue({
        ...baseHabit(),
        archivedAt: new Date('2026-12-20'),
      });
      await service.archive('user-id', 'habit-1', ctx);
      expect(prisma.habit.update).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('deletes habit and logs audit', async () => {
      prisma.habit.deleteMany.mockResolvedValue({ count: 1 });
      await service.remove('user-id', 'habit-1', ctx);
      expect(prisma.habit.deleteMany).toHaveBeenCalledWith({
        where: { id: 'habit-1', userId: 'user-id' },
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_DELETED' }),
      );
    });

    it('throws HABIT_NOT_FOUND when nothing deleted', async () => {
      prisma.habit.deleteMany.mockResolvedValue({ count: 0 });
      await expect(service.remove('user-id', 'nope', ctx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('upsertRecord', () => {
    it('upserts a past-date record and returns updated habit', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());

      const result = await service.upsertRecord(
        'user-id',
        'habit-1',
        { date: '2026-12-02', status: 'COMPLETED' },
        ctx,
      );

      expect(prisma.habitRecord.upsert).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            uq_habit_records_habit_date: {
              habitId: 'habit-1',
              date: new Date('2026-12-02T00:00:00.000Z'),
            },
          },
          update: { status: 'COMPLETED' },
          create: expect.objectContaining({ status: 'COMPLETED' }),
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_RECORD_UPSERTED' }),
      );
      expect(result.id).toBe('habit-1');
    });

    it('rejects future date', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await expect(
        service.upsertRecord(
          'user-id',
          'habit-1',
          { date: '2099-01-01', status: 'COMPLETED' },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(prisma.habitRecord.upsert).not.toHaveBeenCalled();
    });

    it('rejects invalid date', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await expect(
        service.upsertRecord(
          'user-id',
          'habit-1',
          { date: 'not-a-date', status: 'COMPLETED' },
          ctx,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws when habit not found', async () => {
      prisma.habit.findFirst.mockResolvedValue(null);
      await expect(
        service.upsertRecord('user-id', 'nope', { date: '2026-12-02', status: 'COMPLETED' }, ctx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('deleteRecord', () => {
    it('deletes a record for the given date', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await service.deleteRecord('user-id', 'habit-1', '2026-12-02', ctx);
      expect(prisma.habitRecord.deleteMany).toHaveBeenCalledWith({
        where: {
          habitId: 'habit-1',
          date: new Date('2026-12-02T00:00:00.000Z'),
        },
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'HABIT_RECORD_DELETED' }),
      );
    });

    it('rejects invalid date', async () => {
      prisma.habit.findFirst.mockResolvedValue(baseHabit());
      await expect(service.deleteRecord('user-id', 'habit-1', 'nope', ctx)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });

    it('throws when habit not found', async () => {
      prisma.habit.findFirst.mockResolvedValue(null);
      await expect(
        service.deleteRecord('user-id', 'nope', '2026-12-02', ctx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('statistics', () => {
    it('aggregates total/active/completed/archived and overall', async () => {
      prisma.habit.findMany.mockResolvedValue([baseHabit()]);
      prisma.habit.count.mockResolvedValue(2);

      const result = await service.statistics('user-id');

      expect(prisma.habit.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { userId: 'user-id', archivedAt: null },
        }),
      );
      expect(result.total).toBe(1);
      expect(result.archived).toBe(2);
      expect(typeof result.active).toBe('number');
      expect(typeof result.completed).toBe('number');
      expect(typeof result.overall_percentage).toBe('number');
    });

    it('returns zeros when no habits', async () => {
      prisma.habit.findMany.mockResolvedValue([]);
      prisma.habit.count.mockResolvedValue(0);
      const result = await service.statistics('user-id');
      expect(result).toEqual({
        total: 0,
        active: 0,
        completed: 0,
        archived: 0,
        overall_percentage: 0,
      });
    });
  });
});

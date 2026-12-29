import { NotificationService } from '../notifications/notification.service';
import { PrismaService } from '../prisma/prisma.service';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;
  let prisma: {
    user: { deleteMany: jest.Mock; findMany: jest.Mock };
    session: { updateMany: jest.Mock; deleteMany: jest.Mock };
    goal: { findMany: jest.Mock };
    task: { updateMany: jest.Mock };
    rateLimitHit: { deleteMany: jest.Mock };
  };
  let notificationService: { create: jest.Mock };

  beforeEach(() => {
    prisma = {
      user: {
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
        findMany: jest.fn().mockResolvedValue([]),
      },
      session: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      goal: { findMany: jest.fn().mockResolvedValue([]) },
      task: { updateMany: jest.fn().mockResolvedValue({ count: 0 }) },
      rateLimitHit: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
    };
    notificationService = { create: jest.fn().mockResolvedValue(undefined) };
    service = new JobsService(
      prisma as unknown as PrismaService,
      notificationService as unknown as NotificationService,
    );
  });

  it('expireUnverifiedAccounts deletes old unverified users', async () => {
    prisma.user.deleteMany.mockResolvedValue({ count: 2 });
    await service.expireUnverifiedAccounts();
    expect(prisma.user.deleteMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ status: 'UNVERIFIED' }),
      }),
    );
  });

  it('cleanupSessions revokes inactive and deletes expired', async () => {
    prisma.session.updateMany.mockResolvedValue({ count: 1 });
    prisma.session.deleteMany.mockResolvedValue({ count: 3 });
    await service.cleanupSessions();
    expect(prisma.session.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ revokedReason: 'INACTIVITY' }),
      }),
    );
    expect(prisma.session.deleteMany).toHaveBeenCalled();
  });

  it('checkGoalDeadlines notifies approaching goals', async () => {
    prisma.goal.findMany
      .mockResolvedValueOnce([
        {
          id: 'goal-1',
          userId: 'user-id',
          name: 'Launch',
          deadline: new Date('2026-12-26T12:00:00.000Z'),
        },
      ])
      .mockResolvedValueOnce([]);

    await service.checkGoalDeadlines();

    expect(notificationService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GOAL_DEADLINE_APPROACHING',
        dedupKey: expect.stringContaining('goal_deadline:goal-1:'),
      }),
    );
  });

  it('checkGoalDeadlines notifies overdue goals', async () => {
    prisma.goal.findMany.mockResolvedValueOnce([]).mockResolvedValueOnce([
      {
        id: 'goal-2',
        userId: 'user-id',
        name: 'Old',
        deadline: new Date('2026-12-01T00:00:00.000Z'),
      },
    ]);

    await service.checkGoalDeadlines();

    expect(notificationService.create).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'GOAL_OVERDUE',
        dedupKey: expect.stringContaining('goal_overdue:goal-2:'),
      }),
    );
  });

  it('checkGoalDeadlines filters out completed goals', async () => {
    await service.checkGoalDeadlines();
    expect(prisma.goal.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          status: { not: 'COMPLETED' },
        }),
      }),
    );
  });

  it('rescheduleOverdueTasks moves overdue incomplete tasks per user local timezone', async () => {
    prisma.user.findMany.mockResolvedValue([{ id: 'user-id', timezone: 'UTC' }]);
    prisma.task.updateMany.mockResolvedValue({ count: 2 });
    await service.rescheduleOverdueTasks();
    expect(prisma.task.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ userId: 'user-id', completedAt: null }),
        data: expect.objectContaining({ scheduledDate: expect.any(Date) }),
      }),
    );
  });

  it('cleanupRateLimitHits deletes expired entries', async () => {
    prisma.rateLimitHit.deleteMany.mockResolvedValue({ count: 5 });
    await service.cleanupRateLimitHits();
    expect(prisma.rateLimitHit.deleteMany).toHaveBeenCalledWith({
      where: { expiresAt: { lt: expect.any(Date) } },
    });
  });
});

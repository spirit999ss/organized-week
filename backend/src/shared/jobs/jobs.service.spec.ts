import { NotificationService } from '../notifications/notification.service';
import { PrismaService } from '../prisma/prisma.service';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;
  let prisma: {
    user: { deleteMany: jest.Mock };
    session: { updateMany: jest.Mock; deleteMany: jest.Mock };
    goal: { findMany: jest.Mock };
  };
  let notificationService: { create: jest.Mock };

  beforeEach(() => {
    prisma = {
      user: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      session: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      goal: { findMany: jest.fn().mockResolvedValue([]) },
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
});

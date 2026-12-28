import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';
import { NotificationsService } from './notifications.service';

describe('NotificationsService', () => {
  let svc: NotificationsService;
  let prisma: {
    notification: {
      findMany: jest.Mock;
      findFirst: jest.Mock;
      count: jest.Mock;
      updateMany: jest.Mock;
      deleteMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  const sample = {
    id: 'n-1',
    userId: 'user-id',
    type: 'GOAL_MILESTONE',
    title: 'Milestone',
    message: 'Done',
    metadata: null,
    readAt: null as Date | null,
    createdAt: new Date('2026-12-27T00:00:00.000Z'),
  };

  beforeEach(() => {
    prisma = {
      notification: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        count: jest.fn(),
        updateMany: jest.fn(),
        deleteMany: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };
    svc = new NotificationsService(prisma as unknown as PrismaService);
  });

  it('lists notifications with pagination and unread count', async () => {
    prisma.notification.findMany.mockResolvedValue([sample]);
    prisma.notification.count.mockResolvedValueOnce(1).mockResolvedValueOnce(1);
    const res = await svc.list('user-id', {});
    expect(res.data).toHaveLength(1);
    expect(res.unread_count).toBe(1);
    expect(res.has_more).toBe(false);
  });

  it('markRead throws when notification does not exist', async () => {
    prisma.notification.updateMany.mockResolvedValue({ count: 0 });
    prisma.notification.findFirst.mockResolvedValue(null);
    await expect(svc.markRead('user-id', 'missing')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('markAllRead returns updated count', async () => {
    prisma.notification.updateMany.mockResolvedValue({ count: 3 });
    const res = await svc.markAllRead('user-id');
    expect(res.count).toBe(3);
  });

  it('remove throws when nothing deleted', async () => {
    prisma.notification.deleteMany.mockResolvedValue({ count: 0 });
    await expect(svc.remove('user-id', 'missing')).rejects.toBeInstanceOf(NotFoundException);
  });
});

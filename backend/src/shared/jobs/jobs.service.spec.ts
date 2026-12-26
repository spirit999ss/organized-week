import type { NotificationService } from '../notifications/notification.service';
import { PrismaService } from '../prisma/prisma.service';
import { JobsService } from './jobs.service';

describe('JobsService', () => {
  let service: JobsService;
  let prisma: {
    user: { deleteMany: jest.Mock };
    session: { updateMany: jest.Mock; deleteMany: jest.Mock };
  };

  beforeEach(() => {
    prisma = {
      user: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      session: {
        updateMany: jest.fn().mockResolvedValue({ count: 0 }),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
    };
    service = new JobsService(
      prisma as unknown as PrismaService,
      { create: jest.fn() } as unknown as NotificationService,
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
});

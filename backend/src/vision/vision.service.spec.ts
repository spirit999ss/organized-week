import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { ImageProcessor, type ProcessedImage } from '../shared/images/image-processor';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import { VisionService } from './vision.service';

const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };

const goalFixture = () => ({
  id: 'goal-1',
  userId: 'user-id',
  name: 'Launch',
  description: null as string | null,
  startDate: new Date('2026-12-01'),
  deadline: new Date('2027-01-15'),
  priority: 'HIGH',
  status: 'IN_PROGRESS',
  progress: 40,
  completedAt: null as Date | null,
  createdAt: new Date('2026-12-01'),
  updatedAt: new Date('2026-12-01'),
});

const imageFixture = () => ({
  id: 'img-1',
  userId: 'user-id',
  key: 'users/user-id/abc.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 1000,
  width: 800,
  height: 600,
  createdAt: new Date(),
  visualGoalId: 'vg-1',
});

const vgFixture = () => ({
  id: 'vg-1',
  userId: 'user-id',
  goalId: 'goal-1',
  title: 'Launch',
  description: null as string | null,
  targetDate: null as Date | null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

const vgWithRelations = () => ({
  ...vgFixture(),
  goal: goalFixture(),
  image: imageFixture(),
});

const uploadedFile = () => ({
  buffer: Buffer.from('fake-image'),
  mimetype: 'image/jpeg',
  originalname: 'photo.jpg',
  size: 10,
});

const processed: ProcessedImage = {
  buffer: Buffer.from('processed'),
  mimeType: 'image/jpeg',
  width: 800,
  height: 600,
  sizeBytes: 9,
};

describe('VisionService', () => {
  let service: VisionService;
  let prisma: {
    goal: { findFirst: jest.Mock; findMany: jest.Mock };
    visualGoal: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
      count: jest.Mock;
    };
    image: { create: jest.Mock; delete: jest.Mock };
    $transaction: jest.Mock;
  };
  let auditService: { log: jest.Mock };
  let imageProcessor: { processVisionImage: jest.Mock };
  let storage: {
    save: jest.Mock;
    delete: jest.Mock;
    getPresignedGetUrl: jest.Mock;
  };

  beforeEach(() => {
    prisma = {
      goal: { findFirst: jest.fn(), findMany: jest.fn() },
      visualGoal: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
        count: jest.fn(),
      },
      image: {
        create: jest.fn(),
        delete: jest.fn().mockResolvedValue({}),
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
    imageProcessor = {
      processVisionImage: jest.fn().mockResolvedValue(processed),
    };
    storage = {
      save: jest.fn().mockResolvedValue({ key: 'users/user-id/abc.jpg', sizeBytes: 9 }),
      delete: jest.fn().mockResolvedValue(undefined),
      getPresignedGetUrl: jest.fn(),
    };
    service = new VisionService(
      prisma as unknown as PrismaService,
      auditService as unknown as AuditService,
      imageProcessor as unknown as ImageProcessor,
      storage as unknown as S3StorageAdapter,
    );
  });

  describe('create', () => {
    it('creates visual goal + image when goal is valid', async () => {
      prisma.goal.findFirst.mockResolvedValue(goalFixture());
      prisma.visualGoal.create.mockResolvedValue(vgFixture());
      prisma.image.create.mockResolvedValue(imageFixture());
      prisma.visualGoal.findFirst.mockResolvedValue(vgWithRelations());

      const result = await service.create(
        'user-id',
        { title: 'Launch', linkedGoalId: 'goal-1' },
        uploadedFile(),
        ctx,
      );

      expect(prisma.goal.findFirst).toHaveBeenCalledWith({
        where: { id: 'goal-1', userId: 'user-id' },
      });
      expect(imageProcessor.processVisionImage).toHaveBeenCalledWith(
        uploadedFile().buffer,
        'image/jpeg',
      );
      expect(storage.save).toHaveBeenCalled();
      expect(prisma.visualGoal.create).toHaveBeenCalled();
      expect(prisma.image.create).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'VISUAL_GOAL_CREATED' }),
      );
      expect(result.linkedGoalId).toBe('goal-1');
      expect(result.progress).toBe(40);
      expect(result.status).toBe('IN_PROGRESS');
    });

    it('rejects invalid linkedGoalId', async () => {
      prisma.goal.findFirst.mockResolvedValue(null);

      await expect(
        service.create('user-id', { title: 'X', linkedGoalId: 'nope' }, uploadedFile(), ctx),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(imageProcessor.processVisionImage).not.toHaveBeenCalled();
    });

    it('cleans up S3 on DB error', async () => {
      prisma.goal.findFirst.mockResolvedValue(goalFixture());
      prisma.visualGoal.create.mockRejectedValue(new Error('db fail'));

      await expect(
        service.create('user-id', { title: 'X', linkedGoalId: 'goal-1' }, uploadedFile(), ctx),
      ).rejects.toThrow('db fail');

      expect(storage.delete).toHaveBeenCalledWith('users/user-id/abc.jpg');
    });
  });

  describe('list', () => {
    it('returns paginated items ordered by progress desc', async () => {
      prisma.visualGoal.findMany.mockResolvedValue([vgWithRelations()]);
      prisma.visualGoal.count.mockResolvedValue(1);

      const result = await service.list('user-id', {});

      expect(prisma.visualGoal.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-id',
            goal: { status: { not: 'COMPLETED' } },
          }),
          orderBy: [
            { goal: { status: 'desc' } },
            { goal: { progress: 'desc' } },
            { createdAt: 'desc' },
          ],
        }),
      );
      expect(result.data).toHaveLength(1);
      expect(result.has_more).toBe(false);
    });

    it('supports cursor pagination', async () => {
      const rows = [vgWithRelations(), { ...vgWithRelations(), id: 'vg-2' }];
      prisma.visualGoal.findMany.mockResolvedValue(rows);
      prisma.visualGoal.count.mockResolvedValue(2);

      const result = await service.list('user-id', { limit: 1 });

      expect(result.has_more).toBe(true);
      expect(result.next_cursor).toBe('vg-1');
    });

    it('rejects invalid cursor', async () => {
      prisma.visualGoal.findMany.mockRejectedValue({ code: 'P2025' });
      await expect(service.list('user-id', { cursor: 'bad' })).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('listCompleted', () => {
    it('filters only completed goals', async () => {
      prisma.visualGoal.findMany.mockResolvedValue([vgWithRelations()]);
      prisma.visualGoal.count.mockResolvedValue(1);

      await service.listCompleted('user-id', {});

      expect(prisma.visualGoal.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            userId: 'user-id',
            goal: { status: 'COMPLETED' },
          }),
        }),
      );
    });
  });

  describe('statistics', () => {
    it('computes aggregate stats across goals', async () => {
      prisma.goal.findMany.mockResolvedValue([
        { status: 'COMPLETED', progress: 100 },
        { status: 'IN_PROGRESS', progress: 40 },
        { status: 'IN_PROGRESS', progress: 60 },
      ]);

      const result = await service.statistics('user-id');

      expect(result.total).toBe(3);
      expect(result.completed).toBe(1);
      expect(result.in_progress).toBe(2);
      expect(result.not_started).toBe(0);
      expect(result.overall_percentage).toBe(67);
    });

    it('returns zeroes for empty board', async () => {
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

  describe('getById', () => {
    it('returns visual goal with read-time progress', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(vgWithRelations());
      const result = await service.getById('user-id', 'vg-1');
      expect(result.progress).toBe(40);
      expect(result.status).toBe('IN_PROGRESS');
    });

    it('throws VISUAL_GOAL_NOT_FOUND', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(null);
      await expect(service.getById('user-id', 'nope')).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates title and description', async () => {
      prisma.visualGoal.findFirst
        .mockResolvedValueOnce(vgFixture())
        .mockResolvedValueOnce(vgWithRelations());
      prisma.visualGoal.update.mockResolvedValue({});

      await service.update('user-id', 'vg-1', { title: 'New title', description: 'New desc' }, ctx);

      expect(prisma.visualGoal.update).toHaveBeenCalledWith({
        where: { id: 'vg-1' },
        data: expect.objectContaining({
          title: 'New title',
          description: 'New desc',
        }),
      });
    });

    it('rejects invalid linkedGoalId', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(vgFixture());
      prisma.goal.findFirst.mockResolvedValue(null);

      await expect(
        service.update('user-id', 'vg-1', { linkedGoalId: 'nope' }, ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws VISUAL_GOAL_NOT_FOUND when missing', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(null);
      await expect(service.update('user-id', 'nope', { title: 'x' }, ctx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('replaceImage', () => {
    it('replaces image and deletes old S3 + DB row', async () => {
      prisma.visualGoal.findFirst
        .mockResolvedValueOnce({ ...vgFixture(), image: imageFixture() })
        .mockResolvedValueOnce(vgWithRelations());
      prisma.image.delete.mockResolvedValue({});
      prisma.image.create.mockResolvedValue(imageFixture());

      await service.replaceImage('user-id', 'vg-1', uploadedFile(), ctx);

      expect(prisma.image.delete).toHaveBeenCalledWith({
        where: { id: 'img-1' },
      });
      expect(prisma.image.create).toHaveBeenCalled();
      expect(storage.delete).toHaveBeenCalledWith('users/user-id/abc.jpg');
    });

    it('throws when visual goal not found', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(null);
      await expect(
        service.replaceImage('user-id', 'nope', uploadedFile(), ctx),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('remove', () => {
    it('deletes visual goal + DB image + S3 file', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue({
        ...vgFixture(),
        image: imageFixture(),
      });
      prisma.visualGoal.delete.mockResolvedValue({});

      await service.remove('user-id', 'vg-1', ctx);

      expect(prisma.visualGoal.delete).toHaveBeenCalledWith({
        where: { id: 'vg-1' },
      });
      expect(storage.delete).toHaveBeenCalledWith('users/user-id/abc.jpg');
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'VISUAL_GOAL_DELETED' }),
      );
    });

    it('throws when visual goal not found', async () => {
      prisma.visualGoal.findFirst.mockResolvedValue(null);
      await expect(service.remove('user-id', 'nope', ctx)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});

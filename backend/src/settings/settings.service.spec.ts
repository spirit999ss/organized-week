import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { ImageProcessor, type ProcessedImage } from '../shared/images/image-processor';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let prisma: Record<string, Record<string, jest.Mock>>;
  let auditService: { log: jest.Mock };
  let imageProcessor: { processProfilePicture: jest.Mock };
  let storage: {
    save: jest.Mock;
    delete: jest.Mock;
    getPresignedGetUrl: jest.Mock;
  };

  const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };
  const baseUser = {
    id: 'user-id',
    email: 'ana@example.com',
    firstName: 'Ana',
    lastName: 'Test',
    languagePreference: 'en' as string | null,
    themePreference: 'light',
    timezone: 'America/Guayaquil' as string | null,
    notificationsOptional: true,
    pushNotificationsEnabled: true,
    profilePictureImageId: null as string | null,
    profilePictureAvatarKey: 'avatar-01' as string | null,
  };

  const processedImage: ProcessedImage = {
    buffer: Buffer.from('processed'),
    mimeType: 'image/jpeg',
    width: 512,
    height: 512,
    sizeBytes: 9,
  };

  const uploadFile = {
    buffer: Buffer.from('raw'),
    mimetype: 'image/jpeg',
    originalname: 'photo.jpg',
    size: 3,
  };

  beforeEach(() => {
    prisma = {
      user: { findUnique: jest.fn(), update: jest.fn() },
      notification: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      visualGoal: {
        findMany: jest.fn().mockResolvedValue([]),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      goal: {
        findMany: jest.fn().mockResolvedValue([]),
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
      habit: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      task: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      image: {
        create: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn().mockResolvedValue({}),
      },
    } as unknown as typeof prisma;
    auditService = { log: jest.fn().mockResolvedValue(undefined) };
    imageProcessor = { processProfilePicture: jest.fn() };
    storage = {
      save: jest.fn(),
      delete: jest.fn().mockResolvedValue(undefined),
      getPresignedGetUrl: jest.fn(),
    };
    service = new SettingsService(
      prisma as unknown as PrismaService,
      auditService as unknown as AuditService,
      imageProcessor as unknown as ImageProcessor,
      storage as unknown as S3StorageAdapter,
    );
  });

  describe('getSettings', () => {
    it('returns user preferences with profile picture url', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: 'img-1',
      });
      const res = await service.getSettings('user-id');
      expect(res.languagePreference).toBe('en');
      expect(res.themePreference).toBe('light');
      expect(res.profilePictureAvatarKey).toBe('avatar-01');
      expect(res.profilePictureUrl).toBe('/api/v1/images/img-1');
    });

    it('returns null profilePictureUrl when no image', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      const res = await service.getSettings('user-id');
      expect(res.profilePictureUrl).toBeNull();
    });
  });

  describe('updatePreferences', () => {
    it('updates preferences and logs audit', async () => {
      const updated = { ...baseUser, themePreference: 'dark', languagePreference: 'es' };
      prisma.user.update.mockResolvedValue(updated);

      const res = await service.updatePreferences(
        'user-id',
        { theme: 'dark', language: 'es' },
        ctx,
      );

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-id' },
          data: expect.objectContaining({
            themePreference: 'dark',
            languagePreference: 'es',
          }),
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'SETTINGS_UPDATED' }),
      );
      expect(res.themePreference).toBe('dark');
    });

    it('rejects invalid timezone', async () => {
      await expect(
        service.updatePreferences('user-id', { timezone: 'Mars/Olympus' }, ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('returns current settings when no fields provided', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      const res = await service.updatePreferences('user-id', {}, ctx);
      expect(res.id).toBe('user-id');
      expect(prisma.user.update).not.toHaveBeenCalled();
    });
  });

  describe('setPredefinedAvatar', () => {
    it('sets avatar key and clears picture id', async () => {
      const updated = { ...baseUser, profilePictureAvatarKey: 'avatar-03' };
      prisma.user.update.mockResolvedValue(updated);

      const res = await service.setPredefinedAvatar('user-id', { avatarKey: 'avatar-03' }, ctx);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            profilePictureAvatarKey: 'avatar-03',
            profilePictureImageId: null,
          }),
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'AVATAR_UPDATED' }),
      );
      expect(res.profilePictureAvatarKey).toBe('avatar-03');
    });
  });

  describe('resetData', () => {
    it('rejects wrong confirmation', async () => {
      await expect(
        service.resetData('user-id', { modules: ['notifications'], confirmation: 'reset' }, ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('clears notifications and audits', async () => {
      prisma.notification.deleteMany.mockResolvedValue({ count: 5 });
      const res = await service.resetData(
        'user-id',
        { modules: ['notifications'], confirmation: 'RESET' },
        ctx,
      );
      expect(prisma.notification.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-id' },
      });
      expect(res.cleared.notifications).toBe(5);
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'DATA_RESET' }),
      );
    });

    it('clears goals (cascade to vision + S3), vision, habits and tasks', async () => {
      prisma.goal.deleteMany.mockResolvedValue({ count: 2 });
      prisma.visualGoal.findMany.mockResolvedValue([
        { id: 'vg-1', image: { id: 'img-1', key: 'users/user-id/a.jpg' } },
      ]);
      prisma.visualGoal.deleteMany.mockResolvedValue({ count: 1 });
      prisma.habit.deleteMany.mockResolvedValue({ count: 3 });
      prisma.task.deleteMany.mockResolvedValue({ count: 1 });

      const res = await service.resetData(
        'user-id',
        { modules: ['goals', 'vision', 'habits', 'tasks'], confirmation: 'RESET' },
        ctx,
      );

      expect(prisma.goal.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-id' } });
      expect(prisma.visualGoal.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-id' } });
      expect(prisma.habit.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-id' } });
      expect(prisma.task.deleteMany).toHaveBeenCalledWith({ where: { userId: 'user-id' } });
      expect(storage.delete).toHaveBeenCalledWith('users/user-id/a.jpg');
      expect(res.cleared.goals).toBe(2);
      expect(res.cleared.vision).toBe(1);
      expect(res.cleared.habits).toBe(3);
      expect(res.cleared.tasks).toBe(1);
    });
  });

  describe('uploadProfilePicture', () => {
    it('processes, stores, creates image and updates user', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      imageProcessor.processProfilePicture.mockResolvedValue(processedImage);
      storage.save.mockResolvedValue({ key: 'users/user-id/abc.jpg', sizeBytes: 9 });
      prisma.image.create.mockResolvedValue({ id: 'img-1' });
      prisma.user.update.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: 'img-1',
        profilePictureAvatarKey: null,
      });

      const res = await service.uploadProfilePicture('user-id', uploadFile, ctx);

      expect(imageProcessor.processProfilePicture).toHaveBeenCalledWith(
        uploadFile.buffer,
        uploadFile.mimetype,
      );
      expect(storage.save).toHaveBeenCalledWith(
        processedImage.buffer,
        processedImage.mimeType,
        'user-id',
      );
      expect(prisma.image.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-id',
            key: 'users/user-id/abc.jpg',
            mimeType: 'image/jpeg',
          }),
        }),
      );
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            profilePictureImageId: 'img-1',
            profilePictureAvatarKey: null,
          }),
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'PROFILE_PICTURE_UPLOADED' }),
      );
      expect(res.profilePictureUrl).toBe('/api/v1/images/img-1');
    });

    it('deletes previous image when replacing', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: 'old-img',
      });
      imageProcessor.processProfilePicture.mockResolvedValue(processedImage);
      storage.save.mockResolvedValue({ key: 'users/user-id/new.jpg', sizeBytes: 9 });
      prisma.image.create.mockResolvedValue({ id: 'img-2' });
      prisma.image.findUnique.mockResolvedValue({
        id: 'old-img',
        userId: 'user-id',
        key: 'users/user-id/old.jpg',
      });
      prisma.user.update.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: 'img-2',
        profilePictureAvatarKey: null,
      });

      await service.uploadProfilePicture('user-id', uploadFile, ctx);

      expect(storage.delete).toHaveBeenCalledWith('users/user-id/old.jpg');
      expect(prisma.image.delete).toHaveBeenCalledWith({ where: { id: 'old-img' } });
    });

    it('throws when user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(service.uploadProfilePicture('user-id', uploadFile, ctx)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });
  });

  describe('deleteProfilePicture', () => {
    it('deletes image and falls back to avatar-01', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: 'img-1',
        profilePictureAvatarKey: null,
      });
      prisma.image.findUnique.mockResolvedValue({
        id: 'img-1',
        userId: 'user-id',
        key: 'users/user-id/abc.jpg',
      });
      prisma.user.update.mockResolvedValue({
        ...baseUser,
        profilePictureImageId: null,
        profilePictureAvatarKey: 'avatar-01',
      });

      const res = await service.deleteProfilePicture('user-id', ctx);

      expect(storage.delete).toHaveBeenCalledWith('users/user-id/abc.jpg');
      expect(prisma.image.delete).toHaveBeenCalledWith({ where: { id: 'img-1' } });
      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            profilePictureImageId: null,
            profilePictureAvatarKey: 'avatar-01',
          }),
        }),
      );
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'PROFILE_PICTURE_DELETED' }),
      );
      expect(res.profilePictureUrl).toBeNull();
    });

    it('handles user with no picture', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      prisma.user.update.mockResolvedValue(baseUser);

      await service.deleteProfilePicture('user-id', ctx);

      expect(storage.delete).not.toHaveBeenCalled();
      expect(prisma.image.delete).not.toHaveBeenCalled();
    });
  });
});

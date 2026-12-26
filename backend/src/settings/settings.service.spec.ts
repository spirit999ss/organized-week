import { BadRequestException } from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  let service: SettingsService;
  let prisma: {
    user: { findUnique: jest.Mock; update: jest.Mock };
    notification: { deleteMany: jest.Mock };
  };
  let auditService: { log: jest.Mock };

  const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };
  const baseUser = {
    id: 'user-id',
    email: 'ana@example.com',
    firstName: 'Ana',
    lastName: 'Test',
    languagePreference: 'en',
    themePreference: 'light',
    timezone: 'America/Guayaquil',
    notificationsOptional: true,
    pushNotificationsEnabled: true,
    profilePictureImageId: null,
    profilePictureAvatarKey: 'avatar-01',
  };

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      notification: {
        deleteMany: jest.fn().mockResolvedValue({ count: 0 }),
      },
    };
    auditService = { log: jest.fn().mockResolvedValue(undefined) };
    service = new SettingsService(
      prisma as unknown as PrismaService,
      auditService as unknown as AuditService,
    );
  });

  describe('getSettings', () => {
    it('returns the user preferences', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      const result = await service.getSettings('user-id');
      expect(result.languagePreference).toBe('en');
      expect(result.themePreference).toBe('light');
      expect(result.profilePictureAvatarKey).toBe('avatar-01');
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

    it('returns zero counts for modules not yet implemented', async () => {
      const res = await service.resetData(
        'user-id',
        { modules: ['goals', 'vision'], confirmation: 'RESET' },
        ctx,
      );
      expect(res.cleared.goals).toBe(0);
      expect(res.cleared.vision).toBe(0);
    });
  });
});

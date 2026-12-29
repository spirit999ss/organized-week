import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import type { AuthContext } from '../auth/auth.service';
import { AuditService } from '../shared/audit/audit.service';
import { ImageProcessor } from '../shared/images/image-processor';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import type { ResetDataDto, ResettableModule } from './dto/reset-data.dto';
import type { UpdateAvatarDto } from './dto/update-avatar.dto';
import type { UpdatePreferencesDto } from './dto/update-preferences.dto';

export interface SettingsResponse {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  languagePreference: 'en' | 'es' | null;
  themePreference: 'light' | 'dark';
  timezone: string | null;
  notificationsOptional: boolean;
  pushNotificationsEnabled: boolean;
  profilePictureImageId: string | null;
  profilePictureAvatarKey: string | null;
  profilePictureUrl: string | null;
}

export interface ResetResult {
  reset: true;
  cleared: Record<string, number>;
}

@Injectable()
export class SettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly imageProcessor: ImageProcessor,
    private readonly storage: S3StorageAdapter,
  ) {}

  async getSettings(userId: string): Promise<SettingsResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid account',
      });
    }
    return this.toSettings(user);
  }

  async updatePreferences(
    userId: string,
    dto: UpdatePreferencesDto,
    ctx: AuthContext,
  ): Promise<SettingsResponse> {
    if (dto.timezone !== undefined) {
      this.validateTimezone(dto.timezone);
    }

    const data: Record<string, unknown> = {};
    if (dto.language !== undefined) data.languagePreference = dto.language;
    if (dto.theme !== undefined) data.themePreference = dto.theme;
    if (dto.timezone !== undefined) data.timezone = dto.timezone;
    if (dto.notificationsOptional !== undefined) {
      data.notificationsOptional = dto.notificationsOptional;
    }
    if (dto.pushNotificationsEnabled !== undefined) {
      data.pushNotificationsEnabled = dto.pushNotificationsEnabled;
    }

    if (Object.keys(data).length === 0) {
      return this.getSettings(userId);
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data,
    });

    await this.auditService.log({
      userId,
      action: 'SETTINGS_UPDATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { fields: Object.keys(data) },
    });

    return this.toSettings(updated);
  }

  async setPredefinedAvatar(
    userId: string,
    dto: UpdateAvatarDto,
    ctx: AuthContext,
  ): Promise<SettingsResponse> {
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        profilePictureAvatarKey: dto.avatarKey,
        profilePictureImageId: null,
      },
    });

    await this.auditService.log({
      userId,
      action: 'AVATAR_UPDATED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { avatarKey: dto.avatarKey },
    });

    return this.toSettings(updated);
  }

  async resetData(userId: string, dto: ResetDataDto, ctx: AuthContext): Promise<ResetResult> {
    if (dto.confirmation !== 'RESET') {
      throw new BadRequestException({
        code: 'INVALID_CONFIRMATION',
        message: 'Confirmation must be exactly RESET',
      });
    }

    const cleared: Record<string, number> = {};
    for (const mod of dto.modules) {
      cleared[mod] = await this.clearModule(userId, mod);
    }

    await this.auditService.log({
      userId,
      action: 'DATA_RESET',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { modules: dto.modules, cleared },
    });

    return { reset: true, cleared };
  }

  private async clearModule(userId: string, mod: ResettableModule): Promise<number> {
    switch (mod) {
      case 'notifications': {
        const res = await this.prisma.notification.deleteMany({
          where: { userId },
        });
        return res.count;
      }
      case 'goals': {
        const visualGoals = await this.prisma.visualGoal.findMany({
          where: { userId, goal: { userId } },
          include: { image: true },
        });
        const imageKeys = visualGoals.map((vg) => vg.image?.key).filter((k): k is string => !!k);
        const res = await this.prisma.goal.deleteMany({ where: { userId } });
        for (const key of imageKeys) await this.storage.delete(key);
        return res.count;
      }
      case 'vision': {
        const visualGoals = await this.prisma.visualGoal.findMany({
          where: { userId },
          include: { image: true },
        });
        const imageKeys = visualGoals.map((vg) => vg.image?.key).filter((k): k is string => !!k);
        const res = await this.prisma.visualGoal.deleteMany({
          where: { userId },
        });
        for (const key of imageKeys) await this.storage.delete(key);
        return res.count;
      }
      case 'habits': {
        const res = await this.prisma.habit.deleteMany({ where: { userId } });
        return res.count;
      }
      case 'tasks': {
        const res = await this.prisma.task.deleteMany({ where: { userId } });
        return res.count;
      }
    }
  }

  private validateTimezone(tz: string): void {
    try {
      new Intl.DateTimeFormat('en', { timeZone: tz });
    } catch {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message: 'Invalid timezone',
      });
    }
  }

  async uploadProfilePicture(
    userId: string,
    file: { buffer: Buffer; mimetype: string; originalname: string; size: number },
    ctx: AuthContext,
  ): Promise<SettingsResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid account',
      });
    }

    const processed = await this.imageProcessor.processProfilePicture(file.buffer, file.mimetype);

    const stored = await this.storage.save(processed.buffer, processed.mimeType, userId);

    let image;
    try {
      image = await this.prisma.image.create({
        data: {
          userId,
          key: stored.key,
          mimeType: processed.mimeType,
          sizeBytes: processed.sizeBytes,
          width: processed.width,
          height: processed.height,
        },
      });
    } catch (err) {
      await this.storage.delete(stored.key);
      throw err;
    }

    const oldImageId = user.profilePictureImageId;
    if (oldImageId) {
      const oldImage = await this.prisma.image.findUnique({ where: { id: oldImageId } });
      if (oldImage && oldImage.userId === userId) {
        await this.storage.delete(oldImage.key);
        await this.prisma.image.delete({ where: { id: oldImageId } });
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        profilePictureImageId: image.id,
        profilePictureAvatarKey: null,
      },
    });

    await this.auditService.log({
      userId,
      action: 'PROFILE_PICTURE_UPLOADED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { imageId: image.id, sizeBytes: processed.sizeBytes },
    });

    return this.toSettings(updated);
  }

  async deleteProfilePicture(userId: string, ctx: AuthContext): Promise<SettingsResponse> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid account',
      });
    }

    if (user.profilePictureImageId) {
      const image = await this.prisma.image.findUnique({
        where: { id: user.profilePictureImageId },
      });
      if (image && image.userId === userId) {
        await this.storage.delete(image.key);
        await this.prisma.image.delete({ where: { id: image.id } });
      }
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: {
        profilePictureImageId: null,
        profilePictureAvatarKey: user.profilePictureAvatarKey ?? 'avatar-01',
      },
    });

    await this.auditService.log({
      userId,
      action: 'PROFILE_PICTURE_DELETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return this.toSettings(updated);
  }

  private toSettings(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    languagePreference: string | null;
    themePreference: string;
    timezone: string | null;
    notificationsOptional: boolean;
    pushNotificationsEnabled: boolean;
    profilePictureImageId: string | null;
    profilePictureAvatarKey: string | null;
  }): SettingsResponse {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      languagePreference:
        user.languagePreference === 'es' || user.languagePreference === 'en'
          ? user.languagePreference
          : null,
      themePreference: user.themePreference === 'light' ? 'light' : 'dark',
      timezone: user.timezone,
      notificationsOptional: user.notificationsOptional,
      pushNotificationsEnabled: user.pushNotificationsEnabled,
      profilePictureImageId: user.profilePictureImageId,
      profilePictureAvatarKey: user.profilePictureAvatarKey,
      profilePictureUrl: user.profilePictureImageId
        ? `/api/v1/images/${user.profilePictureImageId}`
        : null,
    };
  }
}

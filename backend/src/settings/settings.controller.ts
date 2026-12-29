import { Body, Controller, Get, HttpCode, Patch, Post, Put, Req, UseGuards } from '@nestjs/common';
import { BadRequestException, Delete, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { ResetDataDto } from './dto/reset-data.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';
import { UpdatePreferencesDto } from './dto/update-preferences.dto';
import { Throttle } from '@nestjs/throttler';
import { SettingsService } from './settings.service';

@Controller('settings')
@UseGuards(AuthGuard)
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  async get(@Req() req: AuthenticatedRequest) {
    const settings = await this.settingsService.getSettings(req.user.id);
    return { data: settings };
  }

  @Patch('preferences')
  async updatePreferences(@Body() dto: UpdatePreferencesDto, @Req() req: AuthenticatedRequest) {
    const settings = await this.settingsService.updatePreferences(req.user.id, dto, this.ctx(req));
    return { data: settings };
  }

  @Put('profile/avatar')
  async setAvatar(@Body() dto: UpdateAvatarDto, @Req() req: AuthenticatedRequest) {
    const settings = await this.settingsService.setPredefinedAvatar(
      req.user.id,
      dto,
      this.ctx(req),
    );
    return { data: settings };
  }

  @Throttle({ default: { limit: 5, ttl: 3_600_000 } })
  @Post('reset')
  @HttpCode(200)
  async resetData(@Body() dto: ResetDataDto, @Req() req: AuthenticatedRequest) {
    const result = await this.settingsService.resetData(req.user.id, dto, this.ctx(req));
    return { data: result };
  }

  @Throttle({ default: { limit: 30, ttl: 3_600_000 } })
  @Post('profile/picture')
  @HttpCode(200)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 20 * 1024 * 1024 },
    }),
  )
  async uploadProfilePicture(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException({
        code: 'FILE_REQUIRED',
        message: 'file field is required',
      });
    }
    const settings = await this.settingsService.uploadProfilePicture(
      req.user.id,
      file,
      this.ctx(req),
    );
    return { data: settings };
  }

  @Delete('profile/picture')
  @HttpCode(200)
  async deleteProfilePicture(@Req() req: AuthenticatedRequest) {
    const settings = await this.settingsService.deleteProfilePicture(req.user.id, this.ctx(req));
    return { data: settings };
  }

  private ctx(req: AuthenticatedRequest) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}

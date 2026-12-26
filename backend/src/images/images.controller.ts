import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { PrismaService } from '../shared/prisma/prisma.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';

const PRESIGNED_TTL_SECONDS = 300;

@Controller('images')
@UseGuards(AuthGuard)
export class ImagesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: S3StorageAdapter,
  ) {}

  @Get(':id')
  async getImage(
    @Param('id', ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
    @Res() res: Response,
  ): Promise<void> {
    const image = await this.prisma.image.findUnique({ where: { id } });

    if (!image || image.userId !== req.user.id) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: 'Image not found',
      });
    }

    const url = await this.storage.getPresignedGetUrl(image.key, PRESIGNED_TTL_SECONDS);

    res.setHeader('Cache-Control', 'private, max-age=240');
    res.redirect(302, url);
  }
}

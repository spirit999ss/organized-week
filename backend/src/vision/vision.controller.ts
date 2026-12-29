import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { CreateVisualGoalDto } from './dto/create-visual-goal.dto';
import { ListVisualGoalsDto } from './dto/list-visual-goals.dto';
import { UpdateVisualGoalDto } from './dto/update-visual-goal.dto';
import { Throttle } from '@nestjs/throttler';
import { VisionService } from './vision.service';

const MAX_FILE_BYTES = 20 * 1024 * 1024;

@Controller('vision')
@UseGuards(AuthGuard)
export class VisionController {
  constructor(private readonly visionService: VisionService) {}

  @Throttle({ default: { limit: 30, ttl: 3_600_000 } })
  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_BYTES },
    }),
  )
  async create(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() dto: CreateVisualGoalDto,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException({
        code: 'FILE_REQUIRED',
        message: 'file field is required',
      });
    }
    const visualGoal = await this.visionService.create(req.user.id, dto, file, this.ctx(req));
    return { data: visualGoal };
  }

  @Get()
  async list(@Query() query: ListVisualGoalsDto, @Req() req: AuthenticatedRequest) {
    const result = await this.visionService.list(req.user.id, query);
    return {
      data: result.data,
      next_cursor: result.next_cursor,
      has_more: result.has_more,
      total: result.total,
    };
  }

  @Get('completed')
  async listCompleted(@Query() query: ListVisualGoalsDto, @Req() req: AuthenticatedRequest) {
    const result = await this.visionService.listCompleted(req.user.id, query);
    return {
      data: result.data,
      next_cursor: result.next_cursor,
      has_more: result.has_more,
      total: result.total,
    };
  }

  @Get('statistics')
  async statistics(@Req() req: AuthenticatedRequest) {
    const stats = await this.visionService.statistics(req.user.id);
    return { data: stats };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const vg = await this.visionService.getById(req.user.id, id);
    return { data: vg };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateVisualGoalDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const vg = await this.visionService.update(req.user.id, id, dto, this.ctx(req));
    return { data: vg };
  }

  @Put(':id/image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_FILE_BYTES },
    }),
  )
  async replaceImage(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: AuthenticatedRequest,
  ) {
    if (!file) {
      throw new BadRequestException({
        code: 'FILE_REQUIRED',
        message: 'file field is required',
      });
    }
    const vg = await this.visionService.replaceImage(req.user.id, id, file, this.ctx(req));
    return { data: vg };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.visionService.remove(req.user.id, id, this.ctx(req));
  }

  private ctx(req: AuthenticatedRequest) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}

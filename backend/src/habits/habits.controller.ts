import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { CreateHabitDto } from './dto/create-habit.dto';
import { ListHabitsDto } from './dto/list-habits.dto';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { UpsertHabitRecordDto } from './dto/upsert-record.dto';
import { HabitsService } from './habits.service';

@Controller('habits')
@UseGuards(AuthGuard)
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Post()
  async create(@Body() dto: CreateHabitDto, @Req() req: AuthenticatedRequest) {
    const habit = await this.habitsService.create(req.user.id, dto, this.ctx(req));
    return { data: habit };
  }

  @Get()
  async list(@Query() query: ListHabitsDto, @Req() req: AuthenticatedRequest) {
    const result = await this.habitsService.list(req.user.id, query);
    return {
      data: result.data,
      next_cursor: result.next_cursor,
      has_more: result.has_more,
      total: result.total,
    };
  }

  @Get('statistics')
  async statistics(@Req() req: AuthenticatedRequest) {
    const stats = await this.habitsService.statistics(req.user.id);
    return { data: stats };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const habit = await this.habitsService.getById(req.user.id, id);
    return { data: habit };
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHabitDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const habit = await this.habitsService.update(req.user.id, id, dto, this.ctx(req));
    return { data: habit };
  }

  @Post(':id/archive')
  @HttpCode(200)
  async archive(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const habit = await this.habitsService.archive(req.user.id, id, this.ctx(req));
    return { data: habit };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.habitsService.remove(req.user.id, id, this.ctx(req));
  }

  @Post(':id/records')
  @HttpCode(200)
  async upsertRecord(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertHabitRecordDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const habit = await this.habitsService.upsertRecord(req.user.id, id, dto, this.ctx(req));
    return { data: habit };
  }

  @Delete(':id/records/:date')
  @HttpCode(200)
  async deleteRecord(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('date') date: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const habit = await this.habitsService.deleteRecord(req.user.id, id, date, this.ctx(req));
    return { data: habit };
  }

  private ctx(req: AuthenticatedRequest) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}

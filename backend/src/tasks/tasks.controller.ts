import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import type { AuthenticatedRequest } from '../auth/types/authenticated-request.type';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTasksDto } from './dto/list-tasks.dto';
import { ReprogramTaskDto } from './dto/reprogram-task.dto';
import { WeeklyTasksDto } from './dto/weekly-tasks.dto';
import { TasksService } from './tasks.service';

@Controller('tasks')
@UseGuards(AuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  async create(@Body() dto: CreateTaskDto, @Req() req: AuthenticatedRequest) {
    const t = await this.tasksService.create(req.user.id, dto, this.ctx(req));
    return { data: t };
  }

  @Get()
  async list(@Query() q: ListTasksDto, @Req() req: AuthenticatedRequest) {
    const r = await this.tasksService.list(req.user.id, q);
    return { data: r.data, next_cursor: r.next_cursor, has_more: r.has_more, total: r.total };
  }

  @Get('weekly')
  async weekly(@Query() q: WeeklyTasksDto, @Req() req: AuthenticatedRequest) {
    const r = await this.tasksService.weekly(req.user.id, q.startDate);
    return { data: r.data };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const t = await this.tasksService.getById(req.user.id, id);
    return { data: t };
  }

  @Post(':id/subtasks/:subtaskId/complete')
  @HttpCode(200)
  async completeSub(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('subtaskId', ParseUUIDPipe) s: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const t = await this.tasksService.toggleSubtask(req.user.id, id, s, true, this.ctx(req));
    return { data: t };
  }

  @Post(':id/subtasks/:subtaskId/uncomplete')
  @HttpCode(200)
  async uncompleteSub(
    @Param('id', ParseUUIDPipe) id: string,
    @Param('subtaskId', ParseUUIDPipe) s: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const t = await this.tasksService.toggleSubtask(req.user.id, id, s, false, this.ctx(req));
    return { data: t };
  }

  @Post(':id/complete')
  @HttpCode(200)
  async completeManual(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const t = await this.tasksService.completeManual(req.user.id, id, this.ctx(req));
    return { data: t };
  }

  @Post(':id/uncomplete')
  @HttpCode(200)
  async uncompleteManual(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const t = await this.tasksService.uncompleteManual(req.user.id, id, this.ctx(req));
    return { data: t };
  }

  @Post(':id/reprogram')
  @HttpCode(200)
  async reprogram(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReprogramTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const t = await this.tasksService.reprogram(req.user.id, id, dto.scheduledDate, this.ctx(req));
    return { data: t };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.tasksService.remove(req.user.id, id, this.ctx(req));
  }

  private ctx(req: AuthenticatedRequest) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}

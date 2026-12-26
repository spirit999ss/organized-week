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
import { CreateGoalDto } from './dto/create-goal.dto';
import { ListGoalsDto } from './dto/list-goals.dto';
import { GoalsService } from './goals.service';

@Controller('goals')
@UseGuards(AuthGuard)
export class GoalsController {
  constructor(private readonly goalsService: GoalsService) {}

  @Post()
  async create(@Body() dto: CreateGoalDto, @Req() req: AuthenticatedRequest) {
    const goal = await this.goalsService.create(req.user.id, dto, this.ctx(req));
    return { data: goal };
  }

  @Get()
  async list(@Query() query: ListGoalsDto, @Req() req: AuthenticatedRequest) {
    const result = await this.goalsService.list(req.user.id, query);
    return {
      data: result.data,
      next_cursor: result.next_cursor,
      has_more: result.has_more,
      total: result.total,
    };
  }

  @Get('statistics')
  async statistics(@Req() req: AuthenticatedRequest) {
    const stats = await this.goalsService.statistics(req.user.id);
    return { data: stats };
  }

  @Get('completed')
  async listCompleted(@Query() query: ListGoalsDto, @Req() req: AuthenticatedRequest) {
    const result = await this.goalsService.listCompleted(req.user.id, query);
    return {
      data: result.data,
      next_cursor: result.next_cursor,
      has_more: result.has_more,
      total: result.total,
    };
  }

  @Get(':id')
  async getById(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    const goal = await this.goalsService.getById(req.user.id, id);
    return { data: goal };
  }

  @Post(':goalId/subtasks/:subtaskId/complete')
  @HttpCode(200)
  async completeSubtask(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @Param('subtaskId', ParseUUIDPipe) subtaskId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const goal = await this.goalsService.setSubtaskCompletion(
      req.user.id,
      goalId,
      subtaskId,
      true,
      this.ctx(req),
    );
    return { data: goal };
  }

  @Post(':goalId/subtasks/:subtaskId/uncomplete')
  @HttpCode(200)
  async uncompleteSubtask(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @Param('subtaskId', ParseUUIDPipe) subtaskId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const goal = await this.goalsService.setSubtaskCompletion(
      req.user.id,
      goalId,
      subtaskId,
      false,
      this.ctx(req),
    );
    return { data: goal };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.goalsService.remove(req.user.id, id, this.ctx(req));
  }

  private ctx(req: AuthenticatedRequest) {
    return {
      ipAddress: req.ip ?? null,
      userAgent: (req.headers['user-agent'] as string | undefined) ?? null,
    };
  }
}

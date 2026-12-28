import {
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
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(AuthGuard)
export class NotificationsController {
  constructor(private readonly svc: NotificationsService) {}

  @Get()
  async list(
    @Query() q: { cursor?: string; limit?: string; unreadOnly?: string },
    @Req() req: AuthenticatedRequest,
  ) {
    const r = await this.svc.list(req.user.id, {
      cursor: q.cursor,
      limit: q.limit ? Number(q.limit) : undefined,
      unreadOnly: q.unreadOnly === 'true',
    });
    return {
      data: r.data,
      next_cursor: r.next_cursor,
      has_more: r.has_more,
      total: r.total,
      unread_count: r.unread_count,
    };
  }

  @Get('unread-count')
  async unreadCount(@Req() req: AuthenticatedRequest) {
    const r = await this.svc.unreadCount(req.user.id);
    return { data: r };
  }

  @Post('read-all')
  @HttpCode(200)
  async markAll(@Req() req: AuthenticatedRequest) {
    const r = await this.svc.markAllRead(req.user.id);
    return { data: r };
  }

  @Post(':id/read')
  @HttpCode(200)
  async markRead(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.svc.markRead(req.user.id, id);
    return { data: { read: true } };
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: AuthenticatedRequest) {
    await this.svc.remove(req.user.id, id);
  }
}

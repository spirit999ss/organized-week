import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../shared/prisma/prisma.service';

const DEFAULT_LIMIT = 20,
  MAX_LIMIT = 100;

export interface NotificationResponse {
  id: string;
  type: string;
  title: string;
  message: string;
  metadata: unknown;
  readAt: string | null;
  createdAt: string;
}

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(userId: string, q: { cursor?: string; limit?: number; unreadOnly?: boolean }) {
    const limit = Math.min(q.limit ?? DEFAULT_LIMIT, MAX_LIMIT);
    const where = { userId, ...(q.unreadOnly ? { readAt: null } : {}) };
    const [rows, total, unread] = await this.prisma.$transaction([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit + 1,
        ...(q.cursor ? { cursor: { id: q.cursor }, skip: 1 } : {}),
      }),
      this.prisma.notification.count({ where }),
      this.prisma.notification.count({ where: { userId, readAt: null } }),
    ]);
    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    return {
      data: items.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        metadata: n.metadata,
        readAt: n.readAt ? n.readAt.toISOString() : null,
        createdAt: n.createdAt.toISOString(),
      })),
      next_cursor: hasMore ? items[items.length - 1].id : null,
      has_more: hasMore,
      total,
      unread_count: unread,
    };
  }

  async unreadCount(userId: string): Promise<{ count: number }> {
    const c = await this.prisma.notification.count({ where: { userId, readAt: null } });
    return { count: c };
  }

  async markRead(userId: string, id: string): Promise<void> {
    const r = await this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    if (r.count === 0) {
      const exists = await this.prisma.notification.findFirst({ where: { id, userId } });
      if (!exists)
        throw new NotFoundException({
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'Notification not found',
        });
    }
  }

  async markAllRead(userId: string): Promise<{ count: number }> {
    const r = await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { count: r.count };
  }

  async remove(userId: string, id: string): Promise<void> {
    const r = await this.prisma.notification.deleteMany({ where: { id, userId } });
    if (r.count === 0)
      throw new NotFoundException({
        code: 'NOTIFICATION_NOT_FOUND',
        message: 'Notification not found',
      });
  }
}

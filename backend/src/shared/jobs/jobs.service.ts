import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { NotificationService } from '../notifications/notification.service';
import { PrismaService } from '../prisma/prisma.service';

const UNVERIFIED_ACCOUNT_TTL_MS = 24 * 60 * 60 * 1000;
const SESSION_INACTIVITY_MS = 7 * 24 * 60 * 60 * 1000;
const GOAL_APPROACHING_WINDOW_MS = 24 * 60 * 60 * 1000;

function localTodayFor(tz: string | null | undefined): string {
  const safeTz = tz && tz.length > 0 ? tz : 'UTC';
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: safeTz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return fmt.format(new Date());
}

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationService: NotificationService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async expireUnverifiedAccounts(): Promise<void> {
    const cutoff = new Date(Date.now() - UNVERIFIED_ACCOUNT_TTL_MS);
    const result = await this.prisma.user.deleteMany({
      where: {
        status: 'UNVERIFIED',
        createdAt: { lt: cutoff },
      },
    });
    if (result.count > 0) {
      this.logger.log(`Deleted ${result.count} expired unverified accounts`);
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupSessions(): Promise<void> {
    const now = new Date();
    const inactivityCutoff = new Date(now.getTime() - SESSION_INACTIVITY_MS);

    const revoked = await this.prisma.session.updateMany({
      where: {
        revokedAt: null,
        lastActivityAt: { lt: inactivityCutoff },
      },
      data: {
        revokedAt: now,
        revokedReason: 'INACTIVITY',
      },
    });

    const deleted = await this.prisma.session.deleteMany({
      where: {
        expiresAt: { lt: now },
      },
    });

    if (revoked.count > 0 || deleted.count > 0) {
      this.logger.log(`Sessions cleanup: revoked=${revoked.count}, deleted=${deleted.count}`);
    }
  }

  @Cron(CronExpression.EVERY_MINUTE)
  async checkGoalDeadlines(): Promise<void> {
    const now = new Date();
    const windowEnd = new Date(now.getTime() + GOAL_APPROACHING_WINDOW_MS);

    const approaching = await this.prisma.goal.findMany({
      where: {
        status: { not: 'COMPLETED' },
        deadline: { gte: now, lte: windowEnd },
      },
    });

    for (const goal of approaching) {
      const dateKey = goal.deadline.toISOString().slice(0, 10);
      await this.notificationService.create({
        userId: goal.userId,
        type: 'GOAL_DEADLINE_APPROACHING',
        title: 'Goal deadline approaching',
        message: `Your goal "${goal.name}" is due on ${dateKey}.`,
        dedupKey: `goal_deadline:${goal.id}:${dateKey}`,
        metadata: { goalId: goal.id, goalName: goal.name },
      });
    }

    const overdue = await this.prisma.goal.findMany({
      where: {
        status: { not: 'COMPLETED' },
        deadline: { lt: now },
      },
    });

    for (const goal of overdue) {
      const dateKey = goal.deadline.toISOString().slice(0, 10);
      await this.notificationService.create({
        userId: goal.userId,
        type: 'GOAL_OVERDUE',
        title: 'Goal overdue',
        message: `Your goal "${goal.name}" is past its deadline (${dateKey}).`,
        dedupKey: `goal_overdue:${goal.id}:${dateKey}`,
        metadata: { goalId: goal.id, goalName: goal.name },
      });
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async rescheduleOverdueTasks(): Promise<void> {
    const users = await this.prisma.user.findMany({
      where: { tasks: { some: { completedAt: null } } },
      select: { id: true, timezone: true },
    });
    let moved = 0;
    for (const u of users) {
      const localTodayStr = localTodayFor(u.timezone);
      const localToday = new Date(localTodayStr + 'T00:00:00.000Z');
      const tomorrow = new Date(localToday.getTime() + 86_400_000);
      const res = await this.prisma.task.updateMany({
        where: { userId: u.id, completedAt: null, scheduledDate: { lt: localToday } },
        data: { scheduledDate: tomorrow },
      });
      moved += res.count;
    }
    if (moved > 0) this.logger.log(`Rescheduled ${moved} overdue tasks`);
  }

  @Cron(CronExpression.EVERY_HOUR)
  async cleanupRateLimitHits(): Promise<void> {
    const result = await this.prisma.rateLimitHit.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    if (result.count > 0) {
      this.logger.log(`Cleaned up ${result.count} expired rate limit hits`);
    }
  }
}

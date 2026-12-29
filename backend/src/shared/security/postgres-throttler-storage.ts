import { Injectable } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';
import { PrismaService } from '../prisma/prisma.service';

export interface ThrottlerStorageRecord {
  totalHits: number;
  timeToExpire: number;
  isBlocked: boolean;
  timeToBlockExpire?: number;
}

interface RateLimitRow {
  hits: number;
  expires_at: Date;
}

@Injectable()
export class PostgresThrottlerStorage implements ThrottlerStorage {
  constructor(private readonly prisma: PrismaService) {}

  async increment(key: string, ttl: number): Promise<ThrottlerStorageRecord> {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttl);

    const rows = await this.prisma.$queryRaw<RateLimitRow[]>`
      INSERT INTO rate_limit_hits ("key", hits, expires_at, created_at)
      VALUES (${key}, 1, ${expiresAt}, ${now})
      ON CONFLICT ("key") DO UPDATE
      SET
        hits = CASE
          WHEN rate_limit_hits.expires_at < ${now} THEN 1
          ELSE rate_limit_hits.hits + 1
        END,
        expires_at = CASE
          WHEN rate_limit_hits.expires_at < ${now} THEN ${expiresAt}
          ELSE rate_limit_hits.expires_at
        END
      RETURNING hits, expires_at
    `;

    const record = rows[0];
    const timeToExpire = Math.max(
      0,
      Math.ceil((record.expires_at.getTime() - now.getTime()) / 1000),
    );

    return {
      totalHits: record.hits,
      timeToExpire,
      isBlocked: false,
    };
  }
}

import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { GoalsModule } from './goals/goals.module';
import { HabitsModule } from './habits/habits.module';
import { TasksModule } from './tasks/tasks.module';
import { NotificationsModule } from './notifications/notifications.module';
import { ImagesModule } from './images/images.module';
import { VisionModule } from './vision/vision.module';
import { SettingsModule } from './settings/settings.module';
import configuration from './shared/config/configuration';
import { HealthModule } from './shared/health/health.module';
import { JobsModule } from './shared/jobs/jobs.module';
import { PrismaModule } from './shared/prisma/prisma.module';
import { SharedModule } from './shared/shared.module';
import { CustomThrottlerGuard } from './shared/security/custom-throttler.guard';
import { PostgresThrottlerStorage } from './shared/security/postgres-throttler-storage';
import { PrismaService } from './shared/prisma/prisma.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ScheduleModule.forRoot(),

    ThrottlerModule.forRootAsync({
      inject: [PrismaService],

      useFactory: (prisma: PrismaService) => ({
        throttlers: [{ ttl: 60_000, limit: 300 }],

        storage: new PostgresThrottlerStorage(prisma),
      }),
    }),
    PrismaModule,
    SharedModule,
    HealthModule,
    AuthModule,
    JobsModule,
    SettingsModule,
    ImagesModule,
    GoalsModule,
    VisionModule,

    HabitsModule,

    TasksModule,

    NotificationsModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: CustomThrottlerGuard }],
})
export class AppModule {}

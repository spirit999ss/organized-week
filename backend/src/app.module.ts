import { Module } from '@nestjs/common';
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

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ScheduleModule.forRoot(),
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
})
export class AppModule {}

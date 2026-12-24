import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './shared/health/health.module';
import { Module } from '@nestjs/common';
import { PrismaModule } from './shared/prisma/prisma.module';
import { SharedModule } from './shared/shared.module';
import { ThrottlerModule } from '@nestjs/throttler';
import configuration from './shared/config/configuration';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 300 }]),
    PrismaModule,
    HealthModule,
    SharedModule,
  ],
})
export class AppModule {}

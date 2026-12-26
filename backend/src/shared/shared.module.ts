import { Global, Module } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuditService } from './audit/audit.service';
import { EmailService } from './email/email.service';
import { SessionCookieService } from './http/session-cookie.service';
import { ImageProcessor } from './images/image-processor';
import { NotificationService } from './notifications/notification.service';
import { PasswordService } from './security/password.service';
import { TokenService } from './security/token.service';
import { TurnstileService } from './security/turnstile.service';
import { S3StorageAdapter } from './storage/s3-storage.adapter';

@Global()
@Module({
  providers: [
    PasswordService,
    TokenService,
    SessionCookieService,
    EmailService,
    AuditService,
    AuthGuard,
    NotificationService,
    TurnstileService,
    ImageProcessor,
    S3StorageAdapter,
  ],
  exports: [
    PasswordService,
    TokenService,
    SessionCookieService,
    EmailService,
    AuditService,
    AuthGuard,
    NotificationService,
    TurnstileService,
    ImageProcessor,
    S3StorageAdapter,
  ],
})
export class SharedModule {}

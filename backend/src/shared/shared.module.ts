import { Global, Module } from '@nestjs/common';
import { AuthGuard } from '../auth/guards/auth.guard';
import { AuditService } from './audit/audit.service';
import { EmailService } from './email/email.service';
import { SessionCookieService } from './http/session-cookie.service';
import { PasswordService } from './security/password.service';
import { TokenService } from './security/token.service';

@Global()
@Module({
  providers: [
    PasswordService,
    TokenService,
    SessionCookieService,
    EmailService,
    AuditService,
    AuthGuard,
  ],
  exports: [
    PasswordService,
    TokenService,
    SessionCookieService,
    EmailService,
    AuditService,
    AuthGuard,
  ],
})
export class SharedModule {}

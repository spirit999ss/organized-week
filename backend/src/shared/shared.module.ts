import { Global, Module } from '@nestjs/common';
import { EmailService } from './email/email.service';
import { SessionCookieService } from './http/session-cookie.service';
import { PasswordService } from './security/password.service';
import { TokenService } from './security/token.service';

@Global()
@Module({
  providers: [PasswordService, TokenService, SessionCookieService, EmailService],
  exports: [PasswordService, TokenService, SessionCookieService, EmailService],
})
export class SharedModule {}

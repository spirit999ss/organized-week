import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface VerificationEmailPayload {
  to: string;
  firstName: string;
  token: string;
  language?: string | null;
}

export interface PasswordResetEmailPayload {
  to: string;
  firstName: string;
  token: string;
  language?: string | null;
}

export interface SecurityAlertEmailPayload {
  to: string;
  firstName: string;
  event: 'PASSWORD_CHANGED' | 'PASSWORD_RESET' | 'NEW_DEVICE_LOGIN';
  language?: string | null;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(private readonly configService: ConfigService) {}

  async sendVerificationEmail(payload: VerificationEmailPayload): Promise<void> {
    const frontendUrl = this.configService.get<string>('frontendUrl') ?? 'http://localhost:3001';
    const verifyUrl = `${frontendUrl}/verify-email?token=${encodeURIComponent(payload.token)}`;
    this.logger.log(
      `[DEV EMAIL] Verification link for ${payload.to} (${payload.language ?? 'en'}): ${verifyUrl}`,
    );
  }

  async sendPasswordResetEmail(payload: PasswordResetEmailPayload): Promise<void> {
    const frontendUrl = this.configService.get<string>('frontendUrl') ?? 'http://localhost:3001';
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(payload.token)}`;
    this.logger.log(
      `[DEV EMAIL] Password reset link for ${payload.to} (${payload.language ?? 'en'}): ${resetUrl}`,
    );
  }

  async sendSecurityAlertEmail(payload: SecurityAlertEmailPayload): Promise<void> {
    this.logger.log(
      `[DEV EMAIL] Security alert to ${payload.to} (${payload.language ?? 'en'}): ${payload.event}`,
    );
  }
}

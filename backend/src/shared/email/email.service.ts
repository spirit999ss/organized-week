import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface VerificationEmailPayload {
  to: string;
  firstName: string;
  token: string;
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
}

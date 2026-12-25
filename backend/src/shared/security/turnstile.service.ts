import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

@Injectable()
export class TurnstileService {
  private readonly logger = new Logger(TurnstileService.name);

  constructor(private readonly configService: ConfigService) {}

  async verifyOrThrow(token: string | undefined, ipAddress?: string | null): Promise<void> {
    const secret = this.configService.get<string>('TURNSTILE_SECRET_KEY');
    if (!secret) {
      // Dev/test bypass: no secret configured.
      return;
    }

    if (!token) {
      throw new BadRequestException({
        code: 'CAPTCHA_REQUIRED',
        message: 'CAPTCHA verification is required',
      });
    }

    const body = new URLSearchParams();
    body.set('secret', secret);
    body.set('response', token);
    if (ipAddress) body.set('remoteip', ipAddress);

    try {
      const response = await fetch(VERIFY_URL, { method: 'POST', body });
      const data = (await response.json()) as { success?: boolean };
      if (!data.success) {
        throw new BadRequestException({
          code: 'CAPTCHA_INVALID',
          message: 'CAPTCHA verification failed',
        });
      }
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      this.logger.error(
        'Turnstile verification request failed',
        error instanceof Error ? error.stack : String(error),
      );
      throw new BadRequestException({
        code: 'CAPTCHA_INVALID',
        message: 'CAPTCHA verification failed',
      });
    }
  }
}

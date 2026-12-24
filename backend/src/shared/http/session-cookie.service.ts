import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { CookieOptions, Response } from 'express';

@Injectable()
export class SessionCookieService {
  constructor(private readonly configService: ConfigService) {}

  getCookieName(): string {
    const nodeEnv = this.configService.get<string>('nodeEnv') ?? process.env.NODE_ENV;
    return nodeEnv === 'production' ? '__Host-ow_session' : 'ow_session';
  }

  getCookieOptions(maxAgeMs?: number): CookieOptions {
    const isProd = this.getCookieName() === '__Host-ow_session';
    return {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
      ...(maxAgeMs !== undefined ? { maxAge: maxAgeMs } : {}),
    };
  }

  setSessionCookie(res: Response, token: string, maxAgeMs?: number): void {
    res.cookie(this.getCookieName(), token, this.getCookieOptions(maxAgeMs));
  }

  clearSessionCookie(res: Response): void {
    res.clearCookie(this.getCookieName(), this.getCookieOptions());
  }
}

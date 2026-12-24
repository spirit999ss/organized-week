import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../shared/prisma/prisma.service';
import { SessionCookieService } from '../../shared/http/session-cookie.service';
import { TokenService } from '../../shared/security/token.service';
import type { AuthenticatedRequest } from '../types/authenticated-request.type';

const INACTIVITY_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly cookieService: SessionCookieService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookieName = this.cookieService.getCookieName();
    const rawToken = request.cookies?.[cookieName] as string | undefined;

    if (!rawToken) {
      throw new UnauthorizedException({
        code: 'AUTH_REQUIRED',
        message: 'Authentication required',
      });
    }

    const tokenHash = this.tokenService.hashToken(rawToken);
    const session = await this.prisma.session.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid session',
      });
    }

    if (session.revokedAt) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Session revoked',
      });
    }

    const now = new Date();
    if (session.expiresAt <= now) {
      throw new UnauthorizedException({
        code: 'AUTH_EXPIRED',
        message: 'Session expired',
      });
    }

    if (now.getTime() - session.lastActivityAt.getTime() > INACTIVITY_MS) {
      await this.prisma.session.update({
        where: { id: session.id },
        data: {
          revokedAt: now,
          revokedReason: 'INACTIVITY',
        },
      });
      throw new UnauthorizedException({
        code: 'AUTH_EXPIRED',
        message: 'Session expired due to inactivity',
      });
    }

    if (session.user.status !== 'ACTIVE') {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Account is not active',
      });
    }

    await this.prisma.session.update({
      where: { id: session.id },
      data: { lastActivityAt: now },
    });

    request.user = {
      id: session.user.id,
      email: session.user.email,
      firstName: session.user.firstName,
      lastName: session.user.lastName,
      status: session.user.status,
      languagePreference: session.user.languagePreference,
      themePreference: session.user.themePreference,
      emailVerifiedAt: session.user.emailVerifiedAt,
    };
    request.sessionId = session.id;

    return true;
  }
}

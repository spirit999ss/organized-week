import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash } from 'node:crypto';
import { AuditService } from '../shared/audit/audit.service';
import { EmailService } from '../shared/email/email.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { PasswordService } from '../shared/security/password.service';
import { TokenService } from '../shared/security/token.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';

const VERIFICATION_TOKEN_TTL_MS = 15 * 60 * 1000;
const LOGIN_RESTRICTION_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;
const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface AuthContext {
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuthResultUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;
  languagePreference: string | null;
  themePreference: string;
  emailVerifiedAt: Date | null;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
    private readonly auditService: AuditService,
  ) {}

  async register(dto: RegisterDto, ctx: AuthContext): Promise<AuthResultUser> {
    const email = dto.email.trim().toLowerCase();

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException({
        code: 'EMAIL_ALREADY_REGISTERED',
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await this.passwordService.hash(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash,
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        authProvider: 'EMAIL',
        status: 'UNVERIFIED',
        emailVerifiedAt: null,
      },
    });

    await this.issueVerificationToken(user.id, user.email, user.firstName, user.languagePreference);

    await this.auditService.log({
      userId: user.id,
      action: 'USER_REGISTERED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { email: user.email },
    });

    return this.toAuthResultUser(user);
  }

  async verifyEmail(rawToken: string, ctx: AuthContext): Promise<{ verified: true }> {
    const tokenHash = this.tokenService.hashToken(rawToken);
    const record = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt) {
      throw new BadRequestException({
        code: 'INVALID_VERIFICATION_TOKEN',
        message: 'Verification link is invalid or has already been used',
      });
    }

    if (record.expiresAt <= new Date()) {
      throw new BadRequestException({
        code: 'VERIFICATION_TOKEN_EXPIRED',
        message: 'Verification link has expired',
      });
    }

    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.emailVerificationToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      this.prisma.user.update({
        where: { id: record.userId },
        data: { emailVerifiedAt: now, status: 'ACTIVE' },
      }),
    ]);

    await this.auditService.log({
      userId: record.userId,
      action: 'EMAIL_VERIFIED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return { verified: true };
  }

  async resendVerification(emailRaw: string, ctx: AuthContext): Promise<{ sent: true }> {
    const email = emailRaw.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || user.status !== 'UNVERIFIED') {
      // Do not leak account existence or state.
      return { sent: true };
    }

    await this.prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    await this.issueVerificationToken(user.id, user.email, user.firstName, user.languagePreference);

    await this.auditService.log({
      userId: user.id,
      action: 'VERIFICATION_RESENT',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return { sent: true };
  }

  async login(
    dto: LoginDto,
    ctx: AuthContext,
  ): Promise<{ user: AuthResultUser; token: string; expiresAt: Date }> {
    const email = dto.email.trim().toLowerCase();
    const now = new Date();

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid credentials',
      });
    }

    if (user.loginRestrictedUntil && user.loginRestrictedUntil > now) {
      throw new ForbiddenException({
        code: 'LOGIN_RESTRICTED',
        message: 'Too many failed attempts. Try again later.',
        details: {
          retryAfterSeconds: Math.ceil(
            (user.loginRestrictedUntil.getTime() - now.getTime()) / 1000,
          ),
        },
      });
    }

    const passwordOk = await this.passwordService.verify(user.passwordHash, dto.password);

    if (!passwordOk) {
      const nextFailures = user.failedLoginAttempts + 1;
      const updateData: {
        failedLoginAttempts: number;
        loginRestrictedUntil?: Date | null;
      } = { failedLoginAttempts: nextFailures };

      if (nextFailures >= MAX_FAILED_ATTEMPTS) {
        updateData.loginRestrictedUntil = new Date(now.getTime() + LOGIN_RESTRICTION_MS);
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: updateData,
      });

      await this.auditService.log({
        userId: user.id,
        action: 'LOGIN_FAILED',
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        metadata: { failedLoginAttempts: nextFailures },
      });

      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid credentials',
      });
    }

    if (user.status === 'UNVERIFIED') {
      throw new ForbiddenException({
        code: 'EMAIL_NOT_VERIFIED',
        message: 'Email address must be verified before login',
      });
    }

    if (user.status !== 'ACTIVE') {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Account is not active',
      });
    }

    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const expiresAt = new Date(now.getTime() + DEFAULT_SESSION_TTL_MS);
    const deviceFingerprint = this.deviceFingerprint(ctx);

    await this.prisma.$transaction([
      this.prisma.session.create({
        data: {
          userId: user.id,
          tokenHash,
          deviceFingerprint,
          userAgent: ctx.userAgent ?? null,
          ipAddress: ctx.ipAddress ?? null,
          rememberMe: false,
          lastActivityAt: now,
          expiresAt,
        },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          loginRestrictedUntil: null,
          lastLoginAt: now,
        },
      }),
    ]);

    await this.auditService.log({
      userId: user.id,
      action: 'USER_LOGGED_IN',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return {
      user: this.toAuthResultUser(user),
      token: rawToken,
      expiresAt,
    };
  }

  async logout(sessionId: string, userId: string, ctx: AuthContext): Promise<void> {
    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date(), revokedReason: 'LOGOUT' },
    });

    await this.auditService.log({
      userId,
      action: 'USER_LOGGED_OUT',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });
  }

  private async issueVerificationToken(
    userId: string,
    email: string,
    firstName: string,
    language: string | null,
  ): Promise<void> {
    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_MS);

    await this.prisma.emailVerificationToken.create({
      data: { userId, tokenHash, expiresAt },
    });

    await this.emailService.sendVerificationEmail({
      to: email,
      firstName,
      token: rawToken,
      language,
    });
  }

  private deviceFingerprint(ctx: AuthContext): string {
    const ua = ctx.userAgent ?? 'unknown';
    const ip = ctx.ipAddress ?? 'unknown';
    return createHash('sha256').update(`${ua}|${ip}`).digest('hex');
  }

  private toAuthResultUser(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
    languagePreference: string | null;
    themePreference: string;
    emailVerifiedAt: Date | null;
  }): AuthResultUser {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      status: user.status,
      languagePreference: user.languagePreference,
      themePreference: user.themePreference,
      emailVerifiedAt: user.emailVerifiedAt,
    };
  }
}

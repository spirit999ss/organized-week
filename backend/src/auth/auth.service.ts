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
import { NotificationService } from '../shared/notifications/notification.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { PasswordService } from '../shared/security/password.service';
import { TokenService } from '../shared/security/token.service';
import { TurnstileService } from '../shared/security/turnstile.service';
import type { LoginDto } from './dto/login.dto';
import type { RegisterDto } from './dto/register.dto';
import { toSessionDto, type SessionDto } from './dto/session.dto';

const VERIFICATION_TOKEN_TTL_MS = 15 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 15 * 60 * 1000;
const LOGIN_RESTRICTION_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 10;
const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const REMEMBER_ME_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_ACTIVE_SESSIONS = 3;
const LOGIN_ATTEMPT_TOKEN_TTL_MS = 5 * 60 * 1000;
const PASSWORD_POLICY = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).{8,}$/;
const RECENT_AUTH_WINDOW_MS = 15 * 60 * 1000;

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

export type LoginResult =
  | { status: 'ok'; user: AuthResultUser; token: string; expiresAt: Date }
  | {
      status: 'device_limit';
      loginAttemptToken: string;
      activeSessions: SessionDto[];
    };

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
    private readonly auditService: AuditService,
    private readonly notificationService: NotificationService,
    private readonly turnstileService: TurnstileService,
  ) {}

  async register(dto: RegisterDto, ctx: AuthContext): Promise<AuthResultUser> {
    await this.turnstileService.verifyOrThrow(dto.captchaToken, ctx.ipAddress);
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
        languagePreference: dto.language ?? null,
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

  async login(dto: LoginDto, ctx: AuthContext): Promise<LoginResult> {
    await this.turnstileService.verifyOrThrow(dto.captchaToken, ctx.ipAddress);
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

    const activeSessions = await this.prisma.session.findMany({
      where: {
        userId: user.id,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { lastActivityAt: 'desc' },
    });

    if (activeSessions.length >= MAX_ACTIVE_SESSIONS) {
      const rawAttemptToken = this.tokenService.generateOpaqueToken();
      const attemptTokenHash = this.tokenService.hashToken(rawAttemptToken);
      const attemptExpiresAt = new Date(now.getTime() + LOGIN_ATTEMPT_TOKEN_TTL_MS);

      await this.prisma.loginAttemptToken.create({
        data: {
          userId: user.id,
          tokenHash: attemptTokenHash,
          deviceFingerprint: this.deviceFingerprint(ctx),
          userAgent: ctx.userAgent ?? null,
          ipAddress: ctx.ipAddress ?? null,
          rememberMe: dto.rememberMe ?? false,
          expiresAt: attemptExpiresAt,
        },
      });

      await this.auditService.log({
        userId: user.id,
        action: 'LOGIN_DEVICE_LIMIT_REACHED',
        ipAddress: ctx.ipAddress ?? null,
        userAgent: ctx.userAgent ?? null,
        metadata: { activeSessions: activeSessions.length },
      });

      return {
        status: 'device_limit',
        loginAttemptToken: rawAttemptToken,
        activeSessions: activeSessions.map((s) => toSessionDto(s, '')),
      };
    }

    const completed = await this.completeLogin(user, dto.rememberMe ?? false, ctx);
    return { status: 'ok', ...completed };
  }

  async completeDeviceLimitLogin(
    loginAttemptToken: string,
    disconnectSessionId: string,
    ctx: AuthContext,
  ): Promise<{ user: AuthResultUser; token: string; expiresAt: Date }> {
    const tokenHash = this.tokenService.hashToken(loginAttemptToken);
    const attempt = await this.prisma.loginAttemptToken.findUnique({
      where: { tokenHash },
    });

    if (!attempt || attempt.usedAt || attempt.expiresAt <= new Date()) {
      throw new BadRequestException({
        code: 'INVALID_LOGIN_ATTEMPT_TOKEN',
        message: 'Login attempt is invalid or has expired',
      });
    }

    const session = await this.prisma.session.findUnique({
      where: { id: disconnectSessionId },
    });

    if (!session || session.userId !== attempt.userId || session.revokedAt !== null) {
      throw new BadRequestException({
        code: 'INVALID_DISCONNECT_SESSION',
        message: 'Session to disconnect is invalid',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: attempt.userId },
    });
    if (!user) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid account',
      });
    }

    await this.prisma.$transaction([
      this.prisma.loginAttemptToken.update({
        where: { id: attempt.id },
        data: { usedAt: new Date() },
      }),
      this.prisma.session.update({
        where: { id: session.id },
        data: {
          revokedAt: new Date(),
          revokedReason: 'DEVICE_LIMIT_REPLACED',
        },
      }),
    ]);

    await this.auditService.log({
      userId: user.id,
      action: 'LOGIN_DEVICE_REPLACED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { disconnectedSessionId: session.id },
    });

    return this.completeLogin(user, attempt.rememberMe, ctx);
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

  async forgotPassword(emailRaw: string, ctx: AuthContext): Promise<{ sent: true }> {
    const email = emailRaw.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user || user.status !== 'ACTIVE' || !user.passwordHash) {
      return { sent: true };
    }

    await this.prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

    await this.prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    await this.emailService.sendPasswordResetEmail({
      to: user.email,
      firstName: user.firstName,
      token: rawToken,
      language: user.languagePreference,
    });

    await this.auditService.log({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return { sent: true };
  }

  async resetPassword(
    rawToken: string,
    newPassword: string,
    ctx: AuthContext,
  ): Promise<{ reset: true }> {
    this.assertPasswordPolicy(newPassword);

    const tokenHash = this.tokenService.hashToken(rawToken);
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt) {
      throw new BadRequestException({
        code: 'INVALID_RESET_TOKEN',
        message: 'Reset link is invalid or has already been used',
      });
    }

    if (record.expiresAt <= new Date()) {
      throw new BadRequestException({
        code: 'RESET_TOKEN_EXPIRED',
        message: 'Reset link has expired',
      });
    }

    const user = await this.prisma.user.findUnique({
      where: { id: record.userId },
    });
    if (!user) {
      throw new BadRequestException({
        code: 'INVALID_RESET_TOKEN',
        message: 'Reset link is invalid or has already been used',
      });
    }

    const passwordHash = await this.passwordService.hash(newPassword);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: now },
      }),
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      this.prisma.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now, revokedReason: 'PASSWORD_RESET' },
      }),
    ]);

    await this.notificationService.create({
      userId: user.id,
      type: 'SECURITY_PASSWORD_RESET',
      title: 'Your password was reset',
      message: 'If you did not perform this action, reset your password immediately.',
    });

    await this.emailService.sendSecurityAlertEmail({
      to: user.email,
      firstName: user.firstName,
      event: 'PASSWORD_RESET',
      language: user.languagePreference,
    });

    await this.auditService.log({
      userId: user.id,
      action: 'PASSWORD_RESET_COMPLETED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });

    return { reset: true };
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
    ctx: AuthContext,
  ): Promise<void> {
    this.assertPasswordPolicy(newPassword);

    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.passwordHash) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid account',
      });
    }

    const currentOk = await this.passwordService.verify(user.passwordHash, currentPassword);
    if (!currentOk) {
      throw new BadRequestException({
        code: 'CURRENT_PASSWORD_INVALID',
        message: 'Current password is incorrect',
      });
    }

    const passwordHash = await this.passwordService.hash(newPassword);
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      this.prisma.session.updateMany({
        where: { userId: user.id, revokedAt: null },
        data: { revokedAt: now, revokedReason: 'PASSWORD_CHANGED' },
      }),
    ]);

    await this.notificationService.create({
      userId: user.id,
      type: 'SECURITY_PASSWORD_CHANGED',
      title: 'Your password was changed',
      message: 'If you did not perform this action, reset your password immediately.',
    });

    await this.emailService.sendSecurityAlertEmail({
      to: user.email,
      firstName: user.firstName,
      event: 'PASSWORD_CHANGED',
      language: user.languagePreference,
    });

    await this.auditService.log({
      userId: user.id,
      action: 'PASSWORD_CHANGED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
    });
  }

  async listSessions(userId: string, currentSessionId: string): Promise<SessionDto[]> {
    const now = new Date();
    const sessions = await this.prisma.session.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: now },
      },
      orderBy: { lastActivityAt: 'desc' },
    });

    return sessions.map((s) => toSessionDto(s, currentSessionId));
  }

  async disconnectSession(userId: string, sessionId: string, ctx: AuthContext): Promise<void> {
    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.userId !== userId || session.revokedAt !== null) {
      throw new BadRequestException({
        code: 'INVALID_SESSION',
        message: 'Session is invalid or already revoked',
      });
    }

    await this.prisma.session.update({
      where: { id: sessionId },
      data: { revokedAt: new Date(), revokedReason: 'USER_DISCONNECTED' },
    });

    await this.auditService.log({
      userId,
      action: 'SESSION_DISCONNECTED',
      ipAddress: ctx.ipAddress ?? null,
      userAgent: ctx.userAgent ?? null,
      metadata: { sessionId },
    });
  }

  async deleteAccount(
    userId: string,
    sessionId: string,
    confirmation: string,
    ctx: AuthContext,
  ): Promise<void> {
    if (confirmation !== 'DELETE') {
      throw new BadRequestException({
        code: 'INVALID_CONFIRMATION',
        message: 'Confirmation must be exactly DELETE',
      });
    }

    const session = await this.prisma.session.findUnique({
      where: { id: sessionId },
    });

    if (!session || session.userId !== userId || session.revokedAt !== null) {
      throw new UnauthorizedException({
        code: 'AUTH_INVALID',
        message: 'Invalid session',
      });
    }

    const recentAuthCutoff = new Date(Date.now() - RECENT_AUTH_WINDOW_MS);
    if (session.createdAt < recentAuthCutoff) {
      throw new ForbiddenException({
        code: 'RECENT_AUTH_REQUIRED',
        message: 'Recent authentication is required to delete the account',
      });
    }

    await this.prisma.$transaction([
      this.prisma.auditLog.create({
        data: {
          userId,
          action: 'ACCOUNT_DELETED',
          ipAddress: ctx.ipAddress ?? null,
          userAgent: ctx.userAgent ?? null,
        },
      }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);
  }

  private async completeLogin(
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      status: string;
      languagePreference: string | null;
      themePreference: string;
      emailVerifiedAt: Date | null;
    },
    rememberMe: boolean,
    ctx: AuthContext,
  ): Promise<{ user: AuthResultUser; token: string; expiresAt: Date }> {
    const now = new Date();
    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenHash = this.tokenService.hashToken(rawToken);
    const expiresAt = new Date(
      now.getTime() + (rememberMe ? REMEMBER_ME_SESSION_TTL_MS : DEFAULT_SESSION_TTL_MS),
    );
    const deviceFingerprint = this.deviceFingerprint(ctx);

    await this.prisma.$transaction([
      this.prisma.session.create({
        data: {
          userId: user.id,
          tokenHash,
          deviceFingerprint,
          userAgent: ctx.userAgent ?? null,
          ipAddress: ctx.ipAddress ?? null,
          rememberMe,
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
      metadata: { rememberMe },
    });

    const otherSessions = await this.prisma.session.findMany({
      where: {
        userId: user.id,
        revokedAt: null,
        expiresAt: { gt: now },
        NOT: { tokenHash },
      },
    });
    const seenBefore = otherSessions.some((s) => s.deviceFingerprint === deviceFingerprint);
    if (!seenBefore && otherSessions.length > 0) {
      await this.notificationService.create({
        userId: user.id,
        type: 'SECURITY_NEW_DEVICE_LOGIN',
        title: 'New device sign-in',
        message: 'Your account was accessed from a device we have not seen before.',
        metadata: { deviceFingerprint },
      });
      await this.emailService.sendSecurityAlertEmail({
        to: user.email,
        firstName: user.firstName,
        event: 'NEW_DEVICE_LOGIN',
        language: user.languagePreference,
      });
    }

    return {
      user: this.toAuthResultUser(user),
      token: rawToken,
      expiresAt,
    };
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

  private assertPasswordPolicy(password: string): void {
    if (!PASSWORD_POLICY.test(password)) {
      throw new BadRequestException({
        code: 'VALIDATION_ERROR',
        message:
          'Password must be at least 8 characters and contain an uppercase letter, a lowercase letter, and a digit',
      });
    }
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

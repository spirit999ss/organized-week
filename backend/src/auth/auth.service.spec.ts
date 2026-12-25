import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { AuditService } from '../shared/audit/audit.service';
import { EmailService } from '../shared/email/email.service';
import { NotificationService } from '../shared/notifications/notification.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { PasswordService } from '../shared/security/password.service';
import { TokenService } from '../shared/security/token.service';
import { TurnstileService } from '../shared/security/turnstile.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let prisma: {
    user: { findUnique: jest.Mock; create: jest.Mock; update: jest.Mock; delete: jest.Mock };
    auditLog: { create: jest.Mock };
    session: {
      create: jest.Mock;
      update: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      updateMany: jest.Mock;
    };
    emailVerificationToken: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    passwordResetToken: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    loginAttemptToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    $transaction: jest.Mock;
  };
  let passwordService: { hash: jest.Mock; verify: jest.Mock };
  let tokenService: { generateOpaqueToken: jest.Mock; hashToken: jest.Mock };
  let emailService: {
    sendVerificationEmail: jest.Mock;
    sendPasswordResetEmail: jest.Mock;
    sendSecurityAlertEmail: jest.Mock;
  };
  let auditService: { log: jest.Mock };
  let notificationService: { create: jest.Mock };
  let turnstileService: { verifyOrThrow: jest.Mock };

  const ctx = { ipAddress: '127.0.0.1', userAgent: 'jest' };
  const baseUser = {
    id: 'user-id',
    email: 'ana@example.com',
    passwordHash: 'hashed',
    firstName: 'Ana',
    lastName: 'Test',
    profilePictureImageId: null,
    profilePictureAvatarKey: null,
    authProvider: 'EMAIL',
    googleId: null,
    emailVerifiedAt: null,
    status: 'UNVERIFIED',
    languagePreference: null,
    themePreference: 'light',
    timezone: null,
    notificationsOptional: true,
    pushNotificationsEnabled: true,
    failedLoginAttempts: 0,
    loginRestrictedUntil: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastLoginAt: null,
  };
  const activeUser = {
    ...baseUser,
    status: 'ACTIVE',
    emailVerifiedAt: new Date(),
  };
  const sessionFixture = (id: string) => ({
    id,
    deviceName: 'Chrome',
    deviceType: 'desktop',
    userAgent: 'jest-ua',
    ipAddress: '127.0.0.1',
    rememberMe: false,
    createdAt: new Date(),
    lastActivityAt: new Date(),
    expiresAt: new Date(Date.now() + 60_000),
  });

  beforeEach(() => {
    turnstileService = {
      verifyOrThrow: jest.fn().mockResolvedValue(undefined),
    };
    prisma = {
      user: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn(), delete: jest.fn() },
      session: {
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        updateMany: jest.fn(),
      },
      emailVerificationToken: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      passwordResetToken: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      loginAttemptToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      auditLog: { create: jest.fn() },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };
    prisma.session.findMany.mockResolvedValue([]);
    prisma.auditLog.create.mockResolvedValue({});
    prisma.user.delete.mockResolvedValue({});

    passwordService = {
      hash: jest.fn().mockResolvedValue('hashed'),
      verify: jest.fn(),
    };
    tokenService = {
      generateOpaqueToken: jest.fn().mockReturnValue('raw-token'),
      hashToken: jest.fn((t: string) => `hash-${t}`),
    };
    emailService = {
      sendVerificationEmail: jest.fn().mockResolvedValue(undefined),
      sendPasswordResetEmail: jest.fn().mockResolvedValue(undefined),
      sendSecurityAlertEmail: jest.fn().mockResolvedValue(undefined),
    };
    auditService = {
      log: jest.fn().mockResolvedValue(undefined),
    };
    notificationService = {
      create: jest.fn().mockResolvedValue(undefined),
    };

    service = new AuthService(
      prisma as unknown as PrismaService,
      passwordService as unknown as PasswordService,
      tokenService as unknown as TokenService,
      emailService as unknown as EmailService,
      auditService as unknown as AuditService,
      notificationService as unknown as NotificationService,
      turnstileService as unknown as TurnstileService,
    );
  });

  describe('register', () => {
    it('creates an UNVERIFIED user, issues token and logs audit', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue(baseUser);
      prisma.emailVerificationToken.create.mockResolvedValue({});

      const result = await service.register(
        {
          firstName: 'Ana',
          lastName: 'Test',
          email: 'ANA@example.com',
          password: 'Passw0rd!',
        },
        ctx,
      );

      expect(prisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            email: 'ana@example.com',
            status: 'UNVERIFIED',
          }),
        }),
      );
      expect(prisma.emailVerificationToken.create).toHaveBeenCalled();
      expect(emailService.sendVerificationEmail).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_REGISTERED' }),
      );
      expect(result.status).toBe('UNVERIFIED');
    });

    it('throws EMAIL_ALREADY_REGISTERED when email exists', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);

      await expect(
        service.register(
          {
            firstName: 'Ana',
            lastName: 'Test',
            email: 'ana@example.com',
            password: 'Passw0rd!',
          },
          ctx,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('verifyEmail', () => {
    it('marks token used and user ACTIVE for valid token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue({
        id: 'tok-id',
        userId: 'user-id',
        usedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.emailVerificationToken.update.mockResolvedValue({});
      prisma.user.update.mockResolvedValue({});

      const result = await service.verifyEmail('valid-token', ctx);

      expect(result).toEqual({ verified: true });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'EMAIL_VERIFIED' }),
      );
    });

    it('throws for expired token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue({
        id: 'tok-id',
        userId: 'user-id',
        usedAt: null,
        expiresAt: new Date(Date.now() - 60_000),
      });

      await expect(service.verifyEmail('expired', ctx)).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws for reused token', async () => {
      prisma.emailVerificationToken.findUnique.mockResolvedValue({
        id: 'tok-id',
        userId: 'user-id',
        usedAt: new Date(),
        expiresAt: new Date(Date.now() + 60_000),
      });

      await expect(service.verifyEmail('used', ctx)).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('login', () => {
    it('creates session and resets failures on valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      passwordService.verify.mockResolvedValue(true);
      prisma.session.create.mockResolvedValue({});
      prisma.user.update.mockResolvedValue(activeUser);

      const result = await service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx);

      expect(result.status).toBe('ok');
      if (result.status === 'ok') {
        expect(result.token).toBe('raw-token');
      }
      expect(prisma.session.create).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_LOGGED_IN' }),
      );
    });

    it('increments failed attempts on bad password', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      passwordService.verify.mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(baseUser);

      await expect(
        service.login({ email: 'ana@example.com', password: 'wrong' }, ctx),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ failedLoginAttempts: 1 }),
        }),
      );
    });

    it('throws EMAIL_NOT_VERIFIED for UNVERIFIED account', async () => {
      prisma.user.findUnique.mockResolvedValue(baseUser);
      passwordService.verify.mockResolvedValue(true);

      await expect(
        service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('sets restriction on 10th failed attempt and rejects if restricted', async () => {
      const restrictedUser = {
        ...baseUser,
        status: 'ACTIVE',
        failedLoginAttempts: 9,
        loginRestrictedUntil: null,
      };
      prisma.user.findUnique.mockResolvedValue(restrictedUser);
      passwordService.verify.mockResolvedValue(false);
      prisma.user.update.mockResolvedValue(restrictedUser);

      await expect(
        service.login({ email: 'ana@example.com', password: 'wrong' }, ctx),
      ).rejects.toBeInstanceOf(UnauthorizedException);

      expect(prisma.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            failedLoginAttempts: 10,
            loginRestrictedUntil: expect.any(Date),
          }),
        }),
      );

      const lockedUser = {
        ...baseUser,
        status: 'ACTIVE',
        loginRestrictedUntil: new Date(Date.now() + 60_000),
      };
      prisma.user.findUnique.mockResolvedValue(lockedUser);

      await expect(
        service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('returns device_limit when 3 active sessions exist', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      passwordService.verify.mockResolvedValue(true);
      prisma.session.findMany.mockResolvedValue([
        sessionFixture('s1'),
        sessionFixture('s2'),
        sessionFixture('s3'),
      ]);
      prisma.loginAttemptToken.create.mockResolvedValue({});

      const result = await service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx);

      expect(result.status).toBe('device_limit');
      if (result.status === 'device_limit') {
        expect(result.loginAttemptToken).toBe('raw-token');
        expect(result.activeSessions).toHaveLength(3);
      }
      expect(prisma.loginAttemptToken.create).toHaveBeenCalled();
      expect(prisma.session.create).not.toHaveBeenCalled();
    });
  });

  describe('completeDeviceLimitLogin', () => {
    it('revokes selected session and creates a new one', async () => {
      prisma.loginAttemptToken.findUnique.mockResolvedValue({
        id: 'att-1',
        userId: 'user-id',
        usedAt: null,
        rememberMe: false,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.session.findUnique.mockResolvedValue({
        id: 'old-session',
        userId: 'user-id',
        revokedAt: null,
      });
      prisma.user.findUnique.mockResolvedValue(activeUser);
      prisma.loginAttemptToken.update.mockResolvedValue({});
      prisma.session.update.mockResolvedValue({});
      prisma.session.create.mockResolvedValue({});
      prisma.user.update.mockResolvedValue(activeUser);

      const result = await service.completeDeviceLimitLogin('attempt-token', 'old-session', ctx);

      expect(result.token).toBe('raw-token');
      expect(prisma.session.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'old-session' },
          data: expect.objectContaining({
            revokedReason: 'DEVICE_LIMIT_REPLACED',
          }),
        }),
      );
      expect(prisma.session.create).toHaveBeenCalled();
    });
  });

  describe('logout', () => {
    it('revokes only the current session', async () => {
      prisma.session.update.mockResolvedValue({});

      await service.logout('session-id', 'user-id', ctx);

      expect(prisma.session.update).toHaveBeenCalledWith({
        where: { id: 'session-id' },
        data: expect.objectContaining({ revokedReason: 'LOGOUT' }),
      });
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'USER_LOGGED_OUT' }),
      );
    });
  });

  describe('forgotPassword', () => {
    it('issues a reset token and sends email for ACTIVE user', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      prisma.passwordResetToken.updateMany.mockResolvedValue({});
      prisma.passwordResetToken.create.mockResolvedValue({});

      const result = await service.forgotPassword('ana@example.com', ctx);

      expect(result).toEqual({ sent: true });
      expect(prisma.passwordResetToken.create).toHaveBeenCalled();
      expect(emailService.sendPasswordResetEmail).toHaveBeenCalled();
      expect(auditService.log).toHaveBeenCalledWith(
        expect.objectContaining({ action: 'PASSWORD_RESET_REQUESTED' }),
      );
    });

    it('is silent for unknown email', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      const result = await service.forgotPassword('nobody@example.com', ctx);

      expect(result).toEqual({ sent: true });
      expect(prisma.passwordResetToken.create).not.toHaveBeenCalled();
    });
  });

  describe('resetPassword', () => {
    it('updates password, revokes sessions and notifies', async () => {
      prisma.passwordResetToken.findUnique.mockResolvedValue({
        id: 'reset-1',
        userId: 'user-id',
        usedAt: null,
        expiresAt: new Date(Date.now() + 60_000),
      });
      prisma.user.findUnique.mockResolvedValue(activeUser);
      prisma.passwordResetToken.update.mockResolvedValue({});
      prisma.user.update.mockResolvedValue(activeUser);
      prisma.session.updateMany.mockResolvedValue({ count: 1 });

      const result = await service.resetPassword('reset-token', 'NewPassw0rd!', ctx);

      expect(result).toEqual({ reset: true });
      expect(passwordService.hash).toHaveBeenCalledWith('NewPassw0rd!');
      expect(prisma.session.updateMany).toHaveBeenCalled();
      expect(notificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'SECURITY_PASSWORD_RESET' }),
      );
    });

    it('rejects weak password', async () => {
      await expect(service.resetPassword('t', 'weak', ctx)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('changePassword', () => {
    it('verifies current password and revokes sessions', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      passwordService.verify.mockResolvedValue(true);
      prisma.user.update.mockResolvedValue(activeUser);
      prisma.session.updateMany.mockResolvedValue({ count: 2 });

      await service.changePassword('user-id', 'Passw0rd!', 'NewPassw0rd!', ctx);

      expect(passwordService.verify).toHaveBeenCalledWith('hashed', 'Passw0rd!');
      expect(prisma.session.updateMany).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ revokedReason: 'PASSWORD_CHANGED' }),
        }),
      );
      expect(notificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'SECURITY_PASSWORD_CHANGED' }),
      );
    });

    it('rejects incorrect current password', async () => {
      prisma.user.findUnique.mockResolvedValue(activeUser);
      passwordService.verify.mockResolvedValue(false);

      await expect(
        service.changePassword('user-id', 'wrong', 'NewPassw0rd!', ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('listSessions', () => {
    it('maps sessions and marks the current one', async () => {
      prisma.session.findMany.mockResolvedValue([sessionFixture('s1'), sessionFixture('s2')]);

      const result = await service.listSessions('user-id', 's2');

      expect(result).toHaveLength(2);
      expect(result.find((s) => s.id === 's2')?.isCurrent).toBe(true);
      expect(result.find((s) => s.id === 's1')?.isCurrent).toBe(false);
    });
  });

  describe('disconnectSession', () => {
    it('revokes a session owned by the user', async () => {
      prisma.session.findUnique.mockResolvedValue({
        id: 's1',
        userId: 'user-id',
        revokedAt: null,
      });
      prisma.session.update.mockResolvedValue({});

      await service.disconnectSession('user-id', 's1', ctx);

      expect(prisma.session.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 's1' },
          data: expect.objectContaining({ revokedReason: 'USER_DISCONNECTED' }),
        }),
      );
    });

    it('rejects a session belonging to another user', async () => {
      prisma.session.findUnique.mockResolvedValue({
        id: 's1',
        userId: 'other-user',
        revokedAt: null,
      });

      await expect(service.disconnectSession('user-id', 's1', ctx)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('turnstile', () => {
    it('rejects login when turnstile verification fails', async () => {
      turnstileService.verifyOrThrow.mockRejectedValueOnce(
        new BadRequestException({ code: 'CAPTCHA_REQUIRED' }),
      );
      await expect(
        service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('deleteAccount', () => {
    it('rejects wrong confirmation', async () => {
      await expect(
        service.deleteAccount('user-id', 'session-id', 'delete', ctx),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('rejects when session is older than 15 minutes', async () => {
      prisma.session.findUnique.mockResolvedValue({
        id: 'session-id',
        userId: 'user-id',
        revokedAt: null,
        createdAt: new Date(Date.now() - 20 * 60 * 1000),
      });
      await expect(
        service.deleteAccount('user-id', 'session-id', 'DELETE', ctx),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('deletes user and logs audit when valid', async () => {
      prisma.session.findUnique.mockResolvedValue({
        id: 'session-id',
        userId: 'user-id',
        revokedAt: null,
        createdAt: new Date(),
      });
      prisma.auditLog.create.mockResolvedValue({});
      prisma.user.delete.mockResolvedValue({});
      await service.deleteAccount('user-id', 'session-id', 'DELETE', ctx);
      expect(prisma.user.delete).toHaveBeenCalledWith({ where: { id: 'user-id' } });
      expect(prisma.auditLog.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ action: 'ACCOUNT_DELETED' }),
        }),
      );
    });
  });
});

import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import { AuditService } from '../shared/audit/audit.service';
import { AuthService } from './auth.service';
import { EmailService } from '../shared/email/email.service';
import { NotificationService } from '../shared/notifications/notification.service';
import { PasswordService } from '../shared/security/password.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';

describe('AuthService', () => {
  let service: AuthService;
  let notificationService: { create: jest.Mock };

  let prisma: {
    user: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
    };
    session: {
      create: jest.Mock;
      update: jest.Mock;
    };
    emailVerificationToken: {
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    $transaction: jest.Mock;
  };

  let passwordService: { hash: jest.Mock; verify: jest.Mock };
  let tokenService: { generateOpaqueToken: jest.Mock; hashToken: jest.Mock };
  let emailService: { sendVerificationEmail: jest.Mock };
  let auditService: { log: jest.Mock };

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

  beforeEach(() => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      session: {
        create: jest.fn(),
        update: jest.fn(),
      },
      emailVerificationToken: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: jest.fn((ops: Promise<unknown>[]) => Promise.all(ops)),
    };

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
      const activeUser = {
        ...baseUser,
        status: 'ACTIVE',
        emailVerifiedAt: new Date(),
      };
      prisma.user.findUnique.mockResolvedValue(activeUser);
      passwordService.verify.mockResolvedValue(true);
      prisma.session.create.mockResolvedValue({});
      prisma.user.update.mockResolvedValue(activeUser);

      const result = await service.login({ email: 'ana@example.com', password: 'Passw0rd!' }, ctx);

      expect(result.token).toBe('raw-token');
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
});

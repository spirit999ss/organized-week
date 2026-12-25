import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import * as cookieParser from 'cookie-parser';
import * as request from 'supertest';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { HttpExceptionFilter } from '../shared/http/http-exception.filter';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard } from './guards/auth.guard';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  const mockAuthService = {
    register: jest.fn(),
    verifyEmail: jest.fn(),
    resendVerification: jest.fn(),
    login: jest.fn(),
    completeDeviceLimitLogin: jest.fn(),
    logout: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
    changePassword: jest.fn(),
    listSessions: jest.fn(),
    disconnectSession: jest.fn(),
    deleteAccount: jest.fn(),
  };

  const mockPrisma = {
    session: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
    },
  };

  const mockTokenService = {
    hashToken: jest.fn((t: string) => `hash-${t}`),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'nodeEnv') return 'test';
      if (key === 'frontendUrl') return 'http://localhost:3001';
      return undefined;
    }),
  };

  const sessionUser = {
    id: 'user-id',
    email: 'ana@example.com',
    firstName: 'Ana',
    lastName: 'Test',
    status: 'ACTIVE',
    languagePreference: null,
    themePreference: 'light',
    emailVerifiedAt: new Date(),
  };

  const validSession = {
    id: 'session-id',
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
    lastActivityAt: new Date(),
    user: sessionUser,
  };

  const sessionDtoFixture = {
    id: 'session-id',
    deviceName: 'Chrome',
    deviceType: 'desktop',
    userAgent: 'ua',
    ipAddress: '127.0.0.1',
    rememberMe: false,
    createdAt: new Date().toISOString(),
    lastActivityAt: new Date().toISOString(),
    expiresAt: new Date().toISOString(),
    isCurrent: true,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: AuthService, useValue: mockAuthService },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: TokenService, useValue: mockTokenService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/v1/auth/register rejects invalid password', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/register')
      .send({
        firstName: 'Ana',
        lastName: 'Test',
        email: 'ana@example.com',
        password: 'weak',
      })
      .expect(400);
  });

  it('POST /api/v1/auth/login sets session cookie', async () => {
    mockAuthService.login.mockResolvedValue({
      status: 'ok',
      user: sessionUser,
      token: 'raw-token',
      expiresAt: new Date(Date.now() + 60_000),
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'ana@example.com', password: 'Passw0rd!' })
      .expect(200);

    expect(res.headers['set-cookie']).toBeDefined();
    expect(res.headers['set-cookie'][0]).toContain('ow_session=');
  });

  it('POST /api/v1/auth/login returns device_limit when service reports it', async () => {
    mockAuthService.login.mockResolvedValue({
      status: 'device_limit',
      loginAttemptToken: 'attempt-token',
      activeSessions: [sessionDtoFixture],
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'ana@example.com', password: 'Passw0rd!' })
      .expect(200);

    expect(res.body.data.status).toBe('device_limit');
    expect(res.body.data.loginAttemptToken).toBe('attempt-token');
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('POST /api/v1/auth/login/device-limit sets session cookie', async () => {
    mockAuthService.completeDeviceLimitLogin.mockResolvedValue({
      user: sessionUser,
      token: 'new-token',
      expiresAt: new Date(Date.now() + 60_000),
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login/device-limit')
      .send({ loginAttemptToken: 'attempt', disconnectSessionId: 's1' })
      .expect(200);

    expect(res.headers['set-cookie'][0]).toContain('ow_session=');
  });

  it('GET /api/v1/auth/me returns 401 without cookie', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);

    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('GET /api/v1/auth/me returns user with valid cookie', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    const res = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe('user-id');
  });

  it('POST /api/v1/auth/logout revokes current session and clears cookie', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockAuthService.logout.mockResolvedValue(undefined);

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockAuthService.logout).toHaveBeenCalled();
    expect(res.headers['set-cookie'][0]).toContain('ow_session=;');
  });

  it('POST /api/v1/auth/forgot-password returns 200', async () => {
    mockAuthService.forgotPassword.mockResolvedValue({ sent: true });

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'ana@example.com' })
      .expect(200);

    expect(res.body.data).toEqual({ sent: true });
  });

  it('POST /api/v1/auth/reset-password returns 200', async () => {
    mockAuthService.resetPassword.mockResolvedValue({ reset: true });

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ token: 'reset-token', newPassword: 'NewPassw0rd!' })
      .expect(200);

    expect(res.body.data).toEqual({ reset: true });
  });

  it('POST /api/v1/auth/change-password returns 200 when authenticated', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockAuthService.changePassword.mockResolvedValue(undefined);

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ currentPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' })
      .expect(200);

    expect(res.body.data).toEqual({ changed: true });
  });

  it('POST /api/v1/auth/change-password requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .send({ currentPassword: 'Passw0rd!', newPassword: 'NewPassw0rd!' })
      .expect(401);
  });

  it('GET /api/v1/auth/sessions returns list when authenticated', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockAuthService.listSessions.mockResolvedValue([sessionDtoFixture]);

    const res = await request(app.getHttpServer())
      .get('/api/v1/auth/sessions')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].id).toBe('session-id');
  });

  it('GET /api/v1/auth/sessions requires auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/auth/sessions').expect(401);
  });

  it('DELETE /api/v1/auth/sessions/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockAuthService.disconnectSession.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/api/v1/auth/sessions/other-session')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockAuthService.disconnectSession).toHaveBeenCalled();
  });

  it('DELETE /api/v1/auth/sessions/:id requires auth', async () => {
    await request(app.getHttpServer()).delete('/api/v1/auth/sessions/other-session').expect(401);
  });

  it('POST /api/v1/auth/account/delete returns 204 when authenticated and valid', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockAuthService.deleteAccount.mockResolvedValue(undefined);

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/account/delete')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ confirmation: 'DELETE' })
      .expect(204);

    expect(mockAuthService.deleteAccount).toHaveBeenCalled();
    expect(res.headers['set-cookie'][0]).toContain('ow_session=;');
  });

  it('POST /api/v1/auth/account/delete requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/auth/account/delete')
      .send({ confirmation: 'DELETE' })
      .expect(401);
  });
});

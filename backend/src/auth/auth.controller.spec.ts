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
    logout: jest.fn(),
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

  beforeEach(async () => {
    jest.clearAllMocks();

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
      user: {
        id: 'user-id',
        email: 'ana@example.com',
        firstName: 'Ana',
        lastName: 'Test',
        status: 'ACTIVE',
        languagePreference: null,
        themePreference: 'light',
        emailVerifiedAt: new Date(),
      },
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

  it('GET /api/v1/auth/me returns 401 without cookie', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);

    expect(res.body.error.code).toBe('AUTH_REQUIRED');
  });

  it('GET /api/v1/auth/me returns user with valid cookie', async () => {
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-id',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      lastActivityAt: new Date(),
      user: {
        id: 'user-id',
        email: 'ana@example.com',
        firstName: 'Ana',
        lastName: 'Test',
        status: 'ACTIVE',
        languagePreference: null,
        themePreference: 'light',
        emailVerifiedAt: new Date(),
      },
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe('user-id');
  });

  it('POST /api/v1/auth/logout revokes current session and clears cookie', async () => {
    mockPrisma.session.findUnique.mockResolvedValue({
      id: 'session-id',
      revokedAt: null,
      expiresAt: new Date(Date.now() + 60_000),
      lastActivityAt: new Date(),
      user: {
        id: 'user-id',
        email: 'ana@example.com',
        firstName: 'Ana',
        lastName: 'Test',
        status: 'ACTIVE',
        languagePreference: null,
        themePreference: 'light',
        emailVerifiedAt: new Date(),
      },
    });
    mockAuthService.logout.mockResolvedValue(undefined);

    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockAuthService.logout).toHaveBeenCalled();
    expect(res.headers['set-cookie'][0]).toContain('ow_session=;');
  });
});

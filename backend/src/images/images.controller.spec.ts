import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AuthGuard } from '../auth/guards/auth.guard';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { HttpExceptionFilter } from '../shared/http/http-exception.filter';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';
import { S3StorageAdapter } from '../shared/storage/s3-storage.adapter';
import { ImagesController } from './images.controller';

describe('ImagesController (e2e)', () => {
  let app: INestApplication;

  const mockPrisma = {
    session: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
    },
    image: {
      findUnique: jest.fn(),
    },
  };

  const mockTokenService = { hashToken: jest.fn((t: string) => 'hash-' + t) };
  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'nodeEnv') return 'test';
      if (key === 'frontendUrl') return 'http://localhost:3001';
      return undefined;
    }),
  };
  const mockStorage = {
    getPresignedGetUrl: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };

  const validSession = {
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
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [ImagesController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: TokenService, useValue: mockTokenService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: S3StorageAdapter, useValue: mockStorage },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/images/:id requires auth', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/images/11111111-1111-1111-1111-111111111111')
      .expect(401);
  });

  it('GET /api/v1/images/:id rejects invalid uuid', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .get('/api/v1/images/not-a-uuid')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('GET /api/v1/images/:id returns 404 for missing image', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockPrisma.image.findUnique.mockResolvedValue(null);
    await request(app.getHttpServer())
      .get('/api/v1/images/11111111-1111-1111-1111-111111111111')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(404);
  });

  it('GET /api/v1/images/:id returns 404 for image owned by another user', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockPrisma.image.findUnique.mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      userId: 'other-user',
      key: 'users/other/x.jpg',
    });
    await request(app.getHttpServer())
      .get('/api/v1/images/11111111-1111-1111-1111-111111111111')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(404);
  });

  it('GET /api/v1/images/:id redirects to presigned url when owned', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockPrisma.image.findUnique.mockResolvedValue({
      id: '11111111-1111-1111-1111-111111111111',
      userId: 'user-id',
      key: 'users/user-id/x.jpg',
    });
    mockStorage.getPresignedGetUrl.mockResolvedValue('https://s3.example.com/signed');

    const res = await request(app.getHttpServer())
      .get('/api/v1/images/11111111-1111-1111-1111-111111111111')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(302);

    expect(res.headers.location).toBe('https://s3.example.com/signed');
  });
});

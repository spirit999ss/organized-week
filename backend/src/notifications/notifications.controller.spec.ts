import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AuthGuard } from '../auth/guards/auth.guard';
import { HttpExceptionFilter } from '../shared/http/http-exception.filter';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';

describe('NotificationsController (e2e)', () => {
  let app: INestApplication;
  const mockSvc = {
    list: jest.fn(),
    unreadCount: jest.fn(),
    markRead: jest.fn(),
    markAllRead: jest.fn(),
    remove: jest.fn(),
  };
  const mockPrisma = {
    session: { findUnique: jest.fn(), update: jest.fn().mockResolvedValue({}) },
  };
  const validSession = {
    id: 's',
    revokedAt: null,
    expiresAt: new Date(Date.now() + 60_000),
    lastActivityAt: new Date(),
    user: {
      id: 'user-id',
      email: 'a@b.com',
      firstName: 'A',
      lastName: 'B',
      status: 'ACTIVE',
      languagePreference: null,
      themePreference: 'light',
      emailVerifiedAt: new Date(),
    },
  };
  const uuid1 = '11111111-1111-1111-1111-111111111111';

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);
    const m = await Test.createTestingModule({
      controllers: [NotificationsController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: NotificationsService, useValue: mockSvc },
        { provide: PrismaService, useValue: mockPrisma },
        { provide: TokenService, useValue: { hashToken: jest.fn((t: string) => 'h-' + t) } },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((k: string) =>
              k === 'nodeEnv' ? 'test' : k === 'frontendUrl' ? 'http://localhost:3001' : undefined,
            ),
          },
        },
      ],
    }).compile();
    app = m.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /notifications requires auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/notifications').expect(401);
  });

  it('GET /notifications returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.list.mockResolvedValue({
      data: [],
      next_cursor: null,
      has_more: false,
      total: 0,
      unread_count: 0,
    });
    const res = await request(app.getHttpServer())
      .get('/api/v1/notifications')
      .set('Cookie', ['ow_session=x'])
      .expect(200);
    expect(res.body.unread_count).toBe(0);
  });

  it('POST /notifications/:id/read marks notification as read', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.markRead.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .post('/api/v1/notifications/' + uuid1 + '/read')
      .set('Cookie', ['ow_session=x'])
      .expect(200);
  });

  it('DELETE /notifications/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.remove.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .delete('/api/v1/notifications/' + uuid1)
      .set('Cookie', ['ow_session=x'])
      .expect(204);
  });
});

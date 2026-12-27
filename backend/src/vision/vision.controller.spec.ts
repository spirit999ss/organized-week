import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AuthGuard } from '../auth/guards/auth.guard';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { HttpExceptionFilter } from '../shared/http/http-exception.filter';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';
import { VisionController } from './vision.controller';
import { VisionService } from './vision.service';

describe('VisionController (e2e)', () => {
  let app: INestApplication;

  const mockVisionService = {
    create: jest.fn(),
    list: jest.fn(),
    listCompleted: jest.fn(),
    statistics: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    replaceImage: jest.fn(),
    remove: jest.fn(),
  };

  const mockPrisma = {
    session: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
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

  const uuid1 = '550e8400-e29b-41d4-a716-446655440000';
  const uuid2 = '22222222-2222-2222-2222-222222222222';

  const vgFixture = {
    id: uuid1,
    title: 'Launch',
    description: null,
    targetDate: null,
    imageId: uuid2,
    imageUrl: '/api/v1/images/' + uuid2,
    linkedGoalId: 'goal-id',
    progress: 40,
    status: 'IN_PROGRESS',
    completedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [VisionController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: VisionService, useValue: mockVisionService },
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

  it('POST /api/v1/vision requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/vision')
      .field('title', 'Launch')
      .field('linkedGoalId', uuid1)
      .attach('file', Buffer.from('fake'), 'photo.jpg')
      .expect(401);
  });

  it('POST /api/v1/vision rejects missing file', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    await request(app.getHttpServer())
      .post('/api/v1/vision')
      .set('Cookie', ['ow_session=raw-token'])
      .field('title', 'Launch')
      .field('linkedGoalId', uuid1)
      .expect(400);
  });

  it('POST /api/v1/vision returns 201', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.create.mockResolvedValue(vgFixture);

    const res = await request(app.getHttpServer())
      .post('/api/v1/vision')
      .set('Cookie', ['ow_session=raw-token'])
      .field('title', 'Launch')
      .field('linkedGoalId', uuid1)
      .attach('file', Buffer.from('fake-image'), 'photo.jpg');
    if (res.status !== 201) {
      console.error('POST_201_BODY:', JSON.stringify(res.body));
    }
    expect(res.status).toBe(201);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('GET /api/v1/vision returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.list.mockResolvedValue({
      data: [vgFixture],
      next_cursor: null,
      has_more: false,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/vision')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
  });

  it('GET /api/v1/vision/completed returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.listCompleted.mockResolvedValue({
      data: [vgFixture],
      next_cursor: null,
      has_more: false,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/vision/completed')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
  });

  it('GET /api/v1/vision/statistics returns stats', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.statistics.mockResolvedValue({
      total: 2,
      completed: 1,
      in_progress: 1,
      not_started: 0,
      overall_percentage: 75,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/vision/statistics')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.total).toBe(2);
  });

  it('GET /api/v1/vision/:id returns visual goal', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.getById.mockResolvedValue(vgFixture);

    const res = await request(app.getHttpServer())
      .get('/api/v1/vision/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('GET /api/v1/vision/:id rejects invalid uuid', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .get('/api/v1/vision/not-a-uuid')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('PATCH /api/v1/vision/:id updates', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.update.mockResolvedValue({
      ...vgFixture,
      title: 'New title',
    });

    const res = await request(app.getHttpServer())
      .patch('/api/v1/vision/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .send({ title: 'New title' })
      .expect(200);

    expect(res.body.data.title).toBe('New title');
  });

  it('PUT /api/v1/vision/:id/image replaces image', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.replaceImage.mockResolvedValue(vgFixture);

    const res = await request(app.getHttpServer())
      .put('/api/v1/vision/' + uuid1 + '/image')
      .set('Cookie', ['ow_session=raw-token'])
      .attach('file', Buffer.from('new-image'), 'new.jpg')
      .expect(200);

    expect(mockVisionService.replaceImage).toHaveBeenCalled();
    expect(res.body.data.id).toBe(uuid1);
  });

  it('PUT /api/v1/vision/:id/image rejects missing file', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .put('/api/v1/vision/' + uuid1 + '/image')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('DELETE /api/v1/vision/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockVisionService.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/api/v1/vision/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockVisionService.remove).toHaveBeenCalled();
  });
});

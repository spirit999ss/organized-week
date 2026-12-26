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
import { GoalsController } from './goals.controller';
import { GoalsService } from './goals.service';

describe('GoalsController (e2e)', () => {
  let app: INestApplication;

  const mockGoalsService = {
    create: jest.fn(),
    list: jest.fn(),
    listCompleted: jest.fn(),
    getById: jest.fn(),
    remove: jest.fn(),
    statistics: jest.fn(),
    setSubtaskCompletion: jest.fn(),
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

  const uuid1 = '11111111-1111-1111-1111-111111111111';
  const uuid2 = '22222222-2222-2222-2222-222222222222';

  const goalFixture = {
    id: uuid1,
    name: 'Launch',
    description: null,
    startDate: '2026-12-01T00:00:00.000Z',
    deadline: '2027-01-15T00:00:00.000Z',
    priority: 'HIGH',
    status: 'NOT_STARTED',
    progress: 0,
    completedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    subtasks: [],
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [GoalsController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: GoalsService, useValue: mockGoalsService },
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

  it('POST /api/v1/goals requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/goals')
      .send({ name: 'X', startDate: '2026-12-01', deadline: '2027-01-01', priority: 'LOW' })
      .expect(401);
  });

  it('POST /api/v1/goals returns 201', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.create.mockResolvedValue(goalFixture);

    const res = await request(app.getHttpServer())
      .post('/api/v1/goals')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ name: 'Launch', startDate: '2026-12-01', deadline: '2027-01-15', priority: 'HIGH' })
      .expect(201);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('GET /api/v1/goals returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.list.mockResolvedValue({
      data: [goalFixture],
      next_cursor: null,
      has_more: false,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/goals')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
    expect(res.body.has_more).toBe(false);
  });

  it('GET /api/v1/goals/statistics returns stats', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.statistics.mockResolvedValue({
      total: 2,
      completed: 1,
      in_progress: 1,
      not_started: 0,
      overall_percentage: 75,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/goals/statistics')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.total).toBe(2);
    expect(res.body.data.overall_percentage).toBe(75);
  });

  it('GET /api/v1/goals/completed returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.listCompleted.mockResolvedValue({
      data: [goalFixture],
      next_cursor: null,
      has_more: false,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/goals/completed')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
  });

  it('GET /api/v1/goals/:id returns goal', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.getById.mockResolvedValue(goalFixture);

    const res = await request(app.getHttpServer())
      .get('/api/v1/goals/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('GET /api/v1/goals/:id rejects invalid uuid', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .get('/api/v1/goals/not-a-uuid')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('POST /api/v1/goals/:goalId/subtasks/:subtaskId/complete returns 200', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.setSubtaskCompletion.mockResolvedValue({
      ...goalFixture,
      progress: 100,
      status: 'COMPLETED',
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/goals/' + uuid1 + '/subtasks/' + uuid2 + '/complete')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.progress).toBe(100);
    expect(mockGoalsService.setSubtaskCompletion).toHaveBeenCalledWith(
      'user-id',
      uuid1,
      uuid2,
      true,
      expect.any(Object),
    );
  });

  it('POST /api/v1/goals/:goalId/subtasks/:subtaskId/uncomplete returns 200', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.setSubtaskCompletion.mockResolvedValue(goalFixture);

    await request(app.getHttpServer())
      .post('/api/v1/goals/' + uuid1 + '/subtasks/' + uuid2 + '/uncomplete')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(mockGoalsService.setSubtaskCompletion).toHaveBeenCalledWith(
      'user-id',
      uuid1,
      uuid2,
      false,
      expect.any(Object),
    );
  });

  it('DELETE /api/v1/goals/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockGoalsService.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/api/v1/goals/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockGoalsService.remove).toHaveBeenCalled();
  });
});

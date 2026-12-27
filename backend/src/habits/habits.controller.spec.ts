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
import { HabitsController } from './habits.controller';
import { HabitsService } from './habits.service';

describe('HabitsController (e2e)', () => {
  let app: INestApplication;

  const mockHabitsService = {
    create: jest.fn(),
    list: jest.fn(),
    statistics: jest.fn(),
    getById: jest.fn(),
    update: jest.fn(),
    archive: jest.fn(),
    remove: jest.fn(),
    upsertRecord: jest.fn(),
    deleteRecord: jest.fn(),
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

  const habitFixture = {
    id: uuid1,
    name: 'Exercise',
    description: null,
    targetQuantity: null,
    unit: null,
    targetDurationDays: null,
    startDate: '2026-12-01',
    scheduledWeekdays: [1, 3, 5],
    mandatory: false,
    archivedAt: null,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    progress: 0,
    status: 'ACTIVE',
    scheduledDaysInWindow: 0,
    completedScheduledDays: 0,
    partiallyCompletedScheduledDays: 0,
    missedScheduledDays: 0,
    windowStart: '2026-12-01',
    windowEnd: '2026-12-27',
    windowTargetEnd: null,
    windowElapsed: false,
    subtasks: [],
    records: [],
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [HabitsController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: HabitsService, useValue: mockHabitsService },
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

  it('POST /api/v1/habits requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/habits')
      .send({
        name: 'Exercise',
        startDate: '2026-12-01',
        scheduledWeekdays: [1, 3, 5],
      })
      .expect(401);
  });

  it('POST /api/v1/habits creates a habit', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.create.mockResolvedValue(habitFixture);

    const res = await request(app.getHttpServer())
      .post('/api/v1/habits')
      .set('Cookie', ['ow_session=raw-token'])
      .send({
        name: 'Exercise',
        startDate: '2026-12-01',
        scheduledWeekdays: [1, 3, 5],
      })
      .expect(201);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('POST /api/v1/habits rejects empty scheduledWeekdays', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .post('/api/v1/habits')
      .set('Cookie', ['ow_session=raw-token'])
      .send({
        name: 'Exercise',
        startDate: '2026-12-01',
        scheduledWeekdays: [],
      })
      .expect(400);
  });

  it('GET /api/v1/habits returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.list.mockResolvedValue({
      data: [habitFixture],
      next_cursor: null,
      has_more: false,
      total: 1,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/habits')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data).toHaveLength(1);
    expect(res.body.has_more).toBe(false);
  });

  it('GET /api/v1/habits/statistics returns stats', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.statistics.mockResolvedValue({
      total: 2,
      active: 1,
      completed: 1,
      archived: 0,
      overall_percentage: 60,
    });

    const res = await request(app.getHttpServer())
      .get('/api/v1/habits/statistics')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.total).toBe(2);
    expect(res.body.data.overall_percentage).toBe(60);
  });

  it('GET /api/v1/habits/:id returns habit', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.getById.mockResolvedValue(habitFixture);

    const res = await request(app.getHttpServer())
      .get('/api/v1/habits/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe(uuid1);
  });

  it('GET /api/v1/habits/:id rejects invalid uuid', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .get('/api/v1/habits/not-a-uuid')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('PATCH /api/v1/habits/:id updates', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.update.mockResolvedValue({ ...habitFixture, name: 'Exercise v2' });

    const res = await request(app.getHttpServer())
      .patch('/api/v1/habits/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .send({ name: 'Exercise v2' })
      .expect(200);

    expect(res.body.data.name).toBe('Exercise v2');
  });

  it('POST /api/v1/habits/:id/archive returns 200', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.archive.mockResolvedValue({
      ...habitFixture,
      archivedAt: '2026-12-20T00:00:00.000Z',
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/habits/' + uuid1 + '/archive')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.archivedAt).not.toBeNull();
  });

  it('DELETE /api/v1/habits/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.remove.mockResolvedValue(undefined);

    await request(app.getHttpServer())
      .delete('/api/v1/habits/' + uuid1)
      .set('Cookie', ['ow_session=raw-token'])
      .expect(204);

    expect(mockHabitsService.remove).toHaveBeenCalled();
  });

  it('POST /api/v1/habits/:id/records upserts a record', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.upsertRecord.mockResolvedValue(habitFixture);

    const res = await request(app.getHttpServer())
      .post('/api/v1/habits/' + uuid1 + '/records')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ date: '2026-12-20', status: 'COMPLETED' })
      .expect(200);

    expect(mockHabitsService.upsertRecord).toHaveBeenCalled();
    expect(res.body.data.id).toBe(uuid1);
  });

  it('POST /api/v1/habits/:id/records rejects invalid status', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .post('/api/v1/habits/' + uuid1 + '/records')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ date: '2026-12-20', status: 'NOT_STARTED' })
      .expect(400);
  });

  it('DELETE /api/v1/habits/:id/records/:date deletes record', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockHabitsService.deleteRecord.mockResolvedValue(habitFixture);

    const res = await request(app.getHttpServer())
      .delete('/api/v1/habits/' + uuid1 + '/records/2026-12-20')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(mockHabitsService.deleteRecord).toHaveBeenCalled();
    expect(res.body.data.id).toBe(uuid1);
  });
});

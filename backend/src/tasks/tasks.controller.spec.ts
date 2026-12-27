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
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

describe('TasksController (e2e)', () => {
  let app: INestApplication;
  const mockSvc = {
    create: jest.fn(),
    list: jest.fn(),
    weekly: jest.fn(),
    getById: jest.fn(),
    toggleSubtask: jest.fn(),
    completeManual: jest.fn(),
    uncompleteManual: jest.fn(),
    reprogram: jest.fn(),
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
  const uuid2 = '22222222-2222-2222-2222-222222222222';
  const taskFix = {
    id: uuid1,
    title: 'Do X',
    description: null,
    startDate: '2026-12-27',
    dueDate: '2026-12-30',
    scheduledDate: '2026-12-27',
    priority: 'MEDIUM',
    completed: false,
    completedAt: null,
    createdAt: '2026-12-27T00:00:00.000Z',
    updatedAt: '2026-12-27T00:00:00.000Z',
    subtasks: [],
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);
    const m = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: TasksService, useValue: mockSvc },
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

  it('POST /tasks requires auth', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .send({
        title: 'X',
        startDate: '2026-12-27',
        dueDate: '2026-12-30',
        scheduledDate: '2026-12-27',
        priority: 'LOW',
      })
      .expect(401);
  });
  it('POST /tasks creates', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.create.mockResolvedValue(taskFix);
    const r = await request(app.getHttpServer())
      .post('/api/v1/tasks')
      .set('Cookie', ['ow_session=x'])
      .send({
        title: 'Do X',
        startDate: '2026-12-27',
        dueDate: '2026-12-30',
        scheduledDate: '2026-12-27',
        priority: 'MEDIUM',
      })
      .expect(201);
    expect(r.body.data.id).toBe(uuid1);
  });
  it('GET /tasks returns list', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.list.mockResolvedValue({
      data: [taskFix],
      next_cursor: null,
      has_more: false,
      total: 1,
    });
    const r = await request(app.getHttpServer())
      .get('/api/v1/tasks')
      .set('Cookie', ['ow_session=x'])
      .expect(200);
    expect(r.body.data).toHaveLength(1);
  });
  it('GET /tasks/weekly requires startDate', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    await request(app.getHttpServer())
      .get('/api/v1/tasks/weekly')
      .set('Cookie', ['ow_session=x'])
      .expect(400);
  });
  it('GET /tasks/weekly returns grouped tasks', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.weekly.mockResolvedValue({ data: { '2026-12-27': [taskFix] } });
    const r = await request(app.getHttpServer())
      .get('/api/v1/tasks/weekly?startDate=2026-12-27')
      .set('Cookie', ['ow_session=x'])
      .expect(200);
    expect(r.body.data['2026-12-27']).toHaveLength(1);
  });
  it('POST /tasks/:id/subtasks/:sid/complete returns 200', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.toggleSubtask.mockResolvedValue(taskFix);
    await request(app.getHttpServer())
      .post('/api/v1/tasks/' + uuid1 + '/subtasks/' + uuid2 + '/complete')
      .set('Cookie', ['ow_session=x'])
      .expect(200);
  });
  it('POST /tasks/:id/reprogram works', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.reprogram.mockResolvedValue({ ...taskFix, scheduledDate: '2027-01-05' });
    const r = await request(app.getHttpServer())
      .post('/api/v1/tasks/' + uuid1 + '/reprogram')
      .set('Cookie', ['ow_session=x'])
      .send({ scheduledDate: '2027-01-05' })
      .expect(200);
    expect(r.body.data.scheduledDate).toBe('2027-01-05');
  });
  it('DELETE /tasks/:id returns 204', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSvc.remove.mockResolvedValue(undefined);
    await request(app.getHttpServer())
      .delete('/api/v1/tasks/' + uuid1)
      .set('Cookie', ['ow_session=x'])
      .expect(204);
  });
});

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { SessionCookieService } from '../shared/http/session-cookie.service';
import { HttpExceptionFilter } from '../shared/http/http-exception.filter';
import { PrismaService } from '../shared/prisma/prisma.service';
import { TokenService } from '../shared/security/token.service';
import { AuthGuard } from '../auth/guards/auth.guard';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';

describe('SettingsController (e2e)', () => {
  let app: INestApplication;

  const mockSettingsService = {
    getSettings: jest.fn(),
    updatePreferences: jest.fn(),
    setPredefinedAvatar: jest.fn(),
    resetData: jest.fn(),
    uploadProfilePicture: jest.fn(),
    deleteProfilePicture: jest.fn(),
  };

  const mockPrisma = {
    session: {
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({}),
    },
  };

  const mockTokenService = {
    hashToken: jest.fn((t: string) => 'hash-' + t),
  };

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

  const settingsFixture = {
    id: 'user-id',
    email: 'ana@example.com',
    firstName: 'Ana',
    lastName: 'Test',
    languagePreference: 'en',
    themePreference: 'light',
    timezone: 'America/Guayaquil',
    notificationsOptional: true,
    pushNotificationsEnabled: true,
    profilePictureImageId: null,
    profilePictureAvatarKey: 'avatar-01',
    profilePictureUrl: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    mockPrisma.session.findUnique.mockResolvedValue(null);

    const moduleRef = await Test.createTestingModule({
      controllers: [SettingsController],
      providers: [
        SessionCookieService,
        AuthGuard,
        { provide: SettingsService, useValue: mockSettingsService },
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

  it('GET /api/v1/settings requires auth', async () => {
    await request(app.getHttpServer()).get('/api/v1/settings').expect(401);
  });

  it('GET /api/v1/settings returns preferences when authenticated', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.getSettings.mockResolvedValue(settingsFixture);

    const res = await request(app.getHttpServer())
      .get('/api/v1/settings')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(res.body.data.id).toBe('user-id');
    expect(res.body.data.themePreference).toBe('light');
  });

  it('PATCH /api/v1/settings/preferences updates', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.updatePreferences.mockResolvedValue({
      ...settingsFixture,
      themePreference: 'dark',
    });

    const res = await request(app.getHttpServer())
      .patch('/api/v1/settings/preferences')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ theme: 'dark' })
      .expect(200);

    expect(res.body.data.themePreference).toBe('dark');
  });

  it('PATCH /api/v1/settings/preferences rejects unknown field', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    await request(app.getHttpServer())
      .patch('/api/v1/settings/preferences')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ foo: 'bar' })
      .expect(400);
  });

  it('PUT /api/v1/settings/profile/avatar sets a predefined avatar', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.setPredefinedAvatar.mockResolvedValue({
      ...settingsFixture,
      profilePictureAvatarKey: 'avatar-02',
    });

    const res = await request(app.getHttpServer())
      .put('/api/v1/settings/profile/avatar')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ avatarKey: 'avatar-02' })
      .expect(200);

    expect(res.body.data.profilePictureAvatarKey).toBe('avatar-02');
  });

  it('PUT /api/v1/settings/profile/avatar rejects unknown avatar key', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    await request(app.getHttpServer())
      .put('/api/v1/settings/profile/avatar')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ avatarKey: 'avatar-99' })
      .expect(400);
  });

  it('POST /api/v1/settings/reset returns cleared counts', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.resetData.mockResolvedValue({
      reset: true,
      cleared: { notifications: 3, goals: 0 },
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/settings/reset')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ modules: ['notifications', 'goals'], confirmation: 'RESET' })
      .expect(200);

    expect(res.body.data.reset).toBe(true);
    expect(res.body.data.cleared.notifications).toBe(3);
  });

  it('POST /api/v1/settings/reset rejects empty modules array', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    await request(app.getHttpServer())
      .post('/api/v1/settings/reset')
      .set('Cookie', ['ow_session=raw-token'])
      .send({ modules: [], confirmation: 'RESET' })
      .expect(400);
  });

  it('POST /api/v1/settings/profile/picture uploads a file', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.uploadProfilePicture.mockResolvedValue({
      ...settingsFixture,
      profilePictureImageId: 'img-1',
      profilePictureAvatarKey: null,
      profilePictureUrl: '/api/v1/images/img-1',
    });

    const res = await request(app.getHttpServer())
      .post('/api/v1/settings/profile/picture')
      .set('Cookie', ['ow_session=raw-token'])
      .attach('file', Buffer.from('fake-image'), 'test.jpg')
      .expect(200);

    expect(mockSettingsService.uploadProfilePicture).toHaveBeenCalled();
    expect(res.body.data.profilePictureUrl).toBe('/api/v1/images/img-1');
  });

  it('POST /api/v1/settings/profile/picture rejects missing file', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);

    await request(app.getHttpServer())
      .post('/api/v1/settings/profile/picture')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(400);
  });

  it('DELETE /api/v1/settings/profile/picture removes image', async () => {
    mockPrisma.session.findUnique.mockResolvedValue(validSession);
    mockSettingsService.deleteProfilePicture.mockResolvedValue({
      ...settingsFixture,
      profilePictureImageId: null,
      profilePictureAvatarKey: 'avatar-01',
      profilePictureUrl: null,
    });

    const res = await request(app.getHttpServer())
      .delete('/api/v1/settings/profile/picture')
      .set('Cookie', ['ow_session=raw-token'])
      .expect(200);

    expect(mockSettingsService.deleteProfilePicture).toHaveBeenCalled();
    expect(res.body.data.profilePictureUrl).toBeNull();
  });
});

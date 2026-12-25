import { BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TurnstileService } from './turnstile.service';

describe('TurnstileService', () => {
  const makeService = (secret: string | undefined) =>
    new TurnstileService({
      get: (key: string) => (key === 'TURNSTILE_SECRET_KEY' ? secret : undefined),
    } as unknown as ConfigService);

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('bypasses when secret is not configured', async () => {
    const service = makeService(undefined);
    await expect(service.verifyOrThrow(undefined, '127.0.0.1')).resolves.toBeUndefined();
  });

  it('throws CAPTCHA_REQUIRED when secret is set and token missing', async () => {
    const service = makeService('secret');
    await expect(service.verifyOrThrow(undefined, '127.0.0.1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });

  it('passes when Cloudflare returns success', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      json: async () => ({ success: true }),
    } as Response);
    const service = makeService('secret');
    await expect(service.verifyOrThrow('tok', '127.0.0.1')).resolves.toBeUndefined();
  });

  it('throws CAPTCHA_INVALID when Cloudflare returns failure', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({
      json: async () => ({ success: false }),
    } as Response);
    const service = makeService('secret');
    await expect(service.verifyOrThrow('tok', '127.0.0.1')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});

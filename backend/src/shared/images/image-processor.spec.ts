import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';
import { ImageProcessor } from './image-processor';

describe('ImageProcessor', () => {
  const processor = new ImageProcessor();

  const createPng = async (width: number, height: number): Promise<Buffer> =>
    sharp({
      create: {
        width,
        height,
        channels: 3,
        background: '#ff0000',
      },
    })
      .png()
      .toBuffer();

  it('rejects unsupported mime type', async () => {
    await expect(
      processor.processProfilePicture(Buffer.from('x'), 'image/gif'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects invalid image buffer', async () => {
    await expect(
      processor.processProfilePicture(Buffer.from('not-image'), 'image/png'),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('resizes images larger than 1024px', async () => {
    const png = await createPng(2000, 1500);
    const result = await processor.processProfilePicture(png, 'image/png');
    expect(result.width).toBeLessThanOrEqual(1024);
    expect(result.height).toBeLessThanOrEqual(1024);
    expect(result.mimeType).toBe('image/png');
  });

  it('preserves dimensions for small images', async () => {
    const png = await createPng(100, 100);
    const result = await processor.processProfilePicture(png, 'image/png');
    expect(result.width).toBe(100);
    expect(result.height).toBe(100);
  });
});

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

  describe('processVisionImage', () => {
    it('rejects unsupported mime', async () => {
      await expect(
        processor.processVisionImage(Buffer.from('x'), 'image/bmp'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('sanitizes SVG (strips script)', async () => {
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect width="10" height="10" /></svg>';
      const result = await processor.processVisionImage(Buffer.from(svg), 'image/svg+xml');
      expect(result.mimeType).toBe('image/svg+xml');
      const out = result.buffer.toString('utf8');
      expect(out).not.toContain('<script>');
    });

    it('converts GIF to WebP', async () => {
      const gif = await sharp({
        create: { width: 100, height: 100, channels: 3, background: '#00ff00' },
      })
        .gif()
        .toBuffer();
      const result = await processor.processVisionImage(gif, 'image/gif');
      expect(result.mimeType).toBe('image/webp');
    });

    it('resizes vision images larger than 2048px', async () => {
      const png = await createPng(3000, 2000);
      const result = await processor.processVisionImage(png, 'image/png');
      expect(result.width).toBeLessThanOrEqual(2048);
      expect(result.height).toBeLessThanOrEqual(2048);
      expect(result.mimeType).toBe('image/png');
    });

    it('preserves dimensions for small vision images', async () => {
      const png = await createPng(100, 100);
      const result = await processor.processVisionImage(png, 'image/png');
      expect(result.width).toBe(100);
      expect(result.height).toBe(100);
    });
  });
});

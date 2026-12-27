import { BadRequestException, Injectable } from '@nestjs/common';
import sharp from 'sharp';

const RASTER_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
type RasterMime = (typeof RASTER_MIMES)[number];

export type ProcessedImageMime = RasterMime | 'image/svg+xml';

const ALLOWED_MIMES = RASTER_MIMES;
type AllowedMime = RasterMime;

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 85;
const WEBP_QUALITY = 85;

const VISION_MAX_DIMENSION = 2048;
const VISION_WEBP_QUALITY = 85;

export interface ProcessedImage {
  buffer: Buffer;
  mimeType: ProcessedImageMime;
  width: number;
  height: number;
  sizeBytes: number;
}

const VISION_INPUT_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
] as const;

function sanitizeSvg(raw: string): string {
  const withoutComments = raw.replace(/<!--[\s\S]*?-->/g, '');
  const withoutDangerousTags = withoutComments.replace(
    /<\/?(script|foreignObject|iframe|object|embed|link|meta|base)\b[^>]*>/gi,
    '',
  );
  const withoutEventHandlers = withoutDangerousTags.replace(
    /\s+on[a-zA-Z0-9_-]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,
    '',
  );
  const withoutDangerousUris = withoutEventHandlers.replace(
    /\s+(href|xlink:href)\s*=\s*["']?\s*(javascript:|data:text\/html|vbscript:)[^"'>\s]*/gi,
    '',
  );
  return withoutDangerousUris.trim();
}

@Injectable()
export class ImageProcessor {
  async processProfilePicture(input: Buffer, mimeType: string): Promise<ProcessedImage> {
    if (!ALLOWED_MIMES.includes(mimeType as AllowedMime)) {
      throw new BadRequestException({
        code: 'UNSUPPORTED_IMAGE_FORMAT',
        message: 'Only JPG, PNG, and WebP images are supported',
      });
    }

    const finalMime = mimeType as AllowedMime;

    try {
      const img = sharp(input);
      const metadata = await img.metadata();

      if (!metadata.width || !metadata.height) {
        throw new Error('Could not read image dimensions');
      }

      let pipeline = img;
      if (metadata.width > MAX_DIMENSION || metadata.height > MAX_DIMENSION) {
        pipeline = pipeline.resize(MAX_DIMENSION, MAX_DIMENSION, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }

      let outputBuffer: Buffer;
      if (finalMime === 'image/jpeg') {
        outputBuffer = await pipeline.jpeg({ quality: JPEG_QUALITY }).toBuffer();
      } else if (finalMime === 'image/webp') {
        outputBuffer = await pipeline.webp({ quality: WEBP_QUALITY }).toBuffer();
      } else {
        outputBuffer = await pipeline.png().toBuffer();
      }

      const finalMetadata = await sharp(outputBuffer).metadata();

      return {
        buffer: outputBuffer,
        mimeType: finalMime,
        width: finalMetadata.width ?? 0,
        height: finalMetadata.height ?? 0,
        sizeBytes: outputBuffer.length,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException({
        code: 'INVALID_IMAGE',
        message: 'Could not process the image file',
      });
    }
  }

  async processVisionImage(input: Buffer, mimeType: string): Promise<ProcessedImage> {
    if (!(VISION_INPUT_MIMES as readonly string[]).includes(mimeType)) {
      throw new BadRequestException({
        code: 'UNSUPPORTED_IMAGE_FORMAT',
        message: 'Only JPG, PNG, WebP, GIF, and SVG images are supported',
      });
    }

    if (mimeType === 'image/svg+xml') {
      const raw = input.toString('utf8');
      if (!/<svg\b/i.test(raw)) {
        throw new BadRequestException({
          code: 'INVALID_IMAGE',
          message: 'Invalid SVG content',
        });
      }
      const sanitized = sanitizeSvg(raw);
      const buf = Buffer.from(sanitized, 'utf8');
      return {
        buffer: buf,
        mimeType: 'image/svg+xml',
        width: 0,
        height: 0,
        sizeBytes: buf.length,
      };
    }

    if (mimeType === 'image/gif') {
      try {
        const animated = sharp(input, { animated: true });
        const metadata = await animated.metadata();
        let pipeline = animated;
        if (
          (metadata.width ?? 0) > VISION_MAX_DIMENSION ||
          (metadata.height ?? 0) > VISION_MAX_DIMENSION
        ) {
          pipeline = pipeline.resize(VISION_MAX_DIMENSION, VISION_MAX_DIMENSION, {
            fit: 'inside',
            withoutEnlargement: true,
          });
        }
        const out = await pipeline.webp({ quality: VISION_WEBP_QUALITY }).toBuffer();
        const fm = await sharp(out, { animated: true }).metadata();
        return {
          buffer: out,
          mimeType: 'image/webp',
          width: fm.width ?? 0,
          height: fm.height ?? 0,
          sizeBytes: out.length,
        };
      } catch {
        throw new BadRequestException({
          code: 'INVALID_IMAGE',
          message: 'Could not process the GIF file',
        });
      }
    }

    const finalMime = mimeType as AllowedMime;
    try {
      const img = sharp(input);
      const metadata = await img.metadata();
      if (!metadata.width || !metadata.height) {
        throw new Error('Could not read image dimensions');
      }
      let pipeline = img;
      if (metadata.width > VISION_MAX_DIMENSION || metadata.height > VISION_MAX_DIMENSION) {
        pipeline = pipeline.resize(VISION_MAX_DIMENSION, VISION_MAX_DIMENSION, {
          fit: 'inside',
          withoutEnlargement: true,
        });
      }
      let outputBuffer: Buffer;
      if (finalMime === 'image/jpeg') {
        outputBuffer = await pipeline.jpeg({ quality: JPEG_QUALITY }).toBuffer();
      } else if (finalMime === 'image/webp') {
        outputBuffer = await pipeline.webp({ quality: WEBP_QUALITY }).toBuffer();
      } else {
        outputBuffer = await pipeline.png().toBuffer();
      }
      const fm = await sharp(outputBuffer).metadata();
      return {
        buffer: outputBuffer,
        mimeType: finalMime,
        width: fm.width ?? 0,
        height: fm.height ?? 0,
        sizeBytes: outputBuffer.length,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException({
        code: 'INVALID_IMAGE',
        message: 'Could not process the image file',
      });
    }
  }
}

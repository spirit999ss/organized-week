import { BadRequestException, Injectable } from '@nestjs/common';
import sharp from 'sharp';

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
type AllowedMime = (typeof ALLOWED_MIMES)[number];

const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 85;
const WEBP_QUALITY = 85;

export interface ProcessedImage {
  buffer: Buffer;
  mimeType: AllowedMime;
  width: number;
  height: number;
  sizeBytes: number;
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
}

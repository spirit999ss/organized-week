import { Injectable, Logger } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomBytes } from 'node:crypto';
import type { ImageStorage, StoredObject } from './image-storage.interface';

const SIGNED_URL_TTL_SECONDS = 300;

@Injectable()
export class S3StorageAdapter implements ImageStorage {
  private readonly logger = new Logger(S3StorageAdapter.name);
  private readonly client: S3Client | null;
  private readonly bucket: string | null;

  constructor() {
    const region = process.env.AWS_REGION;
    const bucket = process.env.S3_BUCKET;
    this.bucket = bucket ?? null;
    this.client = region ? new S3Client({ region }) : null;
  }

  private ensureConfigured(): { client: S3Client; bucket: string } {
    if (!this.client || !this.bucket) {
      throw new Error('S3 storage is not configured (AWS_REGION and S3_BUCKET are required)');
    }
    return { client: this.client, bucket: this.bucket };
  }

  async save(buffer: Buffer, mimeType: string, ownerUserId: string): Promise<StoredObject> {
    const { client, bucket } = this.ensureConfigured();
    const ext = this.extFromMime(mimeType);
    const key = `users/${ownerUserId}/${randomBytes(16).toString('hex')}.${ext}`;

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: buffer,
        ContentType: mimeType,
      }),
    );

    return { key, sizeBytes: buffer.length };
  }

  async delete(key: string): Promise<void> {
    const { client, bucket } = this.ensureConfigured();
    try {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    } catch (error) {
      this.logger.error(
        `Failed to delete S3 object ${key}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async getPresignedGetUrl(key: string, ttlSeconds: number): Promise<string> {
    const { client, bucket } = this.ensureConfigured();
    const command = new GetObjectCommand({ Bucket: bucket, Key: key });
    return getSignedUrl(client, command, {
      expiresIn: ttlSeconds || SIGNED_URL_TTL_SECONDS,
    });
  }

  private extFromMime(mime: string): string {
    if (mime === 'image/jpeg') return 'jpg';
    if (mime === 'image/png') return 'png';
    if (mime === 'image/webp') return 'webp';
    return 'bin';
  }
}

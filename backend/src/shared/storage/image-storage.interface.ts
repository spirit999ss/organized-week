export interface StoredObject {
  key: string;
  sizeBytes: number;
}

export interface ImageStorage {
  save(buffer: Buffer, mimeType: string, ownerUserId: string): Promise<StoredObject>;

  delete(key: string): Promise<void>;

  getPresignedGetUrl(key: string, ttlSeconds: number): Promise<string>;
}

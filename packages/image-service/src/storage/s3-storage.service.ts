import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

export interface UploadedImageObject {
  key: string;
  url: string;
}

@Injectable()
export class S3StorageService {
  private readonly logger = new Logger(S3StorageService.name);
  private readonly s3Client: S3Client;
  private readonly bucket: string;
  private readonly endpoint?: string;
  private readonly publicBaseUrl?: string;
  private readonly storageMode: string;
  private readonly localDir: string;
  private readonly localPublicPrefix: string;

  constructor(private readonly configService: ConfigService) {
    this.storageMode = this.configService
      .get<string>('S3_STORAGE_MODE', 's3')
      .trim()
      .toLowerCase();
    this.localDir = this.configService.get<string>(
      'LOCAL_MEDIA_DIR',
      path.resolve(process.cwd(), '../../apps/web/public/generated'),
    );
    this.localPublicPrefix = this.configService
      .get<string>('LOCAL_MEDIA_PUBLIC_PREFIX', '/generated')
      .replace(/\/+$/, '');

    const region = this.configService.get<string>('S3_REGION', 'us-east-1');
    this.endpoint = this.configService.get<string>('S3_ENDPOINT');
    this.bucket = this.configService.get<string>('S3_BUCKET', 'senso-media');
    this.publicBaseUrl = this.configService.get<string>('S3_PUBLIC_URL');

    const accessKeyId = this.configService.get<string>(
      'S3_ACCESS_KEY',
      'not-provided',
    );
    const secretAccessKey = this.configService.get<string>(
      'S3_SECRET_KEY',
      'not-provided',
    );

    this.s3Client = new S3Client({
      region,
      endpoint: this.endpoint,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async uploadImage(params: {
    folder: string;
    slug: string;
    buffer: Buffer;
    mimeType: string;
  }): Promise<UploadedImageObject> {
    const ext = this.extensionForMimeType(params.mimeType);
    const safeSlug = this.sanitizeSlug(params.slug);
    const key = `${params.folder}/${safeSlug}-${randomUUID()}.${ext}`;

    if (this.storageMode === 'local') {
      const targetPath = path.join(this.localDir, key);
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.writeFile(targetPath, params.buffer);
      return {
        key,
        url: `${this.localPublicPrefix}/${key}`,
      };
    }

    try {
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: params.buffer,
          ContentType: params.mimeType,
        }),
      );

      return {
        key,
        url: this.buildPublicUrl(key),
      };
    } catch (error) {
      this.logger.error(`Failed to upload generated image "${key}" to S3`, error);
      throw error;
    }
  }

  private buildPublicUrl(key: string): string {
    if (this.publicBaseUrl) {
      return `${this.publicBaseUrl.replace(/\/+$/, '')}/${key}`;
    }
    if (this.endpoint) {
      return `${this.endpoint.replace(/\/+$/, '')}/${this.bucket}/${key}`;
    }
    return key;
  }

  private extensionForMimeType(mimeType: string): string {
    if (mimeType.includes('webp')) return 'webp';
    if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return 'jpg';
    return 'png';
  }

  private sanitizeSlug(value: string): string {
    return (
      value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'image'
    );
  }
}

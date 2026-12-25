var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var S3StorageService_1;
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
let S3StorageService = S3StorageService_1 = class S3StorageService {
    configService;
    logger = new Logger(S3StorageService_1.name);
    s3Client;
    bucket;
    endpoint;
    publicBaseUrl;
    storageMode;
    localDir;
    localPublicPrefix;
    constructor(configService) {
        this.configService = configService;
        this.storageMode = this.configService
            .get('S3_STORAGE_MODE', 's3')
            .trim()
            .toLowerCase();
        this.localDir = this.configService.get('LOCAL_MEDIA_DIR', path.resolve(process.cwd(), '../../apps/web/public/generated'));
        this.localPublicPrefix = this.configService
            .get('LOCAL_MEDIA_PUBLIC_PREFIX', '/generated')
            .replace(/\/+$/, '');
        const region = this.configService.get('S3_REGION', 'us-east-1');
        this.endpoint = this.configService.get('S3_ENDPOINT');
        this.bucket = this.configService.get('S3_BUCKET', 'senso-media');
        this.publicBaseUrl = this.configService.get('S3_PUBLIC_URL');
        const accessKeyId = this.configService.get('S3_ACCESS_KEY', 'not-provided');
        const secretAccessKey = this.configService.get('S3_SECRET_KEY', 'not-provided');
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
    async uploadImage(params) {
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
            await this.s3Client.send(new PutObjectCommand({
                Bucket: this.bucket,
                Key: key,
                Body: params.buffer,
                ContentType: params.mimeType,
            }));
            return {
                key,
                url: this.buildPublicUrl(key),
            };
        }
        catch (error) {
            this.logger.error(`Failed to upload generated image "${key}" to S3`, error);
            throw error;
        }
    }
    buildPublicUrl(key) {
        if (this.publicBaseUrl) {
            return `${this.publicBaseUrl.replace(/\/+$/, '')}/${key}`;
        }
        if (this.endpoint) {
            return `${this.endpoint.replace(/\/+$/, '')}/${this.bucket}/${key}`;
        }
        return key;
    }
    extensionForMimeType(mimeType) {
        if (mimeType.includes('webp'))
            return 'webp';
        if (mimeType.includes('jpeg') || mimeType.includes('jpg'))
            return 'jpg';
        return 'png';
    }
    sanitizeSlug(value) {
        return (value
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 48) || 'image');
    }
};
S3StorageService = S3StorageService_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], S3StorageService);
export { S3StorageService };
//# sourceMappingURL=s3-storage.service.js.map
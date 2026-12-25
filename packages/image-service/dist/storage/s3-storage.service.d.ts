import { ConfigService } from '@nestjs/config';
export interface UploadedImageObject {
    key: string;
    url: string;
}
export declare class S3StorageService {
    private readonly configService;
    private readonly logger;
    private readonly s3Client;
    private readonly bucket;
    private readonly endpoint?;
    private readonly publicBaseUrl?;
    private readonly storageMode;
    private readonly localDir;
    private readonly localPublicPrefix;
    constructor(configService: ConfigService);
    uploadImage(params: {
        folder: string;
        slug: string;
        buffer: Buffer;
        mimeType: string;
    }): Promise<UploadedImageObject>;
    private buildPublicUrl;
    private extensionForMimeType;
    private sanitizeSlug;
}

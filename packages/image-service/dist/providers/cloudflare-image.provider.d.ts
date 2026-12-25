import { ConfigService } from '@nestjs/config';
import type { GeneratedImageBuffer, GenerateImageRequest, ImageGeneratorProvider } from './image-generator.interface.js';
export declare class CloudflareImageProvider implements ImageGeneratorProvider {
    private readonly configService;
    private readonly logger;
    private readonly accountId;
    private readonly apiToken;
    private readonly model;
    readonly providerName: string;
    constructor(configService: ConfigService);
    generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer>;
}

import { ConfigService } from '@nestjs/config';
import type { GeneratedImageBuffer, GenerateImageRequest, ImageGeneratorProvider } from './image-generator.interface.js';
export declare class CloudflareImageProvider implements ImageGeneratorProvider {
    private readonly configService;
    private readonly logger;
    private readonly accountId;
    private readonly apiToken;
    private readonly model;
    private quotaExhaustedUntilMs;
    readonly providerName: string;
    constructor(configService: ConfigService);
    private getNextUtcMidnightMs;
    generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer>;
}

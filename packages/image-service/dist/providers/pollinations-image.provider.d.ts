import { ConfigService } from '@nestjs/config';
import type { GeneratedImageBuffer, GenerateImageRequest, ImageGeneratorProvider } from './image-generator.interface.js';
export declare class PollinationsImageProvider implements ImageGeneratorProvider {
    private readonly configService;
    private readonly logger;
    private readonly model;
    private readonly baseUrl;
    private readonly apiKey;
    readonly providerName: string;
    constructor(configService: ConfigService);
    generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer>;
}

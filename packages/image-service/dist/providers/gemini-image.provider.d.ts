import { ConfigService } from '@nestjs/config';
import type { GeneratedImageBuffer, GenerateImageRequest, ImageGeneratorProvider } from './image-generator.interface.js';
export declare class GeminiImageProvider implements ImageGeneratorProvider {
    private readonly configService;
    private readonly logger;
    private readonly apiKey;
    private readonly model;
    readonly providerName: string;
    constructor(configService: ConfigService);
    generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer>;
    private generateWithImagen;
    private generateWithGeminiContent;
}

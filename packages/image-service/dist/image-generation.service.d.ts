import type { TGeneratedImageResult, TGeneratePackCoverDto, TGenerateStoryCoverDto, TGenerateWordIllustrationDto } from 'contracts';
import { ImagePromptBuilder } from './prompts/image-prompt.builder.js';
import { type ImageGeneratorProvider } from './providers/image-generator.interface.js';
import { S3StorageService } from './storage/s3-storage.service.js';
export declare class ImageGenerationService {
    private readonly imageProvider;
    private readonly promptBuilder;
    private readonly s3Storage;
    private readonly logger;
    constructor(imageProvider: ImageGeneratorProvider, promptBuilder: ImagePromptBuilder, s3Storage: S3StorageService);
    generateStoryCover(dto: TGenerateStoryCoverDto): Promise<TGeneratedImageResult>;
    generateWordIllustration(dto: TGenerateWordIllustrationDto): Promise<TGeneratedImageResult>;
    generatePackCover(dto: TGeneratePackCoverDto): Promise<TGeneratedImageResult>;
}

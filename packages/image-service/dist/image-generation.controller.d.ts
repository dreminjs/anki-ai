import { type TGeneratedImageResult } from 'contracts';
import { ImageGenerationService } from './image-generation.service.js';
export declare class ImageGenerationController {
    private readonly imageGenerationService;
    constructor(imageGenerationService: ImageGenerationService);
    handleGenerateStoryCover(payload: unknown): Promise<TGeneratedImageResult>;
    handleGenerateWordIllustration(payload: unknown): Promise<TGeneratedImageResult>;
    handleGeneratePackCover(payload: unknown): Promise<TGeneratedImageResult>;
}

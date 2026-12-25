var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ImageGenerationService_1;
import { Inject, Injectable, Logger } from '@nestjs/common';
import { ImagePromptBuilder } from './prompts/image-prompt.builder.js';
import { IMAGE_GENERATOR_PROVIDER, } from './providers/image-generator.interface.js';
import { S3StorageService } from './storage/s3-storage.service.js';
let ImageGenerationService = ImageGenerationService_1 = class ImageGenerationService {
    imageProvider;
    promptBuilder;
    s3Storage;
    logger = new Logger(ImageGenerationService_1.name);
    constructor(imageProvider, promptBuilder, s3Storage) {
        this.imageProvider = imageProvider;
        this.promptBuilder = promptBuilder;
        this.s3Storage = s3Storage;
    }
    async generateStoryCover(dto) {
        const prompt = this.promptBuilder.buildStoryCoverPrompt(dto);
        this.logger.log(`Generating story cover for storyId=${dto.storyId}`);
        const generated = await this.imageProvider.generate({
            prompt,
            aspectRatio: dto.aspectRatio ?? '16:9',
        });
        const uploaded = await this.s3Storage.uploadImage({
            folder: `stories/${dto.storyId}`,
            slug: dto.title,
            buffer: generated.buffer,
            mimeType: generated.mimeType,
        });
        return {
            key: uploaded.key,
            url: uploaded.url,
            mimeType: generated.mimeType,
            promptUsed: prompt,
            provider: generated.provider,
        };
    }
    async generateWordIllustration(dto) {
        const prompt = this.promptBuilder.buildWordIllustrationPrompt(dto);
        this.logger.log(`Generating word illustration for "${dto.word}" (${dto.languageCode})`);
        const generated = await this.imageProvider.generate({
            prompt,
            aspectRatio: dto.aspectRatio ?? '1:1',
        });
        const uploaded = await this.s3Storage.uploadImage({
            folder: `words/${dto.languageCode.toLowerCase()}`,
            slug: dto.word,
            buffer: generated.buffer,
            mimeType: generated.mimeType,
        });
        return {
            key: uploaded.key,
            url: uploaded.url,
            mimeType: generated.mimeType,
            promptUsed: prompt,
            provider: generated.provider,
        };
    }
    async generatePackCover(dto) {
        const prompt = this.promptBuilder.buildPackCoverPrompt(dto);
        this.logger.log(`Generating pack cover for packKey=${dto.packKey} (${dto.category})`);
        const generated = await this.imageProvider.generate({
            prompt,
            aspectRatio: dto.aspectRatio ?? '1:1',
        });
        const uploaded = await this.s3Storage.uploadImage({
            folder: `packs/${dto.category.toLowerCase()}`,
            slug: dto.packKey,
            buffer: generated.buffer,
            mimeType: generated.mimeType,
        });
        return {
            key: uploaded.key,
            url: uploaded.url,
            mimeType: generated.mimeType,
            promptUsed: prompt,
            provider: generated.provider,
        };
    }
};
ImageGenerationService = ImageGenerationService_1 = __decorate([
    Injectable(),
    __param(0, Inject(IMAGE_GENERATOR_PROVIDER)),
    __metadata("design:paramtypes", [Object, ImagePromptBuilder,
        S3StorageService])
], ImageGenerationService);
export { ImageGenerationService };
//# sourceMappingURL=image-generation.service.js.map
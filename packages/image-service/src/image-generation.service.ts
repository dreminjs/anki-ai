import { Inject, Injectable, Logger } from '@nestjs/common';
import type {
  TGeneratedImageResult,
  TGeneratePackCoverDto,
  TGenerateStoryCoverDto,
  TGenerateWordIllustrationDto,
} from 'contracts';
import { ImagePromptBuilder } from './prompts/image-prompt.builder.js';
import {
  IMAGE_GENERATOR_PROVIDER,
  type ImageGeneratorProvider,
} from './providers/image-generator.interface.js';
import { S3StorageService } from './storage/s3-storage.service.js';

@Injectable()
export class ImageGenerationService {
  private readonly logger = new Logger(ImageGenerationService.name);

  constructor(
    @Inject(IMAGE_GENERATOR_PROVIDER)
    private readonly imageProvider: ImageGeneratorProvider,
    private readonly promptBuilder: ImagePromptBuilder,
    private readonly s3Storage: S3StorageService,
  ) {}

  async generateStoryCover(
    dto: TGenerateStoryCoverDto,
  ): Promise<TGeneratedImageResult> {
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

  async generateWordIllustration(
    dto: TGenerateWordIllustrationDto,
  ): Promise<TGeneratedImageResult> {
    const prompt = this.promptBuilder.buildWordIllustrationPrompt(dto);
    this.logger.log(
      `Generating word illustration for "${dto.word}" (${dto.languageCode})`,
    );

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

  async generatePackCover(
    dto: TGeneratePackCoverDto,
  ): Promise<TGeneratedImageResult> {
    const prompt = this.promptBuilder.buildPackCoverPrompt(dto);
    this.logger.log(
      `Generating pack cover for packKey=${dto.packKey} (${dto.category})`,
    );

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
}

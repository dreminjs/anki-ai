import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import {
  GeneratePackCoverSchema,
  GenerateStoryCoverSchema,
  GenerateWordIllustrationSchema,
  IMAGE_PATTERNS,
  type TGeneratedImageResult,
} from 'contracts';
import { ImageGenerationService } from './image-generation.service.js';

@Controller()
export class ImageGenerationController {
  constructor(
    private readonly imageGenerationService: ImageGenerationService,
  ) {}

  @MessagePattern(IMAGE_PATTERNS.GENERATE_STORY_COVER)
  async handleGenerateStoryCover(
    @Payload() payload: unknown,
  ): Promise<TGeneratedImageResult> {
    const dto = GenerateStoryCoverSchema.parse(payload);
    return this.imageGenerationService.generateStoryCover(dto);
  }

  @MessagePattern(IMAGE_PATTERNS.GENERATE_WORD_ILLUSTRATION)
  async handleGenerateWordIllustration(
    @Payload() payload: unknown,
  ): Promise<TGeneratedImageResult> {
    const dto = GenerateWordIllustrationSchema.parse(payload);
    return this.imageGenerationService.generateWordIllustration(dto);
  }

  @MessagePattern(IMAGE_PATTERNS.GENERATE_PACK_COVER)
  async handleGeneratePackCover(
    @Payload() payload: unknown,
  ): Promise<TGeneratedImageResult> {
    const dto = GeneratePackCoverSchema.parse(payload);
    return this.imageGenerationService.generatePackCover(dto);
  }
}

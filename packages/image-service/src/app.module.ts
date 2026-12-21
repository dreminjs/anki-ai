import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ImageGenerationController } from './image-generation.controller.js';
import { ImageGenerationService } from './image-generation.service.js';
import { ImagePromptBuilder } from './prompts/image-prompt.builder.js';
import { GeminiImageProvider } from './providers/gemini-image.provider.js';
import { IMAGE_GENERATOR_PROVIDER } from './providers/image-generator.interface.js';
import { S3StorageService } from './storage/s3-storage.service.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
  ],
  controllers: [ImageGenerationController],
  providers: [
    ImagePromptBuilder,
    S3StorageService,
    {
      provide: IMAGE_GENERATOR_PROVIDER,
      useClass: GeminiImageProvider,
    },
    ImageGenerationService,
  ],
})
export class AppModule {}

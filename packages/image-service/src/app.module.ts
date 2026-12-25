import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ImageGenerationController } from './image-generation.controller.js';
import { ImageGenerationService } from './image-generation.service.js';
import { ImagePromptBuilder } from './prompts/image-prompt.builder.js';
import { CloudflareImageProvider } from './providers/cloudflare-image.provider.js';
import { GeminiImageProvider } from './providers/gemini-image.provider.js';
import { IMAGE_GENERATOR_PROVIDER } from './providers/image-generator.interface.js';
import { PollinationsImageProvider } from './providers/pollinations-image.provider.js';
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
    GeminiImageProvider,
    PollinationsImageProvider,
    CloudflareImageProvider,
    {
      provide: IMAGE_GENERATOR_PROVIDER,
      inject: [
        ConfigService,
        GeminiImageProvider,
        PollinationsImageProvider,
        CloudflareImageProvider,
      ],
      useFactory: (
        configService: ConfigService,
        geminiProvider: GeminiImageProvider,
        pollinationsProvider: PollinationsImageProvider,
        cloudflareProvider: CloudflareImageProvider,
      ) => {
        const selected = configService
          .get<string>('IMAGE_PROVIDER', 'gemini')
          .trim()
          .toLowerCase();

        switch (selected) {
          case 'cloudflare':
            return cloudflareProvider;
          case 'pollinations':
            return pollinationsProvider;
          default:
            return geminiProvider;
        }
      },
    },
    ImageGenerationService,
  ],
})
export class AppModule {}

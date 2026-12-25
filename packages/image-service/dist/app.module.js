var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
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
                useFactory: (configService, geminiProvider, pollinationsProvider, cloudflareProvider) => {
                    const selected = configService
                        .get('IMAGE_PROVIDER', 'gemini')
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
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map
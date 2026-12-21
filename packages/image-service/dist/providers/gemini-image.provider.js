var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var GeminiImageProvider_1;
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
let GeminiImageProvider = GeminiImageProvider_1 = class GeminiImageProvider {
    configService;
    logger = new Logger(GeminiImageProvider_1.name);
    apiKey;
    model;
    providerName;
    constructor(configService) {
        this.configService = configService;
        this.apiKey = this.configService.get('GEMINI_API_KEY', '');
        this.model = this.configService.get('GEMINI_IMAGE_MODEL', 'imagen-3.0-generate-002');
        this.providerName = `gemini:${this.model}`;
    }
    async generate(request) {
        if (!this.apiKey) {
            throw new Error('GEMINI_API_KEY is not configured for image-service');
        }
        if (this.model.startsWith('imagen-')) {
            return this.generateWithImagen(request);
        }
        return this.generateWithGeminiContent(request);
    }
    async generateWithImagen(request) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:predict?key=${encodeURIComponent(this.apiKey)}`;
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                instances: [{ prompt: request.prompt }],
                parameters: {
                    sampleCount: 1,
                    aspectRatio: request.aspectRatio,
                    personGeneration: 'dont_allow',
                },
            }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Imagen API failed (${response.status}): ${errorText}`);
            throw new Error(`Imagen API error: ${response.status}`);
        }
        const payload = (await response.json());
        const prediction = payload.predictions?.[0];
        if (!prediction?.bytesBase64Encoded) {
            throw new Error('Imagen API returned no image payload');
        }
        return {
            buffer: Buffer.from(prediction.bytesBase64Encoded, 'base64'),
            mimeType: prediction.mimeType ?? 'image/png',
            provider: this.providerName,
        };
    }
    async generateWithGeminiContent(request) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent?key=${encodeURIComponent(this.apiKey)}`;
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: `${request.prompt} Aspect ratio: ${request.aspectRatio}.`,
                            },
                        ],
                    },
                ],
                generationConfig: {
                    responseModalities: ['IMAGE'],
                },
            }),
        });
        if (!response.ok) {
            const errorText = await response.text();
            this.logger.error(`Gemini image API failed (${response.status}): ${errorText}`);
            throw new Error(`Gemini image API error: ${response.status}`);
        }
        const payload = (await response.json());
        const parts = payload.candidates?.[0]?.content?.parts ?? [];
        const imagePart = parts.find((part) => part.inlineData?.data);
        if (!imagePart?.inlineData?.data) {
            throw new Error('Gemini image API returned no inline image data');
        }
        return {
            buffer: Buffer.from(imagePart.inlineData.data, 'base64'),
            mimeType: imagePart.inlineData.mimeType ?? 'image/png',
            provider: this.providerName,
        };
    }
};
GeminiImageProvider = GeminiImageProvider_1 = __decorate([
    Injectable(),
    __metadata("design:paramtypes", [ConfigService])
], GeminiImageProvider);
export { GeminiImageProvider };
//# sourceMappingURL=gemini-image.provider.js.map
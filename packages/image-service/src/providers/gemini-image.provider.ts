import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  GeneratedImageBuffer,
  GenerateImageRequest,
  ImageGeneratorProvider,
} from './image-generator.interface.js';

interface ImagenPredictResponse {
  predictions?: Array<{
    bytesBase64Encoded?: string;
    mimeType?: string;
  }>;
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        inlineData?: {
          data?: string;
          mimeType?: string;
        };
      }>;
    };
  }>;
}

@Injectable()
export class GeminiImageProvider implements ImageGeneratorProvider {
  private readonly logger = new Logger(GeminiImageProvider.name);
  private readonly apiKey: string;
  private readonly model: string;

  readonly providerName: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('GEMINI_API_KEY', '');
    this.model = this.configService.get<string>(
      'GEMINI_IMAGE_MODEL',
      'imagen-3.0-generate-002',
    );
    this.providerName = `gemini:${this.model}`;
  }

  async generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer> {
    if (!this.apiKey) {
      throw new Error(
        'GEMINI_API_KEY is not configured for image-service',
      );
    }

    if (this.model.startsWith('imagen-')) {
      return this.generateWithImagen(request);
    }

    return this.generateWithGeminiContent(request);
  }

  private async generateWithImagen(
    request: GenerateImageRequest,
  ): Promise<GeneratedImageBuffer> {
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
      this.logger.error(
        `Imagen API failed (${response.status}): ${errorText}`,
      );
      throw new Error(`Imagen API error: ${response.status}`);
    }

    const payload = (await response.json()) as ImagenPredictResponse;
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

  private async generateWithGeminiContent(
    request: GenerateImageRequest,
  ): Promise<GeneratedImageBuffer> {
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
      this.logger.error(
        `Gemini image API failed (${response.status}): ${errorText}`,
      );
      throw new Error(`Gemini image API error: ${response.status}`);
    }

    const payload = (await response.json()) as GeminiGenerateContentResponse;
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
}

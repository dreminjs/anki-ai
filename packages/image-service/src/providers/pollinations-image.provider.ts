import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { TImageAspectRatio } from 'contracts';
import type {
  GeneratedImageBuffer,
  GenerateImageRequest,
  ImageGeneratorProvider,
} from './image-generator.interface.js';

const ASPECT_RATIO_DIMENSIONS: Record<
  TImageAspectRatio,
  { width: number; height: number }
> = {
  '1:1': { width: 768, height: 768 },
  '16:9': { width: 1024, height: 576 },
  '4:3': { width: 896, height: 672 },
  '3:4': { width: 672, height: 896 },
};

@Injectable()
export class PollinationsImageProvider implements ImageGeneratorProvider {
  private readonly logger = new Logger(PollinationsImageProvider.name);
  private readonly model: string;
  private readonly baseUrl: string;
  private readonly apiKey: string;

  readonly providerName: string;

  constructor(private readonly configService: ConfigService) {
    this.model = this.configService.get<string>('POLLINATIONS_MODEL', 'flux');
    this.baseUrl = this.configService
      .get<string>('POLLINATIONS_BASE_URL', 'https://image.pollinations.ai')
      .replace(/\/+$/, '');
    this.apiKey = this.configService.get<string>('POLLINATIONS_API_KEY', '');
    this.providerName = `pollinations:${this.model}`;
  }

  async generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer> {
    const { width, height } =
      ASPECT_RATIO_DIMENSIONS[request.aspectRatio] ??
      ASPECT_RATIO_DIMENSIONS['1:1'];

    const params = new URLSearchParams({
      width: String(width),
      height: String(height),
      model: this.model,
      nologo: 'true',
      enhance: 'false',
    });

    const url = `${this.baseUrl}/prompt/${encodeURIComponent(request.prompt)}?${params.toString()}`;
    const headers: Record<string, string> = {};
    if (this.apiKey) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(45_000),
    });

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(
        `Pollinations API failed (${response.status}): ${errorText.slice(0, 300)}`,
      );
      throw new Error(`Pollinations API error: ${response.status}`);
    }

    const arrayBuffer = await response.arrayBuffer();
    const mimeType = response.headers.get('content-type') || 'image/jpeg';

    if (arrayBuffer.byteLength === 0) {
      throw new Error('Pollinations API returned empty image body');
    }

    return {
      buffer: Buffer.from(arrayBuffer),
      mimeType,
      provider: this.providerName,
    };
  }
}

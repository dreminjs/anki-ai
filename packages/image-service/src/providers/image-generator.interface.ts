import type { TImageAspectRatio } from 'contracts';

export const IMAGE_GENERATOR_PROVIDER = Symbol('IMAGE_GENERATOR_PROVIDER');

export interface GenerateImageRequest {
  prompt: string;
  aspectRatio: TImageAspectRatio;
}

export interface GeneratedImageBuffer {
  buffer: Buffer;
  mimeType: string;
  provider: string;
}

export interface ImageGeneratorProvider {
  readonly providerName: string;
  generate(request: GenerateImageRequest): Promise<GeneratedImageBuffer>;
}

import type { TImageAspectRatio } from 'contracts';
export declare const IMAGE_GENERATOR_PROVIDER: unique symbol;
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

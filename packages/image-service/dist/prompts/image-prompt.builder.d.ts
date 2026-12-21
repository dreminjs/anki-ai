import type { TGenerateStoryCoverDto, TGenerateWordIllustrationDto } from 'contracts';
export declare class ImagePromptBuilder {
    buildStoryCoverPrompt(dto: TGenerateStoryCoverDto): string;
    buildWordIllustrationPrompt(dto: TGenerateWordIllustrationDto): string;
}

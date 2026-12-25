import type { TGeneratePackCoverDto, TGenerateStoryCoverDto, TGenerateWordIllustrationDto } from 'contracts';
export declare class ImagePromptBuilder {
    buildStoryCoverPrompt(dto: TGenerateStoryCoverDto): string;
    buildWordIllustrationPrompt(dto: TGenerateWordIllustrationDto): string;
    buildPackCoverPrompt(dto: TGeneratePackCoverDto): string;
}

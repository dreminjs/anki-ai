import z from 'zod';
export declare const IMAGE_QUEUE: "image_queue";
export declare const IMAGE_PATTERNS: {
    readonly GENERATE_STORY_COVER: "image.story.cover.generate";
    readonly GENERATE_WORD_ILLUSTRATION: "image.word.illustration.generate";
    readonly GENERATE_PACK_COVER: "image.pack.cover.generate";
};
export declare const ImageAspectRatioSchema: z.ZodEnum<{
    "1:1": "1:1";
    "16:9": "16:9";
    "4:3": "4:3";
    "3:4": "3:4";
}>;
export type TImageAspectRatio = z.infer<typeof ImageAspectRatioSchema>;
export declare const GenerateStoryCoverSchema: z.ZodObject<{
    storyId: z.ZodString;
    title: z.ZodString;
    summary: z.ZodString;
    level: z.ZodOptional<z.ZodString>;
    mood: z.ZodOptional<z.ZodString>;
    aspectRatio: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        "1:1": "1:1";
        "16:9": "16:9";
        "4:3": "4:3";
        "3:4": "3:4";
    }>>>;
}, z.core.$strip>;
export type TGenerateStoryCoverDto = z.infer<typeof GenerateStoryCoverSchema>;
export declare const GeneratePackCoverSchema: z.ZodObject<{
    packKey: z.ZodString;
    title: z.ZodString;
    category: z.ZodString;
    sampleWords: z.ZodOptional<z.ZodArray<z.ZodString>>;
    level: z.ZodOptional<z.ZodString>;
    aspectRatio: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        "1:1": "1:1";
        "16:9": "16:9";
        "4:3": "4:3";
        "3:4": "3:4";
    }>>>;
}, z.core.$strip>;
export type TGeneratePackCoverDto = z.infer<typeof GeneratePackCoverSchema>;
export declare const GenerateWordIllustrationSchema: z.ZodObject<{
    word: z.ZodString;
    meaning: z.ZodString;
    languageCode: z.ZodString;
    example: z.ZodOptional<z.ZodString>;
    partOfSpeech: z.ZodOptional<z.ZodString>;
    aspectRatio: z.ZodDefault<z.ZodOptional<z.ZodEnum<{
        "1:1": "1:1";
        "16:9": "16:9";
        "4:3": "4:3";
        "3:4": "3:4";
    }>>>;
}, z.core.$strip>;
export type TGenerateWordIllustrationDto = z.infer<typeof GenerateWordIllustrationSchema>;
export declare const GeneratedImageResultSchema: z.ZodObject<{
    key: z.ZodString;
    url: z.ZodString;
    mimeType: z.ZodString;
    promptUsed: z.ZodString;
    provider: z.ZodString;
}, z.core.$strip>;
export type TGeneratedImageResult = z.infer<typeof GeneratedImageResultSchema>;
//# sourceMappingURL=image.contract.d.ts.map
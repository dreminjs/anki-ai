import z from 'zod';

export const IMAGE_QUEUE = 'image_queue' as const;

export const IMAGE_PATTERNS = {
  GENERATE_STORY_COVER: 'image.story.cover.generate',
  GENERATE_WORD_ILLUSTRATION: 'image.word.illustration.generate',
  GENERATE_PACK_COVER: 'image.pack.cover.generate',
} as const;

export const ImageAspectRatioSchema = z.enum(['1:1', '16:9', '4:3', '3:4']);
export type TImageAspectRatio = z.infer<typeof ImageAspectRatioSchema>;

export const GenerateStoryCoverSchema = z.object({
  storyId: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  level: z.string().optional(),
  mood: z.string().optional(),
  aspectRatio: ImageAspectRatioSchema.optional().default('16:9'),
});

export type TGenerateStoryCoverDto = z.infer<typeof GenerateStoryCoverSchema>;

export const GeneratePackCoverSchema = z.object({
  packKey: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  sampleWords: z.array(z.string()).max(8).optional(),
  level: z.string().optional(),
  aspectRatio: ImageAspectRatioSchema.optional().default('1:1'),
});

export type TGeneratePackCoverDto = z.infer<typeof GeneratePackCoverSchema>;

export const GenerateWordIllustrationSchema = z.object({
  word: z.string().min(1),
  meaning: z.string().min(1),
  languageCode: z.string().min(2),
  example: z.string().optional(),
  partOfSpeech: z.string().optional(),
  aspectRatio: ImageAspectRatioSchema.optional().default('1:1'),
});

export type TGenerateWordIllustrationDto = z.infer<
  typeof GenerateWordIllustrationSchema
>;

export const GeneratedImageResultSchema = z.object({
  key: z.string().min(1),
  url: z.string().min(1),
  mimeType: z.string().min(1),
  promptUsed: z.string().min(1),
  provider: z.string().min(1),
});

export type TGeneratedImageResult = z.infer<typeof GeneratedImageResultSchema>;

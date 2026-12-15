import z from "zod";

export const AI_QUEUE = "ai_queue" as const;

export const AI_PATTERNS = {
  STORY_GENERATE: "story.generate",
  CHECK_WORD_CORRECTNESS: "card.word.check-correctness",
  GENERATE_AFFECTIONATE_NAME: "user.name.affectionate",
} as const;

export const GenerateStorySchema = z.object({
  level: z.string(),
  topic: z.string(),
  targetWords: z.array(z.string()),
  sourceFact: z.string().optional(),
});

export type TGenerateStoryDto = z.infer<typeof GenerateStorySchema>;

export const GenerateAffectionateNameSchema = z.object({
  name: z.string().trim().min(1),
  locale: z.string().optional(),
});

export type TGenerateAffectionateNameDto = z.infer<
  typeof GenerateAffectionateNameSchema
>;

export const GenerateAffectionateNameResultSchema = z.object({
  affectionateName: z.string().min(1),
});

export type TGenerateAffectionateNameResult = z.infer<
  typeof GenerateAffectionateNameResultSchema
>;


// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>

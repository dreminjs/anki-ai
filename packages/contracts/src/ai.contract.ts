import z from "zod";

export const AI_QUEUE = "ai_queue" as const;

export const AI_PATTERNS = {
  STORY_GENERATE: "story.generate",
  CHECK_WORD_CORRECTNESS: "card.word.check-correctness"
} as const;

export const GenerateStorySchema = z.object({
  level: z.string(),
  topic: z.string(),
  targetWords: z.array(z.string()),
  sourceFact: z.string().optional(),
});

export type TGenerateStoryDto = z.infer<typeof GenerateStorySchema>;


// export type TSendVerificationMailDto = z.infer<typeof SendVerificationMailSchema>

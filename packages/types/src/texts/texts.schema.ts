import z from "zod";
import { CefrLevelSchema } from "../language/language.schema";

export const StorySlideSchema = z.object({
  text: z.string().max(400),
  index: z.number()
});

export const StorySchema = z.object({
  pagesCount: z.number(),
  previewImg: z.string(),
  usedTargetWords: z.array(z.string()),
  teaser: z.string().max(160),
  slides: z.array(StorySlideSchema),
});

export const TextReactionTypeSchema = z.enum([
  "LOVE",
  "USEFUL",
  "TOO_EASY",
  "TOO_HARD",
]);

export const SubmitTextQuizAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedIndex: z.number().int().min(0),
});

export const SubmitTextQuizBodySchema = z.object({
  answers: z.array(SubmitTextQuizAnswerSchema).min(1),
});

export const GenerateTextBodySchema = z.object({
  lexemeMeaningIds: z.array(z.string().uuid()).min(1).max(20),
  topic: z.string().trim().min(1).max(120).optional(),
  level: CefrLevelSchema.optional(),
});

export const FavoriteTextBodySchema = z.object({
  isFavorite: z.boolean().optional(),
});

export const ReactionTextBodySchema = z.object({
  reaction: TextReactionTypeSchema.nullable(),
});

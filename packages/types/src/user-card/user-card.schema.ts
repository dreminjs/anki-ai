import z from "zod";
import { LanguageSchema, PartOfSpeechSchema } from "../language/language.schema";

const swipeDirSchema = z.enum(["RIGHT", "LEFT"]);
export const UserCardStatusSchema = z.enum(["NEW", "LEARNING", "REVIEW"]);

export const CreateUserCardReviewSchema = z.object({
  userCardId: z.uuid(),
  swipeDir: swipeDirSchema,
  answerMs: z.number(),
  clientEventId: z.uuid(),
});

export const BatchCreateUserCardReviewsSchema = z.object({
  reviews: z.array(CreateUserCardReviewSchema).min(1).max(200),
});

export const CreateUserCardSchema =
  z.object({
    id: z.uuid().optional(),
    word: z.string().optional(),
    meaning: z.string().optional(),
    example: z.string().optional(),
    partOfSpeech: PartOfSpeechSchema.optional(),
    language: LanguageSchema.optional(),
    alternativesIds: z.array(z.string()),
  })

export const AddUserCardsFromPackSchema = z.object({
  cardPackId: z.uuid(),
  cardsIds: z.array(z.uuid()).min(1),
});

export const ListUserCardsQuerySchema = z.object({
  languageCode: z.string().trim().min(1).max(16),
  status: UserCardStatusSchema.optional(),
  search: z.string().trim().max(120).optional(),
  cursor: z.uuid().optional(),
  limit: z.coerce.number().int().min(1).max(50).optional(),
});

export const ReportTranslationBodySchema = z.object({
  note: z.string().trim().max(300).optional(),
});

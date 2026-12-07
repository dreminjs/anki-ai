import z from "zod";

export const UserCardStatusSchema = z.enum(["NEW", "LEARNING", "REVIEW"]);

export const CreateUserCardSchema = z.object({
  cardId: z.string().uuid(),
  userLanguageId: z.string().uuid(),
});

export const AddPackToUserCardsSchema = z.object({
  userLanguageId: z.uuid(),
});

export const UpdateUserCardSchema = z.object({
  meaning: z.string().min(1).optional(),
  word: z.string().min(1).optional(),
  successDays: z.number().int().min(0).optional(),
  status: UserCardStatusSchema.optional(),
  lastSuccessDay: z.iso.datetime().nullable().optional(),
});

export const AddUserCardsFromPackSchema = z.object({
  cardPackId: z.uuid(),
  cardIds: z.array(z.uuid()).min(1),
})

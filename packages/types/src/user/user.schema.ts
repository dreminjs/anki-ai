import z from "zod";
import { CefrLevelSchema, LanguageSchema } from "../language/language.schema";


export const UserInfoSchema = z.object({
  id: z.string(),
  username: z.string(),
  affectionateName: z.string().nullable(),
  nativeLanguage: LanguageSchema,
  timezone: z.string(),
  uiLocale: z.string(),
  reminderTime: z.string().nullable(),
});

export const UserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  emailConfirmed: z.boolean(),
  userInfo: UserInfoSchema.nullable(),
});

export const CreateUserLanguageSchema = z.object({
  languageId: z.uuid(),
  selfAssessed: CefrLevelSchema,
  dailyRepeatWordsLimit: z.number().int().min(1),
});

export const UpdateUserLanguageSchema = z.object({
  selfAssessed: CefrLevelSchema,
  dailyRepeatWordsLimit: z.number().int().min(1).optional(),
});

export const SetupStarterPackSchema = z.object({
  cardPackId: z.uuid(),
  excludedCardIds: z.array(z.uuid()).optional(),
});

export const SetupUserSchema = z.object({
  username: z.string().min(1),
  nativeLanguageId: z.uuid(),
  timezone: z.string().optional(),
  uiLocale: z.string().optional(),
  reminderTime: z.string().nullable().optional(),
  learningLanguage: CreateUserLanguageSchema,
  userInterests: z
    .array(z.uuid())
    .min(3, "Select at least 3 interests")
    .max(10, "Select at most 10 interests")
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "Interests must be unique",
    }),
  starterPacks: z.array(SetupStarterPackSchema).max(20).optional(),
});

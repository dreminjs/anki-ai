import z from "zod";
import { LanguageSchema } from "../language/language.schema";

export const CefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

export const UserInfoSchema = z.object({
  id: z.string(),
  username: z.string(),
  nativeLanguage: LanguageSchema,
  timezone: z.string(),
  uiLocale: z.string(),
  reminderTime: z.string().nullable(),
});

export const UserSchema = z.object({
  id: z.string(),
  email: z.string(),
  emailConfirmed: z.boolean(),
  userInfo: UserInfoSchema.nullable(),
});

export const CreateUserLanguageSchema = z.object({
  languageId: z.string().uuid(),
  selfAssessed: CefrLevelSchema.optional(),
  dailyRepeatWordsLimit: z.number().int().min(1),
});

export const UpdateUserLanguageSchema = z.object({
  selfAssessed: CefrLevelSchema.optional(),
  dailyRepeatWordsLimit: z.number().int().min(1).optional(),
});

import z from "zod";
import { LanguageSchema } from "../language/language.schema";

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

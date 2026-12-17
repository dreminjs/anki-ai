import { UserSchema } from "../user/user.schema";
import z from "zod";

export const AuthSchema = UserSchema.pick({
  email: true,
}).extend({
  password: z.string(),
});

export const VerificationCodeSchema = z.object({
  code: z.string(),
});

export const ResendVerificationCodeSchema = UserSchema.pick({
  email: true,
});

export const SetupAccountSchema = z.object({
  languageId: z.uuid(),
  nativeLanguageId: z.uuid(),
  username: z.string("required!")
});

export const TokenResponseSchema = z.object({
  message: z.string(),
  accessToken: z.string(),
});

export const AuthResponseSchema = z.object({
  user: UserSchema,
  accessToken: z.string().nullable(),
});

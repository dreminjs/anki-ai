import { UserSchema } from "../user/user.schema";
import z from "zod"

export const AuthSchema = UserSchema.pick({
    email: true
}).extend({
    password: z.string()
})

export const VerificationCodeSchema = z.object({
  code: z.string()
})

import z from "zod";
import { AuthSchema, VerificationCodeSchema } from "./auth.schema";

export type TAuthDto = z.infer<typeof AuthSchema>

export type TVerificationCode = z.infer<typeof VerificationCodeSchema>

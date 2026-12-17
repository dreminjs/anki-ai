import z from "zod";
import { AuthResponseSchema, AuthSchema, ResendVerificationCodeSchema, SetupAccountSchema, TokenResponseSchema, VerificationCodeSchema } from "./auth.schema";
export type TAuthDto = z.infer<typeof AuthSchema>;
export type TVerificationCode = z.infer<typeof VerificationCodeSchema>;
export type TResendVerificationCodeDto = z.infer<typeof ResendVerificationCodeSchema>;
export type TSetupAccountDto = z.infer<typeof SetupAccountSchema>;
export type TTokenResponse = z.infer<typeof TokenResponseSchema>;
export type TAuthResponse = z.infer<typeof AuthResponseSchema>;
//# sourceMappingURL=auth.interface.d.ts.map
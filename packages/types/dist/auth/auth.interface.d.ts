import z from "zod";
import { AuthSchema, ResendVerificationCodeSchema, SetupAccountSchema, VerificationCodeSchema } from "./auth.schema";
export type TAuthDto = z.infer<typeof AuthSchema>;
export type TVerificationCode = z.infer<typeof VerificationCodeSchema>;
export type TResendVerificationCodeDto = z.infer<typeof ResendVerificationCodeSchema>;
export type TSetupAccountDto = z.infer<typeof SetupAccountSchema>;
//# sourceMappingURL=auth.interface.d.ts.map
import z from "zod";
export declare const AuthSchema: z.ZodObject<{
    email: z.ZodEmail;
    password: z.ZodString;
}, z.core.$strip>;
export declare const VerificationCodeSchema: z.ZodObject<{
    code: z.ZodString;
}, z.core.$strip>;
export declare const ResendVerificationCodeSchema: z.ZodObject<{
    email: z.ZodEmail;
}, z.core.$strip>;
export declare const SetupAccountSchema: z.ZodObject<{
    languageId: z.ZodUUID;
    nativeLanguageId: z.ZodUUID;
    username: z.ZodString;
}, z.core.$strip>;
//# sourceMappingURL=auth.schema.d.ts.map
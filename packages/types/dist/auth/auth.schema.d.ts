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
export declare const TokenResponseSchema: z.ZodObject<{
    message: z.ZodString;
    accessToken: z.ZodString;
}, z.core.$strip>;
export declare const AuthResponseSchema: z.ZodObject<{
    user: z.ZodObject<{
        id: z.ZodUUID;
        email: z.ZodEmail;
        emailConfirmed: z.ZodBoolean;
        userInfo: z.ZodNullable<z.ZodObject<{
            id: z.ZodString;
            username: z.ZodString;
            affectionateName: z.ZodNullable<z.ZodString>;
            nativeLanguage: z.ZodObject<{
                id: z.ZodString;
                code: z.ZodString;
                name: z.ZodString;
            }, z.core.$strip>;
            timezone: z.ZodString;
            uiLocale: z.ZodString;
            reminderTime: z.ZodNullable<z.ZodString>;
        }, z.core.$strip>>;
    }, z.core.$strip>;
    accessToken: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
//# sourceMappingURL=auth.schema.d.ts.map
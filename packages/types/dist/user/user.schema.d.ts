import z from "zod";
export declare const UserInfoSchema: z.ZodObject<{
    id: z.ZodString;
    username: z.ZodString;
    nativeLanguage: z.ZodObject<{
        id: z.ZodString;
        code: z.ZodString;
        name: z.ZodString;
    }, z.core.$strip>;
    timezone: z.ZodString;
    uiLocale: z.ZodString;
    reminderTime: z.ZodNullable<z.ZodString>;
}, z.core.$strip>;
export declare const UserSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    emailConfirmed: z.ZodBoolean;
    userInfo: z.ZodNullable<z.ZodObject<{
        id: z.ZodString;
        username: z.ZodString;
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
export declare const CreateUserLanguageSchema: z.ZodObject<{
    languageId: z.ZodString;
    selfAssessed: any;
    dailyRepeatWordsLimit: z.ZodNumber;
}, z.core.$strip>;
export declare const UpdateUserLanguageSchema: z.ZodObject<{
    selfAssessed: any;
    dailyRepeatWordsLimit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
//# sourceMappingURL=user.schema.d.ts.map
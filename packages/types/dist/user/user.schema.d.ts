import z from "zod";
export declare const UserInfoSchema: z.ZodObject<{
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
}, z.core.$strip>;
export declare const UserSchema: z.ZodObject<{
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
export declare const CreateUserLanguageSchema: z.ZodObject<{
    languageId: z.ZodUUID;
    selfAssessed: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    dailyRepeatWordsLimit: z.ZodNumber;
}, z.core.$strip>;
export declare const UpdateUserLanguageSchema: z.ZodObject<{
    selfAssessed: z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>;
    dailyRepeatWordsLimit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
export declare const SetupStarterPackSchema: z.ZodObject<{
    cardPackId: z.ZodUUID;
    excludedCardIds: z.ZodOptional<z.ZodArray<z.ZodUUID>>;
}, z.core.$strip>;
export declare const SetupUserSchema: z.ZodObject<{
    username: z.ZodString;
    nativeLanguageId: z.ZodUUID;
    timezone: z.ZodOptional<z.ZodString>;
    uiLocale: z.ZodOptional<z.ZodString>;
    reminderTime: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    learningLanguage: z.ZodObject<{
        languageId: z.ZodUUID;
        selfAssessed: z.ZodEnum<{
            A1: "A1";
            A2: "A2";
            B1: "B1";
            B2: "B2";
            C1: "C1";
            C2: "C2";
        }>;
        dailyRepeatWordsLimit: z.ZodNumber;
    }, z.core.$strip>;
    userInterests: z.ZodArray<z.ZodUUID>;
    starterPacks: z.ZodOptional<z.ZodArray<z.ZodObject<{
        cardPackId: z.ZodUUID;
        excludedCardIds: z.ZodOptional<z.ZodArray<z.ZodUUID>>;
    }, z.core.$strip>>>;
}, z.core.$strip>;
//# sourceMappingURL=user.schema.d.ts.map
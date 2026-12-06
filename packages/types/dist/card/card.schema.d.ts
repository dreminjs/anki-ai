import z from "zod";
export declare const UserCardStatusSchema: z.ZodEnum<{
    NEW: "NEW";
    LEARNING: "LEARNING";
    REVIEW: "REVIEW";
}>;
export declare const CreateUserCardSchema: z.ZodObject<{
    cardId: z.ZodString;
    userLanguageId: z.ZodString;
}, z.core.$strip>;
export declare const AddPackToUserCardsSchema: z.ZodObject<{
    userLanguageId: z.ZodString;
}, z.core.$strip>;
export declare const UpdateUserCardSchema: z.ZodObject<{
    meaning: z.ZodOptional<z.ZodString>;
    word: z.ZodOptional<z.ZodString>;
    successDays: z.ZodOptional<z.ZodNumber>;
    status: z.ZodOptional<z.ZodEnum<{
        NEW: "NEW";
        LEARNING: "LEARNING";
        REVIEW: "REVIEW";
    }>>;
    lastSuccessDay: z.ZodOptional<z.ZodNullable<z.ZodCoercedDate<unknown>>>;
}, z.core.$strip>;
export declare const AddUserCardsFromPackSchema: z.ZodObject<{
    cardPackId: z.ZodUUID;
    cards: z.ZodArray<z.ZodUUID>;
}, z.core.$strip>;
//# sourceMappingURL=card.schema.d.ts.map
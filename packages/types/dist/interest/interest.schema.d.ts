import z from "zod";
export declare const CreateInterestSchema: z.ZodObject<{
    name: z.ZodString;
    key: z.ZodString;
    interestCategoryId: z.ZodString;
}, z.core.$strip>;
export declare const InterestSchema: z.ZodObject<{
    name: z.ZodString;
    key: z.ZodString;
    interestCategoryId: z.ZodString;
    id: z.ZodUUID;
}, z.core.$strip>;
export declare const UpdateInterestSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    key: z.ZodOptional<z.ZodString>;
    interestCategoryId: z.ZodOptional<z.ZodString>;
}, z.core.$strip>;
export declare const AttachUserInterestSchema: z.ZodObject<{
    interestId: z.ZodString;
}, z.core.$strip>;
export declare const SetUserInterestsSchema: z.ZodObject<{
    interests: z.ZodArray<z.ZodObject<{
        interestId: z.ZodString;
    }, z.core.$strip>>;
}, z.core.$strip>;
//# sourceMappingURL=interest.schema.d.ts.map
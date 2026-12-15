import z from "zod";
export declare const FindManyCardPacksQueryParamsSchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodNumber>;
    interestId: z.ZodOptional<z.ZodUUID>;
    interestIds: z.ZodPreprocess<z.ZodOptional<z.ZodArray<z.ZodUUID>>, unknown>;
}, z.core.$strip>;
//# sourceMappingURL=card-packes.schema.d.ts.map
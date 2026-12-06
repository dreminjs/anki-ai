import * as z from "zod";
export declare const StandartResponseSchema: z.ZodObject<{
    message: z.ZodString;
}, z.core.$strip>;
export declare const PaginationQuerySchema: z.ZodObject<{
    cursor: z.ZodOptional<z.ZodUUID>;
    limit: z.ZodOptional<z.ZodNumber>;
}, z.core.$strip>;
//# sourceMappingURL=api.schema.d.ts.map
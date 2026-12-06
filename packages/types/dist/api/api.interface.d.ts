import z from "zod";
import { PaginationQuerySchema, StandartResponseSchema } from "./api.schema";
export type TStandartResponse = z.infer<typeof StandartResponseSchema>;
export type TPaginationQuery = z.infer<typeof PaginationQuerySchema>;
//# sourceMappingURL=api.interface.d.ts.map
import z from "zod";
import { PaginationQuerySchema } from "../api/api.schema";

export const FindManyCardPacksQueryParamsSchema = PaginationQuerySchema.extend({
  interestId: z.uuid().optional(),
})
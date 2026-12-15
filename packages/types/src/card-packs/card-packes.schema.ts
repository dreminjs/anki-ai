import z from "zod";
import { PaginationQuerySchema } from "../api/api.schema";

export const FindManyCardPacksQueryParamsSchema = PaginationQuerySchema.extend({
  interestId: z.uuid().optional(),
  interestIds: z.preprocess((value) => {
    if (typeof value === "string") {
      return value
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);
    }
    if (Array.isArray(value)) {
      return value;
    }
    return undefined;
  }, z.array(z.uuid()).optional()),
});

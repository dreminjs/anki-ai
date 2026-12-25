import z from "zod";
import { PaginationQuerySchema } from "../api/api.schema";

export const CardPackSortBySchema = z.enum(["id", "category"]);

export const CuratedPackCategorySchema = z.enum([
  "live_speech",
  "phrasal_verbs",
  "collocations",
  "media_books",
  "exams",
  "work_it",
  "travel_daily",
  "native_age",
]);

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
  interestCategoryId: z.uuid().optional(),
  category: CuratedPackCategorySchema.optional(),
  profileId: z.uuid().optional(),
  languageId: z.uuid().optional(),
  languageCode: z.string().trim().min(2).max(10).optional(),
  level: z.string().trim().min(1).max(10).optional(),
  sortBy: CardPackSortBySchema.optional(),
});

export const GetCardPackDetailQuerySchema = z.object({
  profileId: z.uuid().optional(),
});

import z from "zod";
import { CardPackSortBySchema, CuratedPackCategorySchema, FindManyCardPacksQueryParamsSchema, GetCardPackDetailQuerySchema } from "./card-packes.schema";
export type TCardPackSortBy = z.infer<typeof CardPackSortBySchema>;
export type TCuratedPackCategory = z.infer<typeof CuratedPackCategorySchema>;
export type TFindManyCardPacksQueryParams = z.infer<typeof FindManyCardPacksQueryParamsSchema>;
export type TGetCardPackDetailQuery = z.infer<typeof GetCardPackDetailQuerySchema>;
//# sourceMappingURL=card-packes.interface.d.ts.map
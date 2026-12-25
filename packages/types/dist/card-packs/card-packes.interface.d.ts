import z from "zod";
import { CardPackSortBySchema, FindManyCardPacksQueryParamsSchema } from "./card-packes.schema";
export type TCardPackSortBy = z.infer<typeof CardPackSortBySchema>;
export type TFindManyCardPacksQueryParams = z.infer<typeof FindManyCardPacksQueryParamsSchema>;
//# sourceMappingURL=card-packes.interface.d.ts.map
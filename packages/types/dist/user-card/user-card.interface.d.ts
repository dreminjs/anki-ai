import z from "zod";
import { AddUserCardsFromPackSchema, BatchCreateUserCardReviewsSchema, CreateUserCardReviewSchema, CreateUserCardSchema, ImportPackCardsBodySchema, ListUserCardsQuerySchema, ReportTranslationBodySchema, UserCardStatusSchema } from "./user-card.schema";
export type TCreateUserCardReviewSchema = z.infer<typeof CreateUserCardReviewSchema>;
export type TBatchCreateUserCardReviewsSchema = z.infer<typeof BatchCreateUserCardReviewsSchema>;
export type TUserCardStatus = z.infer<typeof UserCardStatusSchema>;
export type TCreateUserCardDto = z.infer<typeof CreateUserCardSchema>;
export type TAddUserCardsFromPackDto = z.infer<typeof AddUserCardsFromPackSchema>;
export type TImportPackCardsBodyDto = z.infer<typeof ImportPackCardsBodySchema>;
export interface TImportPackCardsResultDto {
    packId: string;
    profileId: string;
    addedToLearnCount: number;
    markedKnownCount: number;
    excludedCount: number;
}
export type TListUserCardsQueryDto = z.infer<typeof ListUserCardsQuerySchema>;
export type TReportTranslationBodyDto = z.infer<typeof ReportTranslationBodySchema>;
//# sourceMappingURL=user-card.interface.d.ts.map
import z from "zod";
import { AddUserCardsFromPackSchema, BatchCreateUserCardReviewsSchema, CreateUserCardReviewSchema, CreateUserCardSchema, ListUserCardsQuerySchema, UserCardStatusSchema } from "./user-card.schema";
export type TCreateUserCardReviewSchema = z.infer<typeof CreateUserCardReviewSchema>;
export type TBatchCreateUserCardReviewsSchema = z.infer<typeof BatchCreateUserCardReviewsSchema>;
export type TUserCardStatus = z.infer<typeof UserCardStatusSchema>;
export type TCreateUserCardDto = z.infer<typeof CreateUserCardSchema>;
export type TAddUserCardsFromPackDto = z.infer<typeof AddUserCardsFromPackSchema>;
export type TListUserCardsQueryDto = z.infer<typeof ListUserCardsQuerySchema>;
//# sourceMappingURL=user-card.interface.d.ts.map
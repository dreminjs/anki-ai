import z from "zod";
import {
  AddUserCardsFromPackSchema,
  BatchCreateUserCardReviewsSchema,
  CreateUserCardReviewSchema,
  CreateUserCardSchema,
  ListUserCardsQuerySchema,
  ReportTranslationBodySchema,
  UserCardStatusSchema,
} from "./user-card.schema";
import { TLanguage, TPartOfSpeech } from "../language/language.interface";

export type TCreateUserCardReviewSchema = z.infer<
  typeof CreateUserCardReviewSchema
>;

export type TBatchCreateUserCardReviewsSchema = z.infer<
  typeof BatchCreateUserCardReviewsSchema
>;

export type TUserCardStatus = z.infer<typeof UserCardStatusSchema>;
export type TCreateUserCardDto = z.infer<typeof CreateUserCardSchema>;
export type TAddUserCardsFromPackDto = z.infer<
  typeof AddUserCardsFromPackSchema
>;
export type TListUserCardsQueryDto = z.infer<typeof ListUserCardsQuerySchema>;
export type TReportTranslationBodyDto = z.infer<
  typeof ReportTranslationBodySchema
>;

// export interface ICreateUserCardDto {
//   id?: string;
//   word?: string;
//   meaning?: string;
//   example?: string;
//   partOfSpeech?: TPartOfSpeech;
//   language?: TLanguage;
//   alternatives?: ICreateUserCardDto[];
// }

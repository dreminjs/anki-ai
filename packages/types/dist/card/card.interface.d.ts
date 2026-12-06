import z from "zod";
import { AddPackToUserCardsSchema, CreateUserCardSchema, UpdateUserCardSchema, UserCardStatusSchema } from "./card.schema";
export type TUserCardStatus = z.infer<typeof UserCardStatusSchema>;
export type TCreateUserCardDto = z.infer<typeof CreateUserCardSchema>;
export type TAddPackToUserCardsDto = z.infer<typeof AddPackToUserCardsSchema>;
export type TUpdateUserCardDto = z.infer<typeof UpdateUserCardSchema>;
//# sourceMappingURL=card.interface.d.ts.map
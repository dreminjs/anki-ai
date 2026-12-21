import { AddCardExampleSchema, AddCardItemSchema, AddCardsSchema, AddCustomCardItemSchema, AddDictionaryCardItemSchema, CheckCardCorrectnessResultSchema, CheckCardCorrectnessSchema, WordBreakdownSchema, WordCollocationSchema } from "./card.schema";
import z from "zod";
export type TCheckCardCorrectnessDto = z.infer<typeof CheckCardCorrectnessSchema>;
export type TWordCollocation = z.infer<typeof WordCollocationSchema>;
export type TWordBreakdown = z.infer<typeof WordBreakdownSchema>;
export type TCheckCardCorrectnessResultDto = z.infer<typeof CheckCardCorrectnessResultSchema>;
export type TAddCardExampleDto = z.infer<typeof AddCardExampleSchema>;
export type TAddDictionaryCardItemDto = z.infer<typeof AddDictionaryCardItemSchema>;
export type TAddCustomCardItemDto = z.infer<typeof AddCustomCardItemSchema>;
export type TAddCardItemDto = z.infer<typeof AddCardItemSchema>;
export type TAddCardsDto = z.infer<typeof AddCardsSchema>;
//# sourceMappingURL=card.interface.d.ts.map
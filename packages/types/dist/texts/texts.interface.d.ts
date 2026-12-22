import z from "zod";
import { FavoriteTextBodySchema, GenerateTextBodySchema, ReactionTextBodySchema, StorySchema, StorySlideSchema, SubmitTextQuizBodySchema, TextReactionTypeSchema } from "./texts.schema";
export type TStory = z.infer<typeof StorySchema>;
export type TStodySlide = z.infer<typeof StorySlideSchema>;
export type TTextReactionType = z.infer<typeof TextReactionTypeSchema>;
export type TSubmitTextQuizBodyDto = z.infer<typeof SubmitTextQuizBodySchema>;
export type TGenerateTextBodyDto = z.infer<typeof GenerateTextBodySchema>;
export type TFavoriteTextBodyDto = z.infer<typeof FavoriteTextBodySchema>;
export type TReactionTextBodyDto = z.infer<typeof ReactionTextBodySchema>;
//# sourceMappingURL=texts.interface.d.ts.map
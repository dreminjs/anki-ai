import z from "zod";
import { EvaluateStoryOpenAnswerBodySchema, FavoriteTextBodySchema, GenerateTextBodySchema, ListTextsQuerySchema, ReactionTextBodySchema, SetTextReactionResponseSchema, StorySchema, StorySlideSchema, SubmitTextQuizBodySchema, TextReactionCountsSchema, TextReactionTypeSchema } from "./texts.schema";
export type TStory = z.infer<typeof StorySchema>;
export type TStodySlide = z.infer<typeof StorySlideSchema>;
export type TTextReactionType = z.infer<typeof TextReactionTypeSchema>;
export type TSubmitTextQuizBodyDto = z.infer<typeof SubmitTextQuizBodySchema>;
export type TEvaluateStoryOpenAnswerBodyDto = z.infer<typeof EvaluateStoryOpenAnswerBodySchema>;
export type TGenerateTextBodyDto = z.infer<typeof GenerateTextBodySchema>;
export type TFavoriteTextBodyDto = z.infer<typeof FavoriteTextBodySchema>;
export type TReactionTextBodyDto = z.infer<typeof ReactionTextBodySchema>;
export type TTextReactionCounts = z.infer<typeof TextReactionCountsSchema>;
export type TSetTextReactionResponseDto = z.infer<typeof SetTextReactionResponseSchema>;
export type TListTextsQueryDto = z.infer<typeof ListTextsQuerySchema>;
//# sourceMappingURL=texts.interface.d.ts.map
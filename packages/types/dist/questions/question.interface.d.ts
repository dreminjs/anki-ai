import z from "zod";
import { DailyQuestionSchema, QuizQuestionSchema, QuizSchema, TextQuestionResponseSchema, TextQuestionSchema } from "..";
export type TDailyQuestion = z.infer<typeof DailyQuestionSchema>;
export type TQuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type TQuiz = z.infer<typeof QuizSchema>;
export type TTextQuestion = z.infer<typeof TextQuestionSchema>;
export type TTextQuestionResponse = z.infer<typeof TextQuestionResponseSchema>;
//# sourceMappingURL=question.interface.d.ts.map
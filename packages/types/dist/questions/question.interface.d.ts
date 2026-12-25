import z from "zod";
import { CorrectionSchema, DailyQuestionSchema, LevelEvaluationSchema, ListDailyQuestionsQuerySchema, ListUserAnswersQuerySchema, QuizQuestionSchema, QuizSchema, SubmitDailyAnswerBodySchema, TextQuestionResponseSchema, TextQuestionSchema } from "..";
export type TDailyQuestion = z.infer<typeof DailyQuestionSchema>;
export type TQuizQuestion = z.infer<typeof QuizQuestionSchema>;
export type TQuiz = z.infer<typeof QuizSchema>;
export type TTextQuestion = z.infer<typeof TextQuestionSchema>;
export type TTextQuestionResponse = z.infer<typeof TextQuestionResponseSchema>;
export type TCorrection = z.infer<typeof CorrectionSchema>;
export type TLevelEvaluation = z.infer<typeof LevelEvaluationSchema>;
export type TSubmitDailyAnswerBodyDto = z.infer<typeof SubmitDailyAnswerBodySchema>;
export type TListDailyQuestionsQueryDto = z.infer<typeof ListDailyQuestionsQuerySchema>;
export type TListUserAnswersQueryDto = z.infer<typeof ListUserAnswersQuerySchema>;
//# sourceMappingURL=question.interface.d.ts.map
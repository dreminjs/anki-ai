import type z from "zod";
import type { LevelAssessmentKindSchema, LevelAssessmentSummarySchema, LevelConfidenceSchema, ProgressChannelSchema, ProgressOverviewSchema, ProgressQuerySchema, ProgressSkillItemSchema } from "./progress.schema";
export type TProgressQueryDto = z.infer<typeof ProgressQuerySchema>;
export type TLevelConfidence = z.infer<typeof LevelConfidenceSchema>;
export type TProgressChannel = z.infer<typeof ProgressChannelSchema>;
export type TLevelAssessmentKind = z.infer<typeof LevelAssessmentKindSchema>;
export type TLevelAssessmentSummary = z.infer<typeof LevelAssessmentSummarySchema>;
export type TProgressSkillItem = z.infer<typeof ProgressSkillItemSchema>;
export type TProgressOverview = z.infer<typeof ProgressOverviewSchema>;
//# sourceMappingURL=progress.interface.d.ts.map
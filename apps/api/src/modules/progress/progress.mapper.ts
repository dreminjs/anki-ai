import type {
  TLevelAssessmentSummary,
  TProgressChannel,
  TProgressOverview,
} from 'types';
import type {
  CefrLevel,
  LevelAssessmentKind,
  LevelConfidence,
} from '../../../generated/prisma/enums.js';
import { SKILL_WEIGHTS } from './progress.constants.js';
import {
  roundOneDecimal,
  type ChannelPercents,
  type ChannelPoints,
} from './progress.helpers.js';

export interface PendingAssessmentRecord {
  id: string;
  kind: LevelAssessmentKind;
  previousLevel: CefrLevel;
  assessedCefr: CefrLevel;
  confidence: LevelConfidence;
  activeChannels: string[];
  verdictSummary: string;
  createdAt: Date;
}

export interface ProgressOverviewMapperInput {
  currentLevel: CefrLevel;
  targetLevel: CefrLevel;
  assessedLevel: CefrLevel | null;
  levelConfidence: LevelConfidence;
  isCalibrating: boolean;
  calibrationPercent: number;
  activeChannels: TProgressChannel[];
  effectivePoints: number;
  thresholdPoints: number;
  progressPercent: number;
  totalWords: number;
  reviewedWords: number;
  weeklyAddedWords: number;
  streakDays: number;
  streakFreezesLeft: number;
  points: ChannelPoints;
  dynamicWeights: ChannelPoints;
  skillPercents: ChannelPercents;
  hasWriting: boolean;
  hasReading: boolean;
  hasVocabulary: boolean;
  passedTextsCount: number;
  verdict: string;
  pendingAssessment: PendingAssessmentRecord | null;
}

export function toPendingAssessmentDto(
  assessment: PendingAssessmentRecord,
): TLevelAssessmentSummary {
  return {
    id: assessment.id,
    kind: assessment.kind,
    previousLevel: assessment.previousLevel,
    assessedCefr: assessment.assessedCefr,
    confidence: assessment.confidence,
    activeChannels: assessment.activeChannels as TProgressChannel[],
    verdictSummary: assessment.verdictSummary,
    createdAt: assessment.createdAt.toISOString(),
  };
}

export function toProgressOverviewDto(
  input: ProgressOverviewMapperInput,
): TProgressOverview {
  return {
    currentLevel: input.currentLevel,
    targetLevel: input.targetLevel,
    assessedLevel: input.assessedLevel,
    levelConfidence: input.levelConfidence,
    isCalibrating: input.isCalibrating,
    calibrationPercent: input.calibrationPercent,
    activeChannels: input.activeChannels,
    levelPoints: roundOneDecimal(input.effectivePoints),
    thresholdPoints: input.thresholdPoints,
    progressPercent: input.progressPercent,
    totalWords: input.totalWords,
    reviewedWords: input.reviewedWords,
    weeklyAddedWords: input.weeklyAddedWords,
    streakDays: input.streakDays,
    streakFreezesLeft: input.streakFreezesLeft,
    skills: {
      writing: {
        weightPercent: Math.round(input.dynamicWeights.writing * 100),
        baseWeightPercent: Math.round(SKILL_WEIGHTS.writing * 100),
        progressPercent: input.skillPercents.writing,
        points: roundOneDecimal(input.points.writing),
        isActive: input.hasWriting,
      },
      reading: {
        weightPercent: Math.round(input.dynamicWeights.reading * 100),
        baseWeightPercent: Math.round(SKILL_WEIGHTS.reading * 100),
        progressPercent: input.skillPercents.reading,
        points: roundOneDecimal(input.points.reading),
        isActive: input.hasReading,
        passedTextsCount: input.passedTextsCount,
      },
      vocabulary: {
        weightPercent: Math.round(input.dynamicWeights.vocabulary * 100),
        baseWeightPercent: Math.round(SKILL_WEIGHTS.vocabulary * 100),
        progressPercent: input.skillPercents.vocabulary,
        points: roundOneDecimal(input.points.vocabulary),
        isActive: input.hasVocabulary,
      },
    },
    verdict: input.verdict,
    pendingVerdict: input.pendingAssessment
      ? toPendingAssessmentDto(input.pendingAssessment)
      : null,
  };
}

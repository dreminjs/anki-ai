import type { CefrLevel, LevelConfidence } from '../../../generated/prisma/enums.js';
import type { TProgressChannel } from 'types';
import {
  CEFR_INDEX,
  CEFR_ORDER,
  SKILL_WEIGHTS,
} from './progress.constants.js';

export interface VocabSignalCard {
  cefrLevel: CefrLevel | null;
  reps: number;
  lapses: number;
  stability: number;
  selfMarkedKnown: boolean;
  isReviewStatus: boolean;
}

export interface ReadingSignalItem {
  level: CefrLevel;
  bestScore: number;
  failedAttempts: number;
  passed: boolean;
}

export interface BandStat {
  total: number;
  strong: number;
  successRate: number;
}

export type BandStatsMap = Partial<Record<CefrLevel, BandStat>>;

export interface ChannelEstimate {
  level: CefrLevel | null;
  bandStats: BandStatsMap;
  avgScore?: number | null;
}

export interface DynamicChannelWeights {
  writing: number;
  reading: number;
  vocabulary: number;
}

export interface CombinedLevelAssessment {
  assessedCefr: CefrLevel;
  confidence: LevelConfidence;
  activeChannels: TProgressChannel[];
  weights: DynamicChannelWeights;
  vocabEstimate: CefrLevel | null;
  readingEstimate: CefrLevel | null;
  quizAvgScore: number | null;
  bandStats: {
    vocabulary: BandStatsMap;
    reading: BandStatsMap;
  };
  verdictSummary: string;
}

/**
 * Multiplier for points relative to the user's current working level.
 */
export function getDifficultyMultiplier(
  contentLevel: CefrLevel,
  workingLevel: CefrLevel,
): number {
  const delta = CEFR_INDEX[contentLevel] - CEFR_INDEX[workingLevel];
  if (delta <= -2) return 0.25;
  if (delta === -1) return 0.5;
  if (delta === 0) return 1;
  return 1.5;
}

/**
 * Proportionally redistributes base weights across whichever channels the user
 * actually practices so unused features never stall or penalize progress.
 */
export function computeDynamicChannelWeights(
  activeChannels: readonly TProgressChannel[],
): DynamicChannelWeights {
  if (activeChannels.length === 0) {
    return {
      writing: SKILL_WEIGHTS.writing,
      reading: SKILL_WEIGHTS.reading,
      vocabulary: SKILL_WEIGHTS.vocabulary,
    };
  }

  const activeSet = new Set(activeChannels);
  const totalBase =
    (activeSet.has('writing') ? SKILL_WEIGHTS.writing : 0) +
    (activeSet.has('reading') ? SKILL_WEIGHTS.reading : 0) +
    (activeSet.has('vocabulary') ? SKILL_WEIGHTS.vocabulary : 0);

  if (totalBase <= 0) {
    return { writing: 0, reading: 0, vocabulary: 0 };
  }

  return {
    writing: activeSet.has('writing') ? SKILL_WEIGHTS.writing / totalBase : 0,
    reading: activeSet.has('reading') ? SKILL_WEIGHTS.reading / totalBase : 0,
    vocabulary: activeSet.has('vocabulary')
      ? SKILL_WEIGHTS.vocabulary / totalBase
      : 0,
  };
}

/**
 * Estimates working CEFR level from SRS cards that carry a LexemeMeaning CEFR band.
 * A band counts as mastered when success ratio >= 0.6.
 */
export function computeVocabEstimate(cards: VocabSignalCard[]): ChannelEstimate {
  const counters = new Map<CefrLevel, { total: number; strong: number }>();

  for (const card of cards) {
    if (!card.cefrLevel) continue;
    const hasSignal = card.reps > 0 || card.selfMarkedKnown || card.isReviewStatus;
    if (!hasSignal) continue;

    const entry = counters.get(card.cefrLevel) ?? { total: 0, strong: 0 };
    entry.total += 1;

    const isStrong =
      card.selfMarkedKnown ||
      card.isReviewStatus ||
      card.stability >= 3 ||
      (card.reps > 0 && card.lapses / card.reps <= 0.35);

    if (isStrong) {
      entry.strong += 1;
    }
    counters.set(card.cefrLevel, entry);
  }

  const bandStats: BandStatsMap = {};
  let highestStrongBand: CefrLevel | null = null;
  let hasAnySignal = false;

  for (const level of CEFR_ORDER) {
    const entry = counters.get(level);
    if (!entry || entry.total === 0) continue;
    hasAnySignal = true;
    const successRate = Math.round((entry.strong / entry.total) * 100) / 100;
    bandStats[level] = {
      total: entry.total,
      strong: entry.strong,
      successRate,
    };
    if (successRate >= 0.6) {
      highestStrongBand = level;
    }
  }

  if (!hasAnySignal) {
    return { level: null, bandStats };
  }

  if (highestStrongBand) {
    return { level: highestStrongBand, bandStats };
  }

  // User struggled across attempted bands: pick one step below the lowest attempted band
  const lowestAttempted = CEFR_ORDER.find((level) => bandStats[level]);
  if (!lowestAttempted) {
    return { level: null, bandStats };
  }
  const fallbackIndex = Math.max(0, CEFR_INDEX[lowestAttempted] - 1);
  return { level: CEFR_ORDER[fallbackIndex], bandStats };
}

/**
 * Estimates working CEFR level from reading quizzes grouped by Text.level.
 */
export function computeReadingEstimate(
  items: ReadingSignalItem[],
): ChannelEstimate {
  if (items.length === 0) {
    return { level: null, bandStats: {}, avgScore: null };
  }

  const counters = new Map<
    CefrLevel,
    { total: number; strong: number; scoreSum: number }
  >();
  let totalScore = 0;

  for (const item of items) {
    const entry = counters.get(item.level) ?? {
      total: 0,
      strong: 0,
      scoreSum: 0,
    };
    entry.total += 1;
    entry.scoreSum += item.bestScore;
    totalScore += item.bestScore;
    if (item.passed || item.bestScore >= 0.75) {
      entry.strong += 1;
    }
    counters.set(item.level, entry);
  }

  const bandStats: BandStatsMap = {};
  let highestPassedBand: CefrLevel | null = null;

  for (const level of CEFR_ORDER) {
    const entry = counters.get(level);
    if (!entry || entry.total === 0) continue;
    const successRate = Math.round((entry.strong / entry.total) * 100) / 100;
    bandStats[level] = {
      total: entry.total,
      strong: entry.strong,
      successRate,
    };
    if (successRate >= 0.65 || entry.scoreSum / entry.total >= 0.75) {
      highestPassedBand = level;
    }
  }

  const avgScore = Math.round((totalScore / items.length) * 100) / 100;

  if (highestPassedBand) {
    return { level: highestPassedBand, bandStats, avgScore };
  }

  const lowestAttempted = CEFR_ORDER.find((level) => bandStats[level]);
  if (!lowestAttempted) {
    return { level: null, bandStats, avgScore };
  }
  const fallbackIndex = Math.max(0, CEFR_INDEX[lowestAttempted] - 1);
  return { level: CEFR_ORDER[fallbackIndex], bandStats, avgScore };
}

/**
 * Combines active channel estimates using dynamically normalized weights.
 * Writing is optional: if absent, reading + vocabulary drive the result with 0 LLM cost.
 */
export function combineLevelSignals(params: {
  fallbackLevel: CefrLevel;
  previousLevel: CefrLevel;
  vocabCards: VocabSignalCard[];
  readingItems: ReadingSignalItem[];
  writingEstimate?: CefrLevel | null;
  writingVerdictSummary?: string | null;
  allowDowngrade: boolean;
}): CombinedLevelAssessment {
  const vocab = computeVocabEstimate(params.vocabCards);
  const reading = computeReadingEstimate(params.readingItems);
  const writingLevel = params.writingEstimate ?? null;

  const activeChannels: TProgressChannel[] = [];
  if (writingLevel) activeChannels.push('writing');
  if (reading.level) activeChannels.push('reading');
  if (vocab.level) activeChannels.push('vocabulary');

  const weights = computeDynamicChannelWeights(activeChannels);

  let rawIndex = CEFR_INDEX[params.fallbackLevel];
  if (activeChannels.length > 0) {
    const weightedSum =
      (writingLevel ? CEFR_INDEX[writingLevel] * weights.writing : 0) +
      (reading.level ? CEFR_INDEX[reading.level] * weights.reading : 0) +
      (vocab.level ? CEFR_INDEX[vocab.level] * weights.vocabulary : 0);
    rawIndex = Math.round(weightedSum);
  }

  const clampedIndex = Math.max(0, Math.min(CEFR_ORDER.length - 1, rawIndex));
  let assessedCefr = CEFR_ORDER[clampedIndex];

  // After a level is CONFIRMED, protect the user from accidental automatic drops.
  if (
    !params.allowDowngrade &&
    CEFR_INDEX[assessedCefr] < CEFR_INDEX[params.previousLevel]
  ) {
    assessedCefr = params.previousLevel;
  }

  const confidence: LevelConfidence =
    activeChannels.length >= 2 ? 'CONFIRMED' : 'PROVISIONAL';

  const verdictSummary =
    params.writingVerdictSummary?.trim() ||
    buildDeterministicVerdict({
      previousLevel: params.previousLevel,
      assessedCefr,
      activeChannels,
    });

  return {
    assessedCefr,
    confidence,
    activeChannels,
    weights,
    vocabEstimate: vocab.level,
    readingEstimate: reading.level,
    quizAvgScore: reading.avgScore ?? null,
    bandStats: {
      vocabulary: vocab.bandStats,
      reading: reading.bandStats,
    },
    verdictSummary,
  };
}

export function buildDeterministicVerdict(params: {
  previousLevel: CefrLevel;
  assessedCefr: CefrLevel;
  activeChannels: readonly TProgressChannel[];
}): string {
  const channelLabels: Record<TProgressChannel, string> = {
    writing: 'письменные ответы',
    reading: 'чтение и квизы',
    vocabulary: 'словарь',
  };
  const used =
    params.activeChannels.length > 0
      ? params.activeChannels.map((channel) => channelLabels[channel]).join(', ')
      : 'первые практики';

  if (CEFR_INDEX[params.assessedCefr] < CEFR_INDEX[params.previousLevel]) {
    return `По твоим реальным практикам (${used}) сейчас комфортнее идти с уровня ${params.assessedCefr}. Все накопленные очки сохранены — мы просто подстроили сложность и шкалу под тебя.`;
  }

  if (CEFR_INDEX[params.assessedCefr] > CEFR_INDEX[params.previousLevel]) {
    return `Отличный старт! По твоим практикам (${used}) ты уверенно тянешь ${params.assessedCefr} — обновляем рабочий уровень.`;
  }

  return `Ориентировочный уровень ${params.assessedCefr} хорошо совпадает с твоими практиками (${used}). Продолжай в своём темпе — если захочешь, калибровку всегда можно сбросить в Аналитике.`;
}

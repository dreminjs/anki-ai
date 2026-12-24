import type { TProgressChannel } from 'types';
import {
  CefrLevel,
  LevelConfidence,
  LevelEventType,
} from '../../../generated/prisma/enums.js';
import { DEFAULT_CALIBRATION_TARGET } from './progress.constants.js';

export interface ChannelPoints {
  writing: number;
  reading: number;
  vocabulary: number;
}

export interface ChannelPercents {
  writing: number;
  reading: number;
  vocabulary: number;
}

export function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function calculateCalibrationPercent(
  isCalibrating: boolean,
  completed: number,
  target: number,
): number {
  if (!isCalibrating) {
    return 100;
  }

  const safeTarget = Math.max(1, target || DEFAULT_CALIBRATION_TARGET);
  return Math.min(100, Math.round((completed / safeTarget) * 100));
}

export function aggregateLevelEventPoints(
  events: ReadonlyArray<{ type: LevelEventType; points: number }>,
): ChannelPoints {
  const totals: ChannelPoints = {
    writing: 0,
    reading: 0,
    vocabulary: 0,
  };

  for (const event of events) {
    if (
      event.type === LevelEventType.WORD_USED_IN_WRITING ||
      event.type === LevelEventType.WRITTEN_ANSWER
    ) {
      totals.writing += event.points;
    } else if (event.type === LevelEventType.QUIZ_PASSED) {
      totals.reading += event.points;
    } else if (event.type === LevelEventType.WORD_GRADUATED) {
      totals.vocabulary += event.points;
    }
  }

  return totals;
}

export function resolveActiveChannels(params: {
  points: ChannelPoints;
  writingCount: number;
  passedTextsCount: number;
  totalWords: number;
}): {
  activeChannels: TProgressChannel[];
  hasWriting: boolean;
  hasReading: boolean;
  hasVocabulary: boolean;
} {
  const hasWriting = params.points.writing > 0 || params.writingCount > 0;
  const hasReading = params.points.reading > 0 || params.passedTextsCount > 0;
  const hasVocabulary = params.totalWords > 0 || params.points.vocabulary > 0;

  const activeChannels: TProgressChannel[] = [];
  if (hasWriting) activeChannels.push('writing');
  if (hasReading) activeChannels.push('reading');
  if (hasVocabulary) activeChannels.push('vocabulary');

  return { activeChannels, hasWriting, hasReading, hasVocabulary };
}

export function calculateSkillPercents(params: {
  points: ChannelPoints;
  dynamicWeights: ChannelPoints;
  threshold: number;
  hasWriting: boolean;
  hasReading: boolean;
  passedTextsCount: number;
  totalWords: number;
  reviewedWords: number;
}): ChannelPercents {
  const writingTarget =
    params.threshold * Math.max(0.01, params.dynamicWeights.writing);
  const readingTarget =
    params.threshold * Math.max(0.01, params.dynamicWeights.reading);
  const vocabTarget =
    params.threshold * Math.max(0.01, params.dynamicWeights.vocabulary);

  const writing = params.hasWriting
    ? Math.min(
        100,
        Math.round((params.points.writing / Math.max(1, writingTarget)) * 100),
      )
    : 0;

  const reading = params.hasReading
    ? Math.min(
        100,
        Math.round(
          ((params.points.reading + params.passedTextsCount * 2) /
            Math.max(1, readingTarget)) *
            100,
        ),
      )
    : 0;

  const vocabulary =
    params.totalWords > 0
      ? Math.min(
          100,
          Math.round(
            Math.max(
              (params.reviewedWords / params.totalWords) * 100,
              (params.points.vocabulary / Math.max(1, vocabTarget)) * 100,
            ),
          ),
        )
      : 0;

  return { writing, reading, vocabulary };
}

export function computeStreakDays(
  dates: readonly Date[],
  storedStreak: number,
): number {
  if (dates.length === 0) return storedStreak;

  const activeDays = new Set(
    dates.map((date) => date.toISOString().slice(0, 10)),
  );

  const today = new Date();
  const todayKey = today.toISOString().slice(0, 10);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
  const yesterdayKey = yesterday.toISOString().slice(0, 10);

  if (!activeDays.has(todayKey) && !activeDays.has(yesterdayKey)) {
    return 0;
  }

  let streak = 0;
  const cursor = activeDays.has(todayKey) ? new Date(today) : yesterday;

  while (activeDays.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return Math.max(streak, storedStreak);
}

export function buildProgressVerdict(params: {
  isCalibrating: boolean;
  levelConfidence: LevelConfidence;
  activeChannels: readonly TProgressChannel[];
  totalWords: number;
  currentLevel: CefrLevel;
  targetLevel: CefrLevel;
}): string {
  if (params.isCalibrating) {
    return 'Уровень сейчас мягко калибруется в фоне по твоим реальным практикам — просто занимайся так, как удобно.';
  }
  if (params.totalWords === 0 && params.activeChannels.length === 0) {
    return 'Добавь первые слова или открой историю, чтобы мы точнее подстраивали сложность.';
  }
  if (params.levelConfidence === LevelConfidence.PROVISIONAL) {
    return `Ориентировочный уровень ${params.currentLevel} рассчитан по тем практикам, которыми ты пользуешься. Если захочешь — калибровку всегда можно сбросить выше.`;
  }
  return `Отличный темп! Ориентир ${params.currentLevel} → ${params.targetLevel} обновляется по твоей живой практике.`;
}

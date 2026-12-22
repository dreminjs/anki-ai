import type { CefrLevel } from '../../../generated/prisma/enums.js';

export const CEFR_ORDER: readonly CefrLevel[] = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

export const CEFR_INDEX: Record<CefrLevel, number> = {
  A1: 0,
  A2: 1,
  B1: 2,
  B2: 3,
  C1: 4,
  C2: 5,
};

export const NEXT_LEVEL_MAP: Record<CefrLevel, CefrLevel> = {
  A1: 'A2',
  A2: 'B1',
  B1: 'B2',
  B2: 'C1',
  C1: 'C2',
  C2: 'C2',
};

export const LEVEL_POINT_THRESHOLDS: Record<CefrLevel, number> = {
  A1: 280,
  A2: 560,
  B1: 1100,
  B2: 2200,
  C1: 3600,
  C2: 3600,
};

export const SKILL_WEIGHTS = {
  writing: 0.5,
  reading: 0.35,
  vocabulary: 0.15,
} as const;

export const DEFAULT_CALIBRATION_TARGET = 5;
export const DAILY_POINTS_CAP = 40;
export const PROGRESS_RULE_VERSION = 2;

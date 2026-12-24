import type { TTextReactionCounts } from 'types';
import type {
  CefrLevel,
  TextReactionType,
} from '../../../generated/prisma/enums.js';
import type { TextProgress } from '../../../generated/prisma/client.js';

export type TextReactionCounts = TTextReactionCounts;

export interface PublicText {
  id: string;
  dbId: string;
  title: string;
  teaser: string;
  topic: string;
  languageCode: string;
  level: CefrLevel;
  readingMinutes: number;
  coverUrl: string | null;
  isDaily: boolean;
  viewsCount: number;
  unknownWords: string[];
  isFavorite: boolean;
  reaction: TextReactionType | null;
  reactionCounts: TextReactionCounts;
  progress: TextProgress | null;
}

export interface TextWithSummaryRelations {
  id: string;
  slug: string;
  title: string;
  teaser: string;
  topic: string;
  languageCode: string;
  level: CefrLevel;
  readingMinutes: number;
  coverUrl: string | null;
  isDaily: boolean;
  viewsCount: number;
  words: Array<{ word: string }>;
  progresses: TextProgress[];
}

export function createEmptyReactionCounts(): TextReactionCounts {
  return {
    LOVE: 0,
    USEFUL: 0,
    TOO_EASY: 0,
    TOO_HARD: 0,
  };
}

export function toPublicText(
  text: TextWithSummaryRelations,
  reactionCounts?: TextReactionCounts,
): PublicText {
  const progress = text.progresses[0] ?? null;

  return {
    id: text.slug,
    dbId: text.id,
    title: text.title,
    teaser: text.teaser,
    topic: text.topic,
    languageCode: text.languageCode,
    level: text.level,
    readingMinutes: text.readingMinutes,
    coverUrl: text.coverUrl,
    isDaily: text.isDaily,
    viewsCount: text.viewsCount,
    unknownWords: text.words.map((item) => item.word),
    isFavorite: Boolean(progress?.isFavorite),
    reaction: progress?.reaction ?? null,
    reactionCounts: reactionCounts ?? createEmptyReactionCounts(),
    progress,
  };
}

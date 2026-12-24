import type { TLevelEvaluation, TPartOfSpeech } from 'types';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';

export type StoryLevelFilter = 'ALL' | 'FAVORITES' | OnboardingCefrLevel;

export type StoryReactionType = 'LOVE' | 'USEFUL' | 'TOO_EASY' | 'TOO_HARD';

export type StoryReactionCounts = Record<StoryReactionType, number>;

export type StoryCheckMode = 'quiz' | 'write';

export type StoryReaderPhase = 'reading' | 'choose' | StoryCheckMode | 'result';

export type StorySkill = 'reading' | 'writing';

export interface StoryGlossaryEntry {
  word: string;
  lemma: string;
  translation: string;
  partOfSpeech?: TPartOfSpeech;
  explanation: string;
  example: string;
}

export interface StoryQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StoryOpenPrompt {
  question: string;
  targetWords: string[];
  minWords: number;
}

export interface StoryProgressSummary {
  status: 'UNREAD' | 'PASSED';
  bestScore?: number;
  passedAt?: string | null;
}

export interface StoryItem {
  id: string;
  title: string;
  teaser: string;
  topic: string;
  languageCode: string;
  level: OnboardingCefrLevel;
  readingMinutes: number;
  coverUrl?: string | null;
  isDaily?: boolean;
  unknownWords: string[];
  paragraphs: string[];
  glossary: Record<string, StoryGlossaryEntry>;
  quiz: StoryQuizQuestion[];
  openPrompt: StoryOpenPrompt;
  isFavorite?: boolean;
  reaction?: StoryReactionType | null;
  reactionCounts?: StoryReactionCounts;
  progress?: StoryProgressSummary | null;
}

export interface OpenAnswerEvaluation {
  wordCount: number;
  usedWords: string[];
  meetsMinimum: boolean;
  gain: number;
  maxGain: number;
}

export interface StoryAnswerFeedback {
  tier: 'native' | 'strong' | 'good';
  answerText: string;
  usedWords: string[];
  missingTargetWords: string[];
  hasLowercaseI: boolean;
  needsCapitalStart: boolean;
  needsEndPunctuation: boolean;
  aiEvaluation?: TLevelEvaluation;
}

export interface StorySkillResult {
  mode: StoryCheckMode;
  skill: StorySkill;
  gain: number;
  maxGain: number;
  correctCount?: number;
  totalCount?: number;
  wordCount?: number;
  usedWords?: string[];
  feedback?: StoryAnswerFeedback;
}

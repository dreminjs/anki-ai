import type { TPartOfSpeech } from 'types';
import type { OnboardingCefrLevel } from '../../user/models/user.interface';

export type StoryLevelFilter = 'ALL' | OnboardingCefrLevel;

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
}

export interface OpenAnswerEvaluation {
  wordCount: number;
  usedWords: string[];
  meetsMinimum: boolean;
  gain: number;
  maxGain: number;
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
}

import type { OnboardingCefrLevel } from '../../user/models/user.interface';

export type MascotAnimationPhase = 'idle' | 'erasing' | 'writing';

export type WordsSessionStatus = 'pending' | 'completed';

export type HomeTabId = 'today' | 'read' | 'words' | 'practice';

export type LevelConfidence = 'UNVERIFIED' | 'PROVISIONAL' | 'CONFIRMED';

export interface LevelProgressSummary {
  currentLevel: OnboardingCefrLevel;
  targetLevel: OnboardingCefrLevel;
  levelConfidence?: LevelConfidence;
  progressPercent: number;
  totalWords: number;
  weeklyAddedWords: number;
  streakDays: number;
}

export interface DailyQuestionItem {
  id: string;
  question: string;
  level: OnboardingCefrLevel;
}

export interface TodayWordsSession {
  status: WordsSessionStatus;
  reviewCount: number;
  newCount: number;
  recalledCount: number;
  totalTodayCount: number;
  estimatedMinutes: number;
  previewWords: string[];
}

export interface DailyStoryPreview {
  id: string;
  title: string;
  teaser: string;
  readingMinutes: number;
  level: OnboardingCefrLevel;
  coverUrl?: string | null;
  unknownWords: string[];
}

export interface HomeOverviewData {
  userInitial: string;
  userName: string;
  isSampleData: boolean;
  levelProgress: LevelProgressSummary;
  initialQuestions: DailyQuestionItem[];
  wordsSession: TodayWordsSession;
  dailyStory: DailyStoryPreview | null;
}

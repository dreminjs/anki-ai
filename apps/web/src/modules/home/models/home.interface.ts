import type { OnboardingCefrLevel } from '../../user/models/user.interface';

export type MascotAnimationPhase = 'idle' | 'erasing' | 'writing';

export type WordsSessionStatus = 'pending' | 'completed';

export type HomeTabId = 'today' | 'read' | 'words' | 'practice';

export type LevelConfidence = 'UNVERIFIED' | 'PROVISIONAL' | 'CONFIRMED';

export type ProgressChannel = 'writing' | 'reading' | 'vocabulary';

export interface PendingLevelVerdict {
  id: string;
  kind: 'INITIAL_CALIBRATION' | 'PERIODIC_CHECKPOINT' | 'LEVEL_UP_CHECK';
  previousLevel: OnboardingCefrLevel;
  assessedCefr: OnboardingCefrLevel;
  confidence: LevelConfidence;
  activeChannels: ProgressChannel[];
  verdictSummary: string;
  createdAt: string;
}

export interface LevelProgressSummary {
  currentLevel: OnboardingCefrLevel;
  targetLevel: OnboardingCefrLevel;
  levelConfidence?: LevelConfidence;
  isCalibrating?: boolean;
  calibrationPercent?: number;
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
  pendingVerdict: PendingLevelVerdict | null;
  initialQuestions: DailyQuestionItem[];
  wordsSession: TodayWordsSession;
  dailyStory: DailyStoryPreview | null;
}

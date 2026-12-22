import type { OnboardingCefrLevel } from '../../user/models/user.interface';
import type {
  DailyQuestionItem,
  HomeOverviewData,
} from '../models/home.interface';

const NEXT_LEVEL_MAP: Record<OnboardingCefrLevel, OnboardingCefrLevel> = {
  A1: 'A2',
  A2: 'B1',
  B1: 'B2',
  B2: 'C1',
  C1: 'C2',
  C2: 'C2',
};

export function getTargetCefrLevel(
  current: OnboardingCefrLevel,
): OnboardingCefrLevel {
  return NEXT_LEVEL_MAP[current];
}

export const PREFETCHED_DAILY_QUESTIONS: DailyQuestionItem[] = [
  {
    id: 'q-lazy-sunday',
    level: 'B1',
    question:
      'What’s your ideal lazy Sunday morning — coffee out or staying in?',
  },
  {
    id: 'q-morning-drink',
    level: 'B1',
    question:
      'Are you a strict morning coffee person, or could you easily switch to tea?',
  },
  {
    id: 'q-work-noise',
    level: 'B1',
    question:
      'Do you focus better in a buzzing café or in complete silence at home?',
  },
  {
    id: 'q-small-purchase',
    level: 'B2',
    question:
      'What’s a small everyday purchase that genuinely improved your routine?',
  },
  {
    id: 'q-rewatch-movie',
    level: 'B1',
    question:
      'What movie or series could you rewatch anytime without getting bored?',
  },
  {
    id: 'q-cooking-mood',
    level: 'B1',
    question:
      'After a long day, is cooking dinner relaxing for you or just another chore?',
  },
];

export const SAMPLE_HOME_OVERVIEW: HomeOverviewData = {
  userInitial: 'А',
  userName: 'Андрей',
  isSampleData: true,
  levelProgress: {
    currentLevel: 'B1',
    targetLevel: 'B2',
    isCalibrating: false,
    progressPercent: 68,
    totalWords: 491,
    weeklyAddedWords: 14,
    streakDays: 12,
  },
  pendingVerdict: null,
  initialQuestions: PREFETCHED_DAILY_QUESTIONS,
  wordsSession: {
    status: 'pending',
    reviewCount: 12,
    newCount: 5,
    recalledCount: 17,
    totalTodayCount: 17,
    estimatedMinutes: 3,
    previewWords: [
      'trade-off',
      'figure out',
      'reluctant',
      'subtle',
      'overwhelmed',
      'keep up',
    ],
  },
  dailyStory: {
    id: 'story-small-habits',
    title: 'Why Small Habits Beat Big Goals Every Time',
    teaser:
      'Most people wait for motivation to strike, but tiny daily adjustments reshape how you act without draining willpower.',
    readingMinutes: 2,
    level: 'B2',
    coverUrl: '/stories/small-habits.jpg',
    unknownWords: [
      'friction',
      'cue',
      'compound',
      'inevitable',
      'effortless',
      'momentum',
      'trigger',
    ],
  },
};

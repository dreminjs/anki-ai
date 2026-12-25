export interface AnswerCorrection {
  before: string;
  after: string;
  note: string;
}

export interface AnswerFeedback {
  summary: string;
  corrections: AnswerCorrection[];
  nativeRewrite: string;
  praisedPhrases: string[];
}

export type AnswerReviewStatus = 'PENDING' | 'READY' | 'FAILED';

export interface PracticeAnswerItem {
  id: string;
  questionId: string;
  questionText: string;
  level: string;
  answer: string;
  wordCount: number;
  status: AnswerReviewStatus;
  feedback: AnswerFeedback | null;
  createdAt: string;
}

export interface PracticeAnswersPage {
  items: PracticeAnswerItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface PracticeQuestionItem {
  id: string;
  dbId?: string;
  question: string;
  level: string;
  languageCode?: string;
  starterHint?: string | null;
}

export interface PracticeQuestionsPage {
  items: PracticeQuestionItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface PracticeRouteState {
  questionId?: string;
  autoVoice?: boolean;
}

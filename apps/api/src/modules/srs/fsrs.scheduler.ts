import { Injectable } from '@nestjs/common';
import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating,
  State,
  type Card as FsrsCard,
  type Grade,
} from 'ts-fsrs';
import { CardState } from '../../../generated/prisma/enums.js';
import type { SrsGrade } from './srs.types.js';

export interface SchedulableUserCard {
  state: CardState;
  due: Date | null;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReview: Date | null;
}

export interface FsrsScheduleUpdate {
  state: CardState;
  due: Date;
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReview: Date;
}

const PRISMA_TO_FSRS_STATE: Record<CardState, State> = {
  NEW: State.New,
  LEARNING: State.Learning,
  REVIEW: State.Review,
  RELEARNING: State.Relearning,
};

const FSRS_TO_PRISMA_STATE: Record<State, CardState> = {
  [State.New]: CardState.NEW,
  [State.Learning]: CardState.LEARNING,
  [State.Review]: CardState.REVIEW,
  [State.Relearning]: CardState.RELEARNING,
};

export function numericGradeToFsrsRating(grade: SrsGrade): Grade {
  switch (grade) {
    case 1:
      return Rating.Again;
    case 2:
      return Rating.Hard;
    case 3:
      return Rating.Good;
    case 4:
      return Rating.Easy;
  }
}

@Injectable()
export class FsrsScheduler {
  private readonly scheduler = fsrs(
    generatorParameters({
      request_retention: 0.9,
      enable_fuzz: true,
    }),
  );

  toFsrsCard(card: SchedulableUserCard, now: Date): FsrsCard {
    if (card.reps === 0 && card.state === CardState.NEW) {
      return createEmptyCard(now);
    }

    return {
      due: card.due ?? now,
      stability: card.stability,
      difficulty: card.difficulty,
      scheduled_days: card.scheduledDays,
      reps: card.reps,
      lapses: card.lapses,
      learning_steps: 0,
      state: PRISMA_TO_FSRS_STATE[card.state],
      last_review: card.lastReview ?? undefined,
    };
  }

  schedule(
    card: SchedulableUserCard,
    grade: SrsGrade,
    now = new Date(),
  ): FsrsScheduleUpdate {
    const fsrsCard = this.toFsrsCard(card, now);
    const rating = numericGradeToFsrsRating(grade);
    const result = this.scheduler.next(fsrsCard, now, rating);
    const nextCard = result.card;
    const elapsedDays = card.lastReview
      ? Math.max(
          0,
          Math.floor(
            (now.getTime() - card.lastReview.getTime()) / (24 * 60 * 60 * 1000),
          ),
        )
      : 0;

    return {
      state: FSRS_TO_PRISMA_STATE[nextCard.state],
      due: nextCard.due,
      stability: nextCard.stability,
      difficulty: nextCard.difficulty,
      elapsedDays,
      scheduledDays: nextCard.scheduled_days,
      reps: nextCard.reps,
      lapses: nextCard.lapses,
      lastReview: now,
    };
  }

  getRetrievability(card: SchedulableUserCard, now = new Date()): number {
    if (card.reps === 0 || !card.lastReview || card.stability <= 0) {
      return 0;
    }

    const fsrsCard = this.toFsrsCard(card, now);
    const raw = this.scheduler.retrievability(fsrsCard, now);
    return typeof raw === 'number' && Number.isFinite(raw) ? raw : 0;
  }
}

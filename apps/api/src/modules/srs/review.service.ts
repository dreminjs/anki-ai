import { forwardRef, Inject, Injectable } from '@nestjs/common';
import {
  CardState,
  InputCardKind,
  SwipeDirection,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProgressService } from '../progress/progress.service.js';
import { FsrsScheduler } from './fsrs.scheduler.js';
import { GradingService, type SwipeDir } from './grading.service.js';
import type { SrsGrade } from './srs.types.js';

const LEARNED_STABILITY_DAYS = 21;
const KNOWN_VERIFY_DELAY_DAYS = 4;

export interface SubmitSwipeInput {
  userId: string;
  userCardId: string;
  swipeDir: SwipeDir;
  answerMs: number | null | undefined;
  clientEventId?: string;
}

@Injectable()
export class ReviewService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scheduler: FsrsScheduler,
    private readonly gradingService: GradingService,
    @Inject(forwardRef(() => ProgressService))
    private readonly progressService: ProgressService,
  ) {}

  async submitSwipe(input: SubmitSwipeInput) {
    if (input.clientEventId) {
      const existingReview = await this.prisma.cardReview.findUnique({
        where: { clientEventId: input.clientEventId },
        include: { userCard: true },
      });
      if (existingReview && existingReview.userId === input.userId) {
        return {
          review: existingReview,
          userCard: existingReview.userCard,
          grade: existingReview.grade as SrsGrade,
          duplicate: true,
        };
      }
    }

    const card = await this.prisma.userCard.findFirst({
      where: {
        id: input.userCardId,
        userLanguage: { userId: input.userId },
      },
    });

    if (!card) {
      throw new NotFoundError('UserCard');
    }

    const recentReviews = await this.prisma.cardReview.findMany({
      where: {
        userId: input.userId,
        swipeDir: SwipeDirection.RIGHT,
        answerMs: { not: null },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
      select: { answerMs: true },
    });

    const recentRightAnswerMs = recentReviews
      .map((item) => item.answerMs)
      .filter((value): value is number => value !== null);

    const grade = this.gradingService.gradeFromSwipe({
      swipeDir: input.swipeDir,
      answerMs: input.answerMs,
      recentRightAnswerMs,
    });

    const now = new Date();
    const schedule = this.scheduler.schedule(card, grade, now);

    const isSameDay =
      card.lastSuccessDay !== null &&
      card.lastSuccessDay.toISOString().slice(0, 10) ===
        now.toISOString().slice(0, 10);

    const nextSuccessDays =
      grade === 1
        ? 0
        : isSameDay
          ? card.successDays
          : card.successDays + 1;

    const nextStatus =
      grade === 1
        ? UserCardStatus.LEARNING
        : schedule.stability >= LEARNED_STABILITY_DAYS ||
            schedule.state === CardState.REVIEW
          ? UserCardStatus.REVIEW
          : UserCardStatus.LEARNING;

    const [review, updatedCard] = await this.prisma.$transaction([
      this.prisma.cardReview.create({
        data: {
          userId: input.userId,
          userCardId: card.id,
          grade,
          inputKind: InputCardKind.SWIPE,
          swipeDir:
            input.swipeDir === 'RIGHT'
              ? SwipeDirection.RIGHT
              : SwipeDirection.LEFT,
          answerMs:
            input.answerMs != null && Number.isFinite(input.answerMs)
              ? Math.max(0, Math.round(input.answerMs))
              : null,
          clientEventId: input.clientEventId ?? null,
          ruleVersion: this.gradingService.ruleVersion,
        },
      }),
      this.prisma.userCard.update({
        where: { id: card.id },
        data: {
          ...schedule,
          status: nextStatus,
          successDays: nextSuccessDays,
          introducedAt: card.introducedAt ?? now,
          ...(grade >= 2 ? { lastSuccessDay: now } : {}),
          ...(card.selfMarkedKnown && !card.knownVerifiedAt
            ? {
                knownVerifiedAt: now,
                ...(grade === 1 ? { selfMarkedKnown: false } : {}),
              }
            : {}),
        },
      }),
    ]);

    return {
      review,
      userCard: updatedCard,
      grade,
      duplicate: false,
    };
  }

  async submitBatch(
    userId: string,
    items: Omit<SubmitSwipeInput, 'userId'>[],
  ) {
    if (items.length === 0) {
      return { processedCount: 0, duplicateCount: 0, results: [] };
    }

    const clientEventIds = items
      .map((item) => item.clientEventId)
      .filter((id): id is string => Boolean(id));
    const userCardIds = Array.from(new Set(items.map((item) => item.userCardId)));

    const existingReviewsPromise =
      clientEventIds.length > 0
        ? this.prisma.cardReview.findMany({
            where: { clientEventId: { in: clientEventIds } },
            select: { clientEventId: true, userId: true, grade: true },
          })
        : Promise.resolve([]);

    const cardsPromise = this.prisma.userCard.findMany({
      where: {
        id: { in: userCardIds },
        userLanguage: { userId },
      },
    });

    const recentReviewsPromise = this.prisma.cardReview.findMany({
      where: {
        userId,
        swipeDir: SwipeDirection.RIGHT,
        answerMs: { not: null },
      },
      orderBy: { createdAt: 'desc' },
      take: 60,
      select: { answerMs: true },
    });

    const [existingReviews, cards, recentReviews] = await Promise.all([
      existingReviewsPromise,
      cardsPromise,
      recentReviewsPromise,
    ]);

    const existingEventMap = new Map(
      existingReviews
        .filter((row) => row.clientEventId && row.userId === userId)
        .map((row) => [row.clientEventId!, row.grade as SrsGrade]),
    );

    const cardMap = new Map(cards.map((card) => [card.id, { ...card }]));
    const recentRightAnswerMs = recentReviews
      .map((item) => item.answerMs)
      .filter((value): value is number => value !== null);

    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const seenInBatch = new Set<string>();
    const dirtyCardIds = new Set<string>();
    const reviewCreates: Array<{
      userId: string;
      userCardId: string;
      grade: number;
      inputKind: InputCardKind;
      swipeDir: SwipeDirection;
      answerMs: number | null;
      clientEventId: string | null;
      ruleVersion: number;
    }> = [];
    const results: Array<{
      userCardId: string;
      grade: SrsGrade;
      duplicate: boolean;
    }> = [];
    let duplicateCount = 0;

    for (const item of items) {
      if (item.clientEventId) {
        const existingGrade = existingEventMap.get(item.clientEventId);
        if (existingGrade !== undefined) {
          duplicateCount += 1;
          results.push({
            userCardId: item.userCardId,
            grade: existingGrade,
            duplicate: true,
          });
          continue;
        }
        if (seenInBatch.has(item.clientEventId)) {
          duplicateCount += 1;
          continue;
        }
        seenInBatch.add(item.clientEventId);
      }

      const card = cardMap.get(item.userCardId);
      if (!card) {
        continue;
      }

      const normalizedAnswerMs =
        item.answerMs != null && Number.isFinite(item.answerMs)
          ? Math.max(0, Math.round(item.answerMs))
          : null;

      const grade = this.gradingService.gradeFromSwipe({
        swipeDir: item.swipeDir,
        answerMs: normalizedAnswerMs,
        recentRightAnswerMs,
      });

      if (item.swipeDir === 'RIGHT' && normalizedAnswerMs !== null) {
        recentRightAnswerMs.unshift(normalizedAnswerMs);
        if (recentRightAnswerMs.length > 60) {
          recentRightAnswerMs.pop();
        }
      }

      const schedule = this.scheduler.schedule(card, grade, now);
      const isSameDay =
        card.lastSuccessDay !== null &&
        card.lastSuccessDay.toISOString().slice(0, 10) === todayKey;
      const nextSuccessDays =
        grade === 1
          ? 0
          : isSameDay
            ? card.successDays
            : card.successDays + 1;
      const nextStatus =
        grade === 1
          ? UserCardStatus.LEARNING
          : schedule.stability >= LEARNED_STABILITY_DAYS ||
              schedule.state === CardState.REVIEW
            ? UserCardStatus.REVIEW
            : UserCardStatus.LEARNING;

      reviewCreates.push({
        userId,
        userCardId: card.id,
        grade,
        inputKind: InputCardKind.SWIPE,
        swipeDir:
          item.swipeDir === 'RIGHT'
            ? SwipeDirection.RIGHT
            : SwipeDirection.LEFT,
        answerMs: normalizedAnswerMs,
        clientEventId: item.clientEventId ?? null,
        ruleVersion: this.gradingService.ruleVersion,
      });

      const nextCardState = {
        ...card,
        ...schedule,
        status: nextStatus,
        successDays: nextSuccessDays,
        introducedAt: card.introducedAt ?? now,
        lastSuccessDay: grade >= 2 ? now : card.lastSuccessDay,
        ...(card.selfMarkedKnown && !card.knownVerifiedAt
          ? {
              knownVerifiedAt: now,
              ...(grade === 1 ? { selfMarkedKnown: false } : {}),
            }
          : {}),
      };

      cardMap.set(card.id, nextCardState);
      dirtyCardIds.add(card.id);
      results.push({
        userCardId: card.id,
        grade,
        duplicate: false,
      });
    }

    if (reviewCreates.length > 0) {
      const cardUpdates = Array.from(dirtyCardIds).map((cardId) => {
        const nextCard = cardMap.get(cardId)!;
        return this.prisma.userCard.update({
          where: { id: cardId },
          data: {
            state: nextCard.state,
            difficulty: nextCard.difficulty,
            stability: nextCard.stability,
            reps: nextCard.reps,
            lapses: nextCard.lapses,
            scheduledDays: nextCard.scheduledDays,
            due: nextCard.due,
            lastReview: nextCard.lastReview,
            elapsedDays: nextCard.elapsedDays,
            status: nextCard.status,
            successDays: nextCard.successDays,
            introducedAt: nextCard.introducedAt,
            lastSuccessDay: nextCard.lastSuccessDay,
            knownVerifiedAt: nextCard.knownVerifiedAt,
            selfMarkedKnown: nextCard.selfMarkedKnown,
          },
        });
      });

      await this.prisma.$transaction([
        this.prisma.cardReview.createMany({
          data: reviewCreates,
          skipDuplicates: true,
        }),
        ...cardUpdates,
      ]);

      const firstCard = cards[0];
      void this.progressService.registerPracticeSignal(
        userId,
        firstCard?.userLanguageId,
      );
    }

    return {
      processedCount: reviewCreates.length,
      duplicateCount,
      results,
    };
  }

  async markAsKnown(userId: string, userCardId: string) {
    const card = await this.prisma.userCard.findFirst({
      where: {
        id: userCardId,
        userLanguage: { userId },
      },
    });

    if (!card) {
      throw new NotFoundError('UserCard');
    }

    const now = new Date();
    const verifyDue = new Date(
      now.getTime() + KNOWN_VERIFY_DELAY_DAYS * 24 * 60 * 60 * 1000,
    );

    return this.prisma.userCard.update({
      where: { id: card.id },
      data: {
        selfMarkedKnown: true,
        knownVerifiedAt: null,
        introducedAt: card.introducedAt ?? now,
        due: verifyDue,
        status: UserCardStatus.REVIEW,
      },
    });
  }

  async boostWordsAfterQuiz(userId: string, lemmas: string[]): Promise<number> {
    const normalized = Array.from(
      new Set(lemmas.map((word) => word.trim().toLowerCase()).filter(Boolean)),
    );
    if (normalized.length === 0) return 0;

    const matchingCards = await this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
        word: { in: normalized, mode: 'insensitive' },
      },
    });

    if (matchingCards.length === 0) return 0;

    const now = new Date();
    let boostedCount = 0;

    for (const card of matchingCards) {
      const schedule = this.scheduler.schedule(card, 3, now);
      await this.prisma.userCard.update({
        where: { id: card.id },
        data: {
          ...schedule,
          introducedAt: card.introducedAt ?? now,
          status:
            schedule.state === CardState.REVIEW
              ? UserCardStatus.REVIEW
              : UserCardStatus.LEARNING,
        },
      });
      boostedCount += 1;
    }

    return boostedCount;
  }
}

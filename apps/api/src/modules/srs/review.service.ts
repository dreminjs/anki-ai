import { Injectable } from '@nestjs/common';
import {
  CardState,
  InputCardKind,
  SwipeDirection,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { FsrsScheduler } from './fsrs.scheduler.js';
import { GradingService, type SwipeDir } from './grading.service.js';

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
          grade: existingReview.grade as 1 | 2 | 3 | 4,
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

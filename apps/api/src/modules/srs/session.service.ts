import { Injectable } from '@nestjs/common';
import { Transactional } from '@nestjs-cls/transactional';
import { UserCardsService } from '../user-cards/user-cards.service.js';
import { UserLanguageService } from '../user-language/user-language.service.js';
import { FsrsScheduler } from './fsrs.scheduler.js';

export type SessionActionKind = 'STUDY_NEW' | 'REVIEW_DUE' | 'DONE';

const AUTO_PAUSE_OVERDUE_THRESHOLD = 40;
const MIN_SESSION_SIZE = 10;

@Injectable()
export class SessionService {
  constructor(
    private readonly userLanguageService: UserLanguageService,
    private readonly userCardsService: UserCardsService,
    private readonly scheduler: FsrsScheduler,
  ) {}

  @Transactional()
  async buildSession(userId: string, requestedLimit = 20) {
    const limit = Math.min(Math.max(requestedLimit, 1), 50);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const activeLangPromise =
      this.userLanguageService.findActiveByUserId(userId);
    const introducedTodayPromise = this.userCardsService.countIntroducedSince(
      userId,
      startOfDay,
    );
    const newCardsPromise = this.userCardsService.findNewCardsByUser(
      userId,
      limit,
    );
    const reviewCardsPromise = this.userCardsService.findReviewCardsByUser(
      userId,
      200,
    );

    const [activeLang, introducedTodayCount, newCards, reviewCards] =
      await Promise.all([
        activeLangPromise,
        introducedTodayPromise,
        newCardsPromise,
        reviewCardsPromise,
      ]);

    const dailyMinGoal = activeLang?.dailyRepeatWordsLimit ?? MIN_SESSION_SIZE;

    const dueCards = reviewCards
      .filter((card) => card.due !== null && card.due <= now)
      .sort(
        (a, b) =>
          this.scheduler.getRetrievability(a, now) -
          this.scheduler.getRetrievability(b, now),
      );

    const upcomingCards = reviewCards
      .filter((card) => card.due !== null && card.due > now)
      .sort((a, b) => (a.due?.getTime() ?? 0) - (b.due?.getTime() ?? 0));

    const autoPaused = dueCards.length >= AUTO_PAUSE_OVERDUE_THRESHOLD;
    const remainingDailyGoal = Math.max(0, dailyMinGoal - introducedTodayCount);

    const selected = new Map<string, (typeof newCards)[number]>();

    // 1. Overdue due cards (most fragile first)
    for (const card of dueCards) {
      if (selected.size >= limit) break;
      selected.set(card.id, card);
    }

    // 2. Always include new words added by the user (dailyRepeatWordsLimit is a minimum goal, not a hard cap)
    let addedNew = 0;
    for (const card of newCards) {
      if (selected.size >= limit) break;
      if (!selected.has(card.id)) {
        selected.set(card.id, card);
        addedNew += 1;
      }
    }

    // 3. Top up to the user's daily minimum session size from upcoming cards
    const targetMin = Math.min(
      Math.max(MIN_SESSION_SIZE, remainingDailyGoal),
      limit,
    );
    if (selected.size < targetMin) {
      for (const card of upcomingCards) {
        if (selected.size >= targetMin) break;
        if (!selected.has(card.id)) {
          selected.set(card.id, card);
        }
      }
    }

    const items = Array.from(selected.values());

    let ctaKind: SessionActionKind = 'DONE';
    if (dueCards.length > 0) {
      ctaKind = 'REVIEW_DUE';
    } else if (addedNew > 0) {
      ctaKind = 'STUDY_NEW';
    } else if (items.length > 0) {
      ctaKind = 'REVIEW_DUE';
    }

    return {
      items,
      ctaKind,
      dueCount: dueCards.length,
      newCount: newCards.length,
      autoPaused,
      dailyNewLimit: dailyMinGoal,
      introducedTodayCount,
      estimatedMinutes:
        items.length > 0 ? Math.max(1, Math.round(items.length * 0.2)) : 0,
    };
  }
}

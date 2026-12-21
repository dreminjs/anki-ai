import { Injectable } from '@nestjs/common';
import { CardState } from '../../../generated/prisma/enums.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { FsrsScheduler } from './fsrs.scheduler.js';

export type SessionActionKind = 'STUDY_NEW' | 'REVIEW_DUE' | 'DONE';

const AUTO_PAUSE_OVERDUE_THRESHOLD = 40;
const MIN_SESSION_SIZE = 10;

const cardInclude = {
  lexemeMeaning: {
    include: {
      lexeme: true,
    },
  },
  language: true,
  userCardExamples: {
    orderBy: { position: 'asc' as const },
  },
};

@Injectable()
export class SessionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly scheduler: FsrsScheduler,
  ) {}

  async buildSession(userId: string, requestedLimit = 20) {
    const limit = Math.min(Math.max(requestedLimit, 1), 50);
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const activeLang = await this.prisma.userLanguage.findFirst({
      where: { userId },
      select: { id: true, dailyRepeatWordsLimit: true },
    });

    const dailyNewLimit = activeLang?.dailyRepeatWordsLimit ?? 10;

    const [introducedTodayCount, allCards] = await Promise.all([
      this.prisma.userCard.count({
        where: {
          userLanguage: { userId },
          introducedAt: { gte: startOfDay },
        },
      }),
      this.prisma.userCard.findMany({
        where: { userLanguage: { userId } },
        include: cardInclude,
        take: 200,
      }),
    ]);

    const dueCards = allCards
      .filter(
        (card) =>
          card.state !== CardState.NEW &&
          card.due !== null &&
          card.due <= now,
      )
      .sort(
        (a, b) =>
          this.scheduler.getRetrievability(a, now) -
          this.scheduler.getRetrievability(b, now),
      );

    const newCards = allCards.filter((card) => card.state === CardState.NEW);
    const upcomingCards = allCards
      .filter(
        (card) =>
          card.state !== CardState.NEW &&
          card.due !== null &&
          card.due > now,
      )
      .sort((a, b) => (a.due!.getTime() ?? 0) - (b.due!.getTime() ?? 0));

    const autoPaused = dueCards.length >= AUTO_PAUSE_OVERDUE_THRESHOLD;
    const remainingNewAllowance = autoPaused
      ? 0
      : Math.max(0, dailyNewLimit - introducedTodayCount);

    const selected = new Map<string, (typeof allCards)[number]>();

    // 1. Overdue due cards (most fragile first)
    for (const card of dueCards) {
      if (selected.size >= limit) break;
      selected.set(card.id, card);
    }

    // 2. Allowed new words (unless auto-paused by high backlog)
    let addedNew = 0;
    for (const card of newCards) {
      if (selected.size >= limit || addedNew >= remainingNewAllowance) break;
      selected.set(card.id, card);
      addedNew += 1;
    }

    // 3. Top up to minimum session size from upcoming cards so user has a full session
    const targetMin = Math.min(MIN_SESSION_SIZE, limit);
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
    } else if (addedNew > 0 || (items.length > 0 && remainingNewAllowance > 0)) {
      ctaKind = 'STUDY_NEW';
    } else if (items.length > 0) {
      ctaKind = 'REVIEW_DUE';
    }

    return {
      items,
      ctaKind,
      dueCount: dueCards.length,
      newCount: Math.min(newCards.length, remainingNewAllowance),
      autoPaused,
      dailyNewLimit,
      introducedTodayCount,
      estimatedMinutes:
        items.length > 0 ? Math.max(1, Math.round(items.length * 0.2)) : 0,
    };
  }
}

import { Injectable } from '@nestjs/common';
import type {
  TCreateUserCardDto,
  // TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import {
  CardState,
  InputCardKind,
  SwipeDirection,
  UserCardStatus,
} from '../../../generated/prisma/enums.js';
import { ConflictError, NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { Transactional } from '@nestjs-cls/transactional';

const userCardInclude = {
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
export class UserCardsRepository {
  constructor(private readonly prisma: PrismaService, ) {}

  async findManyByUser(
    userId: string,
    filters?: {
      userLanguageId?: string;
      status?: TUserCardStatus;
      search?: string;
      cursor?: string;
      limit?: number;
    },
  ) {
    const limit = Math.min(Math.max(filters?.limit ?? 20, 1), 50);
    const trimmedSearch = filters?.search?.trim();

    const baseWhere = {
      userLanguage: { userId },
      ...(filters?.userLanguageId
        ? { userLanguageId: filters.userLanguageId }
        : {}),
      ...(trimmedSearch
        ? {
            OR: [
              { word: { contains: trimmedSearch, mode: 'insensitive' as const } },
              {
                meaning: {
                  contains: trimmedSearch,
                  mode: 'insensitive' as const,
                },
              },
            ],
          }
        : {}),
    };

    const listWhere = {
      ...baseWhere,
      ...(filters?.status ? { status: filters.status } : {}),
    };

    const [rows, groupedCounts] = await Promise.all([
      this.prisma.userCard.findMany({
        where: listWhere,
        include: userCardInclude,
        orderBy: { id: 'desc' },
        take: limit + 1,
        ...(filters?.cursor
          ? {
              cursor: { id: filters.cursor },
              skip: 1,
            }
          : {}),
      }),
      this.prisma.userCard.groupBy({
        by: ['status'],
        where: baseWhere,
        _count: { _all: true },
      }),
    ]);

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? (items[items.length - 1]?.id ?? null) : null;

    const counts: Record<'ALL' | TUserCardStatus, number> = {
      ALL: 0,
      NEW: 0,
      LEARNING: 0,
      REVIEW: 0,
    };

    for (const row of groupedCounts) {
      counts[row.status] = row._count._all;
      counts.ALL += row._count._all;
    }

    return {
      items,
      nextCursor,
      hasMore,
      counts,
    };
  }

  async findOneByIdAndUser(id: string, userId: string) {
    return this.prisma.userCard.findFirst({
      where: {
        id,
        userLanguage: { userId },
      },
      include: userCardInclude,
    });
  }

  // @Transactional()
  // async createOne(userId: string, dto: TCreateUserCardDto) {

  //     if (dto.id) {
  //       const card = await tx.card.findFirst({
  //         where: {
  //           id: dto.id,
  //         },
  //       });

  //       if (!card) {
  //         throw new NotFoundError('Card')
  //       }

  //       // awaw
      // const userLanguage = await tx.userLanguage.findFirst({
      //   where: { id: dto.language.id, userId },
      //   select: { id: true },
      // });
      // if (!userLanguage) {
      //   throw new NotFoundError('UserLanguage');
      // }

      // const card = await tx.card.findUnique({
      //   where: { id: dto. },
      //   select: { id: true, word: true, meaning: true, languageId: true },
      // });
      // if (!card) {
      //   throw new NotFoundError('Card');
      // }

      // const existing = await tx.userCard.findFirst({
      //   where: {
      //     userLanguageId: dto.language.id,
      //     cardId: dto.,
      //   },
      //   select: { id: true },
      // });
      // if (existing) {
      //   throw new ConflictError('Card is already in user deck');
      // }

      // return tx.userCard.create({
      //   data: {
      //     userLanguageId: dto.language.id,
      //     cardId: card.id,
      //     languageId: card.languageId,
      //     word: card.word,
      //     meaning: card.meaning,
      //     status: UserCardStatus.NEW,
      //     userId
      //   },
      //   include: userCardInclude,
      // });
  //   });
  // }

  async findCardPackWithCards(cardPackId: string) {
    return this.prisma.cardPack.findUnique({
      where: { id: cardPackId },
      include: {
        cardPackCards: {
          include: {
            lexemeMeaning: true,
          },
        },
      },
    });
  }

  async findUserLanguageByUserAndLanguage(userId: string, languageId: string) {
    return this.prisma.userLanguage.findFirst({
      where: {
        userId,
        languageId,
      },
      select: { id: true },
    });
  }

  // async findCards(userLanguageId: string, cardIds: string[]) {
  //  return await this.prisma.userCard.findMany({
  //     where: {
  //       userLanguageId,
  //       cardId: { in: cardIds },
  //     },
  //     select: { cardId: true },
  //   });
  // }

  async createManyFromCards(
    userLanguageId: string,
    userId: string,
    languageId: string,
    cards: Array<{
      id: string;
      word: string;
      translation: string;
    }>,
  ) {
    return this.prisma.userCard.createMany({
      data: cards.map((card) => ({
        userLanguageId,
        lexemeMeaningId: card.id,
        languageId,
        word: card.word,
        meaning: card.translation,
        status: UserCardStatus.NEW,
        userId,
      })),
      skipDuplicates: true,
    });
  }

  async findManyByUserLanguageAndCardIds(
    userLanguageId: string,
    cardIds: string[],
  ) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguageId,
        lexemeMeaningId: { in: cardIds },
      },
      include: userCardInclude,
    });
  }

  // async updateOne(id: string, userId: string, dto: TCreateUserCardDto) {
  //   const existing = await this.findOneByIdAndUser(id, userId);
  //   if (!existing) {
  //     throw new NotFoundError('UserCard');
  //   }

  //   return this.prisma.userCard.update({
  //     where: { id },
  //     data: {
  //       meaning: dto.meaning,
  //       word: dto.word,
  //       successDays: dto.successDays,
  //       status: dto.status,
  //       lastSuccessDay: dto.lastSuccessDay,
  //     },
  //     include: userCardInclude,
  //   });
  // }

  async findStudyQueue(userId: string, limit = 20) {
    const safeLimit = Math.min(Math.max(limit, 1), 50);

    const cards = await this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
      },
      include: userCardInclude,
      orderBy: [
        { lastSuccessDay: { sort: 'asc', nulls: 'first' } },
        { successDays: 'asc' },
        { id: 'desc' },
      ],
      take: safeLimit,
    });

    return cards;
  }

  async countIntroducedSince(userId: string, since: Date): Promise<number> {
    return this.prisma.userCard.count({
      where: {
        userLanguage: { userId },
        introducedAt: { gte: since },
      },
    });
  }

  async findNewCardsByUser(userId: string, limit: number) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
        state: CardState.NEW,
      },
      include: userCardInclude,
      take: limit,
    });
  }

  async findReviewCardsByUser(userId: string, limit = 200) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
        state: { not: CardState.NEW },
      },
      include: userCardInclude,
      take: limit,
    });
  }

  async countByScope(params: {
    userId: string;
    userLanguageId?: string;
    status?: UserCardStatus;
  }): Promise<number> {
    return this.prisma.userCard.count({
      where: {
        ...(params.userLanguageId
          ? { userLanguageId: params.userLanguageId }
          : { userLanguage: { userId: params.userId } }),
        ...(params.status ? { status: params.status } : {}),
      },
    });
  }

  async countRecentReviews(params: {
    userId: string;
    userLanguageId?: string;
    since: Date;
  }): Promise<number> {
    return this.prisma.cardReview.count({
      where: {
        userId: params.userId,
        ...(params.userLanguageId
          ? { userCard: { userLanguageId: params.userLanguageId } }
          : {}),
        createdAt: { gte: params.since },
      },
    });
  }

  async findRecentReviewDates(params: {
    userId: string;
    userLanguageId?: string;
    take?: number;
  }): Promise<Date[]> {
    const rows = await this.prisma.cardReview.findMany({
      where: {
        userId: params.userId,
        ...(params.userLanguageId
          ? { userCard: { userLanguageId: params.userLanguageId } }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      take: params.take ?? 120,
      select: { createdAt: true },
    });
    return rows.map((row) => row.createdAt);
  }

  async recordSwipeReview(params: {
    userId: string;
    userCardId: string;
    swipeDir: 'LEFT' | 'RIGHT';
    answerMs: number;
    grade: 1 | 2 | 3 | 4;
  }) {
    const existing = await this.prisma.userCard.findFirst({
      where: {
        id: params.userCardId,
        userLanguage: { userId: params.userId },
      },
      select: { id: true, successDays: true },
    });

    if (!existing) {
      throw new NotFoundError('UserCard');
    }

    const nextSuccessDays =
      params.grade === 1 ? 0 : existing.successDays + 1;
    const nextStatus =
      params.grade === 1
        ? UserCardStatus.LEARNING
        : nextSuccessDays >= 3
          ? UserCardStatus.REVIEW
          : UserCardStatus.LEARNING;

    const [review, updatedCard] = await this.prisma.$transaction([
      this.prisma.cardReview.create({
        data: {
          userId: params.userId,
          userCardId: params.userCardId,
          grade: params.grade,
          inputKind: InputCardKind.SWIPE,
          swipeDir:
            params.swipeDir === 'RIGHT'
              ? SwipeDirection.RIGHT
              : SwipeDirection.LEFT,
          answerMs: Math.max(0, Math.round(params.answerMs)),
        },
      }),
      this.prisma.userCard.update({
        where: { id: params.userCardId },
        data: {
          status: nextStatus,
          successDays: nextSuccessDays,
          ...(params.grade >= 2 ? { lastSuccessDay: new Date() } : {}),
        },
        select: {
          id: true,
          status: true,
          successDays: true,
          lastSuccessDay: true,
        },
      }),
    ]);

    return {
      review,
      userCard: updatedCard,
      grade: params.grade,
    };
  }

  async deleteOne(id: string, userId: string): Promise<void> {
    const result = await this.prisma.userCard.deleteMany({
      where: {
        id,
        userLanguage: { userId },
      },
    });
    if (result.count === 0) {
      throw new NotFoundError('UserCard');
    }
  }
}

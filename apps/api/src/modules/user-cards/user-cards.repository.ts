import { Injectable } from '@nestjs/common';
import type {
  TCreateUserCardDto,
  TListUserCardsQueryDto,
  // TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import {
  CardOrigin,
  CardState,
  PartOfSpeech,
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

  async updateMeaning(id: string, userId: string, meaning: string) {
    return this.prisma.userCard.update({
      where: { id, userId },
      data: { meaning },
      include: userCardInclude,
    });
  }

  async findUserNativeLanguageCode(userId: string): Promise<string> {
    const info = await this.prisma.userInfo.findUnique({
      where: { userId },
      select: {
        uiLocale: true,
        nativeLanguage: { select: { code: true } },
      },
    });
    return info?.nativeLanguage?.code ?? info?.uiLocale ?? 'ru';
  }

  async findManyByUser(userId: string, filters: TListUserCardsQueryDto) {
    const limit = Math.min(Math.max(filters.limit ?? 20, 1), 50);
    const trimmedSearch = filters.search?.trim();
    const normalizedLanguageCode = filters.languageCode.trim().toLowerCase();

    const baseWhere = {
      isExcluded: false,
      userLanguage: {
        userId,
        language: { code: normalizedLanguageCode },
      },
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

  async findOwnedUserLanguage(
    profileId: string,
    userId: string,
    languageId: string,
  ) {
    return this.prisma.userLanguage.findFirst({
      where: {
        id: profileId,
        userId,
        languageId,
      },
      select: { id: true },
    });
  }

  async upsertCuratedPackDecisions(params: {
    userId: string;
    userLanguageId: string;
    languageId: string;
    toLearnMeanings: Array<{
      id: string;
      word: string;
      translation: string;
      partOfSpeech: PartOfSpeech;
    }>;
    knownMeanings: Array<{
      id: string;
      word: string;
      translation: string;
      partOfSpeech: PartOfSpeech;
    }>;
    excludedMeanings: Array<{
      id: string;
      word: string;
      translation: string;
      partOfSpeech: PartOfSpeech;
    }>;
  }) {
    const allIds = Array.from(
      new Set([
        ...params.toLearnMeanings.map((m) => m.id),
        ...params.knownMeanings.map((m) => m.id),
        ...params.excludedMeanings.map((m) => m.id),
      ]),
    );

    const existingRows =
      allIds.length > 0
        ? await this.prisma.userCard.findMany({
            where: {
              userLanguageId: params.userLanguageId,
              lexemeMeaningId: { in: allIds },
            },
            select: {
              id: true,
              lexemeMeaningId: true,
              isExcluded: true,
              selfMarkedKnown: true,
              introducedAt: true,
            },
          })
        : [];

    const existingByMeaningId = new Map(
      existingRows
        .filter((row) => row.lexemeMeaningId !== null)
        .map((row) => [row.lexemeMeaningId!, row]),
    );

    const now = new Date();
    const verifyDue = new Date(now.getTime() + 4 * 24 * 60 * 60 * 1000);

    let addedToLearnCount = 0;
    let markedKnownCount = 0;
    let excludedCount = 0;

    for (const m of params.toLearnMeanings) {
      const existing = existingByMeaningId.get(m.id);
      if (existing) {
        if (!existing.isExcluded) continue;
        await this.prisma.userCard.update({
          where: { id: existing.id },
          data: {
            isExcluded: false,
            introducedAt: null,
            selfMarkedKnown: false,
            knownVerifiedAt: null,
            due: null,
            status: UserCardStatus.NEW,
            state: CardState.NEW,
          },
        });
        addedToLearnCount += 1;
        continue;
      }

      await this.prisma.userCard.create({
        data: {
          userId: params.userId,
          userLanguageId: params.userLanguageId,
          languageId: params.languageId,
          lexemeMeaningId: m.id,
          word: m.word,
          meaning: m.translation,
          partOfSpeech: m.partOfSpeech,
          origin: CardOrigin.PACK,
          status: UserCardStatus.NEW,
          state: CardState.NEW,
          introducedAt: null,
          selfMarkedKnown: false,
          isExcluded: false,
        },
      });
      addedToLearnCount += 1;
    }

    for (const m of params.knownMeanings) {
      const existing = existingByMeaningId.get(m.id);
      if (existing) {
        if (!existing.isExcluded && existing.selfMarkedKnown) continue;
        await this.prisma.userCard.update({
          where: { id: existing.id },
          data: {
            isExcluded: false,
            selfMarkedKnown: true,
            knownVerifiedAt: null,
            introducedAt: existing.introducedAt ?? now,
            due: verifyDue,
            status: UserCardStatus.REVIEW,
            ...(existing.isExcluded ? { state: CardState.REVIEW } : {}),
          },
        });
        markedKnownCount += 1;
        continue;
      }

      await this.prisma.userCard.create({
        data: {
          userId: params.userId,
          userLanguageId: params.userLanguageId,
          languageId: params.languageId,
          lexemeMeaningId: m.id,
          word: m.word,
          meaning: m.translation,
          partOfSpeech: m.partOfSpeech,
          origin: CardOrigin.PACK,
          status: UserCardStatus.REVIEW,
          state: CardState.REVIEW,
          introducedAt: now,
          due: verifyDue,
          selfMarkedKnown: true,
          knownVerifiedAt: null,
          isExcluded: false,
        },
      });
      markedKnownCount += 1;
    }

    for (const m of params.excludedMeanings) {
      const existing = existingByMeaningId.get(m.id);
      if (existing) {
        continue;
      }

      await this.prisma.userCard.create({
        data: {
          userId: params.userId,
          userLanguageId: params.userLanguageId,
          languageId: params.languageId,
          lexemeMeaningId: m.id,
          word: m.word,
          meaning: m.translation,
          partOfSpeech: m.partOfSpeech,
          origin: CardOrigin.PACK,
          status: UserCardStatus.NEW,
          state: CardState.NEW,
          introducedAt: null,
          selfMarkedKnown: false,
          isExcluded: true,
        },
      });
      excludedCount += 1;
    }

    return {
      addedToLearnCount,
      markedKnownCount,
      excludedCount,
    };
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
        isExcluded: false,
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

  async countIntroducedSince(
    userId: string,
    since: Date,
    userLanguageId?: string,
  ): Promise<number> {
    return this.prisma.userCard.count({
      where: {
        userLanguage: { userId },
        isExcluded: false,
        ...(userLanguageId ? { userLanguageId } : {}),
        introducedAt: { gte: since },
      },
    });
  }

  async findNewCardsByUser(userId: string, limit: number) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
        isExcluded: false,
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
        isExcluded: false,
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
        isExcluded: false,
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

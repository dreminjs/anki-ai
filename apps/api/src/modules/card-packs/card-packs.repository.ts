import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { TFindManyCardPacksQueryParams } from 'types';
import { CardPackQueryBuilder } from './card-packs.query-builder.js';
import type {
  CardPackProgressStats,
  CardPackUserCardState,
} from './card-packs.mapper.js';

@Injectable()
export class CardPacksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async resolveUserLanguageId(params: {
    userId?: string;
    profileId?: string;
    languageId?: string;
    languageCode?: string;
  }): Promise<string | null> {
    if (!params.userId) return null;

    if (params.profileId) {
      const owned = await this.prisma.userLanguage.findFirst({
        where: {
          id: params.profileId,
          userId: params.userId,
        },
        select: { id: true },
      });
      return owned?.id ?? null;
    }

    if (params.languageId) {
      const found = await this.prisma.userLanguage.findFirst({
        where: {
          userId: params.userId,
          languageId: params.languageId,
        },
        select: { id: true },
      });
      return found?.id ?? null;
    }

    if (params.languageCode) {
      const found = await this.prisma.userLanguage.findFirst({
        where: {
          userId: params.userId,
          language: { code: params.languageCode.trim().toLowerCase() },
        },
        select: { id: true },
      });
      return found?.id ?? null;
    }

    return null;
  }

  async findMany(query: TFindManyCardPacksQueryParams, userId?: string) {
    const builder = new CardPackQueryBuilder()
      .withInterest(query.interestId, query.interestIds)
      .withCategory(query.interestCategoryId)
      .withCuratedCategory(query.category)
      .withLanguage(query.languageId, query.languageCode)
      .withLevel(query.level)
      .withSort(query.sortBy)
      .withPagination(query.cursor, query.limit);

    const limit = builder.getLimit(query.limit);
    const queryArgs = builder.build();

    const rowsPromise = this.prisma.cardPack.findMany({
      ...queryArgs,
      include: {
        interest: {
          include: {
            interestCategory: true,
          },
        },
        _count: {
          select: {
            cardPackCards: true,
          },
        },
        cardPackCards: {
          select: {
            lexemeMeaningId: true,
          },
        },
      },
    });

    const userLanguageIdPromise = this.resolveUserLanguageId({
      userId,
      profileId: query.profileId,
      languageId: query.languageId,
      languageCode: query.languageCode,
    });

    const [rows, userLanguageId] = await Promise.all([
      rowsPromise,
      userLanguageIdPromise,
    ]);

    const hasMore = rows.length > limit;
    const rawItems = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore
      ? (rawItems[rawItems.length - 1]?.id ?? null)
      : null;

    const statsByPackId = new Map<string, CardPackProgressStats>();
    if (userLanguageId && rawItems.length > 0) {
      const allMeaningIds = Array.from(
        new Set(
          rawItems.flatMap((pack) =>
            pack.cardPackCards.map((item) => item.lexemeMeaningId),
          ),
        ),
      );

      if (allMeaningIds.length > 0) {
        const userCards = await this.prisma.userCard.findMany({
          where: {
            userLanguageId,
            lexemeMeaningId: { in: allMeaningIds },
          },
          select: {
            lexemeMeaningId: true,
            isExcluded: true,
          },
        });

        const stateByMeaningId = new Map<string, boolean>();
        for (const uc of userCards) {
          if (uc.lexemeMeaningId) {
            stateByMeaningId.set(uc.lexemeMeaningId, uc.isExcluded);
          }
        }

        for (const pack of rawItems) {
          let addedCount = 0;
          let excludedCount = 0;
          for (const item of pack.cardPackCards) {
            const isExcluded = stateByMeaningId.get(item.lexemeMeaningId);
            if (isExcluded === undefined) continue;
            if (isExcluded) {
              excludedCount += 1;
            } else {
              addedCount += 1;
            }
          }
          statsByPackId.set(pack.id, { addedCount, excludedCount });
        }
      }
    }

    const items = rawItems.map(({ cardPackCards: _cards, ...pack }) => pack);

    return {
      items,
      statsByPackId,
      nextCursor,
      hasMore,
    };
  }

  async findOneById(id: string) {
    return this.prisma.cardPack.findUnique({
      where: { id },
      include: {
        interest: {
          include: {
            interestCategory: true,
          },
        },
        _count: {
          select: {
            cardPackCards: true,
          },
        },
        cardPackCards: {
          include: {
            lexemeMeaning: {
              include: {
                lexeme: true,
              },
            },
          },
        },
      },
    });
  }

  async findUserCardStatesByMeaningIds(
    userLanguageId: string,
    meaningIds: string[],
  ): Promise<Map<string, CardPackUserCardState>> {
    if (meaningIds.length === 0) return new Map();

    const userCards = await this.prisma.userCard.findMany({
      where: {
        userLanguageId,
        lexemeMeaningId: { in: meaningIds },
      },
      select: {
        lexemeMeaningId: true,
        isExcluded: true,
        selfMarkedKnown: true,
      },
    });

    const map = new Map<string, CardPackUserCardState>();
    for (const uc of userCards) {
      if (uc.lexemeMeaningId) {
        map.set(uc.lexemeMeaningId, {
          isExcluded: uc.isExcluded,
          selfMarkedKnown: uc.selfMarkedKnown,
        });
      }
    }
    return map;
  }

  async findMissingCoverPacks(limit: number) {
    return this.prisma.cardPack.findMany({
      where: { coverUrl: null },
      include: {
        interest: true,
        cardPackCards: {
          take: 6,
          include: {
            lexemeMeaning: {
              select: { word: true },
            },
          },
        },
      },
      orderBy: { id: 'asc' },
      take: limit,
    });
  }

  async updatePackCoverUrl(id: string, coverUrl: string) {
    return this.prisma.cardPack.update({
      where: { id },
      data: { coverUrl },
      select: { id: true, coverUrl: true },
    });
  }
}

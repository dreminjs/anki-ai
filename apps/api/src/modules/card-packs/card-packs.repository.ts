import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { TFindManyCardPacksQueryParams } from 'types';
import { CardPackQueryBuilder } from './card-packs.query-builder.js';

@Injectable()
export class CardPacksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(query: TFindManyCardPacksQueryParams) {
    const builder = new CardPackQueryBuilder()
      .withInterest(query.interestId, query.interestIds)
      .withCategory(query.interestCategoryId)
      .withLanguage(query.languageId, query.languageCode)
      .withLevel(query.level)
      .withSort(query.sortBy)
      .withPagination(query.cursor, query.limit);

    const limit = builder.getLimit(query.limit);
    const queryArgs = builder.build();

    const rows = await this.prisma.cardPack.findMany({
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
      },
    });

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? (items[items.length - 1]?.id ?? null) : null;

    return {
      items,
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
}

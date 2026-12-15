import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma } from '../../../generated/prisma/client.js';
import type { TFindManyCardPacksQueryParams } from 'types';
import { CardPackQueryBuilder } from './card-packs.query-builder.js';



@Injectable()
export class CardPacksRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findMany(query: TFindManyCardPacksQueryParams) {
    const queryArgs = new CardPackQueryBuilder()
      .withInterest(query.interestId, query.interestIds)
      .withPagination(query.cursor, query.limit)
      .build();

    return this.prisma.cardPack.findMany({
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

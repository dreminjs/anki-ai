import { Injectable } from '@nestjs/common';
import type {
  TCreateUserCardDto,
  TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import { UserCardStatus } from '../../../generated/prisma/enums.js';
import { ConflictError, NotFoundError } from '../../classes/app.error.js';
import { PrismaService } from '../prisma/prisma.service.js';

const userCardInclude = {
  card: true,
  language: true,
  userCardExamples: {
    orderBy: { position: 'asc' as const },
  },
};

@Injectable()
export class UserCardsRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findManyByUser(
    userId: string,
    filters?: { userLanguageId?: string; status?: TUserCardStatus },
  ) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguage: { userId },
        ...(filters?.userLanguageId
          ? { userLanguageId: filters.userLanguageId }
          : {}),
        ...(filters?.status ? { status: filters.status } : {}),
      },
      include: userCardInclude,
    });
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

  async createOne(userId: string, dto: TCreateUserCardDto) {
    return this.prisma.$transaction(async (tx) => {
      const userLanguage = await tx.userLanguage.findFirst({
        where: { id: dto.userLanguageId, userId },
        select: { id: true },
      });
      if (!userLanguage) {
        throw new NotFoundError('UserLanguage');
      }

      const card = await tx.card.findUnique({
        where: { id: dto.cardId },
        select: { id: true, word: true, meaning: true, languageId: true },
      });
      if (!card) {
        throw new NotFoundError('Card');
      }

      const existing = await tx.userCard.findFirst({
        where: {
          userLanguageId: dto.userLanguageId,
          cardId: dto.cardId,
        },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictError('Card is already in user deck');
      }

      return tx.userCard.create({
        data: {
          userLanguageId: dto.userLanguageId,
          cardId: card.id,
          languageId: card.languageId,
          word: card.word,
          meaning: card.meaning,
          status: UserCardStatus.NEW,
          userId
        },
        include: userCardInclude,
      });
    });
  }

  async findCardPackWithCards(cardPackId: string) {
    return this.prisma.cardPack.findUnique({
      where: { id: cardPackId },
      include: {
        cardPackCards: {
          include: {
            card: true,
          },
        },
      },
    });
  }

  async findUserLanguageByUserAndLanguage(
    userId: string,
    languageId: string,
  ) {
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
    userId:string,
    cards: Array<{
      id: string;
      languageId: string;
      word: string;
      meaning: string;
    }>,
  ) {
    return this.prisma.userCard.createMany({
      data: cards.map((card) => ({
        userLanguageId,
        cardId: card.id,
        languageId: card.languageId,
        word: card.word,
        meaning: card.meaning,
        status: UserCardStatus.NEW,
        userId
      })),
    });
  }

  async findManyByUserLanguageAndCardIds(
    userLanguageId: string,
    cardIds: string[],
  ) {
    return this.prisma.userCard.findMany({
      where: {
        userLanguageId,
        cardId: { in: cardIds },
      },
      include: userCardInclude,
    });
  }

  async updateOne(id: string, userId: string, dto: TUpdateUserCardDto) {
    const existing = await this.findOneByIdAndUser(id, userId);
    if (!existing) {
      throw new NotFoundError('UserCard');
    }

    return this.prisma.userCard.update({
      where: { id },
      data: {
        meaning: dto.meaning,
        word: dto.word,
        successDays: dto.successDays,
        status: dto.status,
        lastSuccessDay: dto.lastSuccessDay,
      },
      include: userCardInclude,
    });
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

import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserCardStatus } from '../../../generated/prisma/client.js';
import type {
  TCreateUserCardDto,
  TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import { ConflictError, NotFoundError } from '../../classes/app.error.js';

const userCardInclude = {
  card: true,
  language: true,
  userCardExamples: {
    orderBy: { position: 'asc' as const },
  },
};

@Injectable()
export class UserCardsRepository {
  constructor(private readonly prisma: PrismaService) {}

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
        },
        include: userCardInclude,
      });
    });
  }

  async addFromPack(
    userId: string,
    cardPackId: string,
    userLanguageId: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const userLanguage = await tx.userLanguage.findFirst({
        where: { id: userLanguageId, userId },
        select: { id: true },
      });
      if (!userLanguage) {
        throw new NotFoundError('UserLanguage');
      }

      const pack = await tx.cardPack.findUnique({
        where: { id: cardPackId },
        include: {
          cardPackCards: {
            include: {
              card: true,
            },
          },
        },
      });
      if (!pack) {
        throw new NotFoundError('CardPack');
      }

      const packCards = pack.cardPackCards.map((item) => item.card);
      if (packCards.length === 0) {
        return [];
      }

      const existingCards = await tx.userCard.findMany({
        where: {
          userLanguageId,
          cardId: { in: packCards.map((c) => c.id) },
        },
        select: { cardId: true },
      });
      const existingIds = new Set(existingCards.map((c) => c.cardId));

      const cardsToCreate = packCards.filter((c) => !existingIds.has(c.id));
      if (cardsToCreate.length > 0) {
        await tx.userCard.createMany({
          data: cardsToCreate.map((card) => ({
            userLanguageId,
            cardId: card.id,
            languageId: card.languageId,
            word: card.word,
            meaning: card.meaning,
            status: UserCardStatus.NEW,
          })),
        });
      }

      return tx.userCard.findMany({
        where: {
          userLanguageId,
          cardId: { in: packCards.map((c) => c.id) },
        },
        include: userCardInclude,
      });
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

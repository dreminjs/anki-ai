import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CardsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findManyByCardPackId(cardPackId: string) {
    return await this.prisma.card.findMany({
      where: {
        cardPackCards: {
          some: {
            cardPackId,
          },
        },
      },
    });
  }

  async findManyCardsByIds(cardsIds: string[], languageId: string) {
    return await this.prisma.card.findMany({
      where: {
        id: {
          in: cardsIds,
        },
        languageId,
      },
    });
  }

  async findOneById(id: string) {
    return await this.prisma.card.findFirst({
      where: {
        id: id,
      },
    });
  }
}

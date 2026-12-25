import { Injectable } from '@nestjs/common';
import { CardPacksRepository } from './card-packs.repository.js';
import { NotFoundError } from '../../classes/app.error.js';
import type { TFindManyCardPacksQueryParams } from 'types';

@Injectable()
export class CardPacksService {
  constructor(private readonly cardPacksRepository: CardPacksRepository) {}

  async findMany(query: TFindManyCardPacksQueryParams) {
    const page = await this.cardPacksRepository.findMany(query);
    return {
      items: page.items.map(({ _count, ...pack }) => ({
        ...pack,
        wordsCount: _count.cardPackCards,
      })),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async findOneById(id: string) {
    const pack = await this.cardPacksRepository.findOneById(id);
    if (!pack) {
      throw new NotFoundError('CardPack');
    }

    const { _count, cardPackCards, ...packData } = pack;
    return {
      ...packData,
      wordsCount: _count.cardPackCards,
      cards: cardPackCards.map((item) => item.lexemeMeaning),
    };
  }
}

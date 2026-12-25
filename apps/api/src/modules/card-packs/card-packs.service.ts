import { Injectable } from '@nestjs/common';
import { CardPacksRepository } from './card-packs.repository.js';
import {
  toPublicCardPack,
  toPublicCardPackDetail,
} from './card-packs.mapper.js';
import { NotFoundError } from '../../classes/app.error.js';
import type { TFindManyCardPacksQueryParams } from 'types';

@Injectable()
export class CardPacksService {
  constructor(private readonly cardPacksRepository: CardPacksRepository) {}

  async findMany(query: TFindManyCardPacksQueryParams, userId?: string) {
    const page = await this.cardPacksRepository.findMany(query, userId);
    return {
      items: page.items.map((pack) =>
        toPublicCardPack(pack, page.statsByPackId.get(pack.id)),
      ),
      nextCursor: page.nextCursor,
      hasMore: page.hasMore,
    };
  }

  async findOneById(id: string, profileId?: string, userId?: string) {
    const pack = await this.cardPacksRepository.findOneById(id);
    if (!pack) {
      throw new NotFoundError('CardPack');
    }

    const userLanguageId = await this.cardPacksRepository.resolveUserLanguageId(
      {
        userId,
        profileId,
        languageId: pack.languageId,
      },
    );

    const meaningIds = pack.cardPackCards.map((item) => item.lexemeMeaningId);
    const stateByMeaningId = userLanguageId
      ? await this.cardPacksRepository.findUserCardStatesByMeaningIds(
          userLanguageId,
          meaningIds,
        )
      : new Map();

    return toPublicCardPackDetail(pack, stateByMeaningId);
  }
}

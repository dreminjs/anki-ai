import { Injectable } from '@nestjs/common';
import { CardsRepository } from './cards.repository';
import { NotFoundError } from '../../../classes/app.error';

@Injectable()
export class CardsService {
  constructor(private readonly cardsRepository: CardsRepository) {}

  async findManyCardsByIds(cardsIds: string[], languageId: string) {
    const cards = await this.cardsRepository.findManyCardsByIds(
      cardsIds,
      languageId,
    );

    if (cards.length === 0) {
      throw new NotFoundError('Cards');
    }

    return cards;
  }
}

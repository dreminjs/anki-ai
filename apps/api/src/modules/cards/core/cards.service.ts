import { Inject, Injectable } from '@nestjs/common';
import { CardsRepository } from './cards.repository';
import { NotFoundError } from '../../../classes/app.error';
import { AI_SERVICE } from '../../app/app-microservices';
import { ClientProxy } from '@nestjs/microservices';
import {
  TCheckCardCorrectnessDto,
  TCheckCardCorrectnessResultDto,
} from 'types';
import { firstValueFrom } from 'rxjs';
import { AI_PATTERNS } from 'contracts';

@Injectable()
export class CardsService {
  constructor(
    private readonly cardsRepository: CardsRepository,
    @Inject(AI_SERVICE) private client: ClientProxy,
  ) {}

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

  async findOneById(id: string) {
    const card = await this.cardsRepository.findOneById(id);

    if (!card) {
      throw new NotFoundError('Card');
    }

    return card;
  }

  async checkWordCorrectness(
    body: TCheckCardCorrectnessDto,
  ): Promise<TCheckCardCorrectnessResultDto> {
    return await firstValueFrom(
      this.client.send<
        TCheckCardCorrectnessResultDto,
        TCheckCardCorrectnessDto
      >(AI_PATTERNS.CHECK_WORD_CORRECTNESS, body),
    );
  }
}

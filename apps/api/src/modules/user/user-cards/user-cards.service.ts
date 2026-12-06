import { Injectable } from '@nestjs/common';
import { UserCardsRepository } from './user-cards.repository.js';
import type {
  TAddUserCardsFromPackDto,
  TCreateUserCardDto,
  TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import { NotFoundError } from '../../../classes/app.error.js';
import { Transactional } from '@nestjs-cls/transactional';

@Injectable()
export class UserCardsService {
  constructor(private readonly userCardsRepository: UserCardsRepository) { }

  async findManyByUser(
    userId: string,
    filters?: { userLanguageId?: string; status?: TUserCardStatus },
  ) {
    return this.userCardsRepository.findManyByUser(userId, filters);
  }

  async findOneById(id: string, userId: string) {
    const card = await this.userCardsRepository.findOneByIdAndUser(id, userId);
    if (!card) {
      throw new NotFoundError('UserCard');
    }
    return card;
  }

  async createOne(userId: string, dto: TCreateUserCardDto) {
    return this.userCardsRepository.createOne(userId, dto);
  }

  @Transactional()
  async addFromPack(dto: TAddUserCardsFromPackDto, userId: string) {
    const pack = await this.userCardsRepository.findCardPackWithCards(
      dto.cardPackId,
    );
    if (!pack) {
      throw new NotFoundError('CardPack');
    }

    const packCards = pack.cardPackCards.map((item) => item.card);
    if (packCards.length === 0) {
      return [];
    }

    const userLanguage =
      await this.userCardsRepository.findUserLanguageByUserAndLanguage(
        userId,
        packCards[0].languageId,
      );
    if (!userLanguage) {
      throw new NotFoundError('UserLanguage');
    }

    const cardIds = packCards.map((c) => c.id);
    const existingIds = new Set(
      await this.userCardsRepository.findExistingCardIds(
        userLanguage.id,
        cardIds,
      ),
    );

    const cardsToCreate = packCards.filter((c) => !existingIds.has(c.id));
    if (cardsToCreate.length > 0) {
      await this.userCardsRepository.createManyFromCards(
        userLanguage.id,
        cardsToCreate,
      );
    }

    return this.userCardsRepository.findManyByUserLanguageAndCardIds(
      userLanguage.id,
      cardIds,
    );
  }

  async updateOne(id: string, userId: string, dto: TUpdateUserCardDto) {
    return this.userCardsRepository.updateOne(id, userId, dto);
  }

  async deleteOne(id: string, userId: string): Promise<void> {
    await this.userCardsRepository.deleteOne(id, userId);
  }
}

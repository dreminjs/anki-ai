import { Injectable } from '@nestjs/common';
import { UserCardsRepository } from './user-cards.repository.js';
import type {
  TCreateUserCardDto,
  TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import { NotFoundError } from '../../classes/app.error.js';

@Injectable()
export class UserCardsService {
  constructor(private readonly userCardsRepository: UserCardsRepository) {}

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

  async addFromPack(
    userId: string,
    cardPackId: string,
    userLanguageId: string,
  ) {
    return this.userCardsRepository.addFromPack(
      userId,
      cardPackId,
      userLanguageId,
    );
  }

  async updateOne(id: string, userId: string, dto: TUpdateUserCardDto) {
    return this.userCardsRepository.updateOne(id, userId, dto);
  }

  async deleteOne(id: string, userId: string): Promise<void> {
    await this.userCardsRepository.deleteOne(id, userId);
  }
}

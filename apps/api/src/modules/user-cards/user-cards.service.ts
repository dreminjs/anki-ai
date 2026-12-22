import { Injectable } from '@nestjs/common';
import type { UserCardStatus } from '../../../generated/prisma/enums.js';
import { calculateSwipeGrade } from './helpers/calculate-swipe-grade.js';
import { UserCardsRepository } from './user-cards.repository.js';
import type {
  TAddUserCardsFromPackDto,
  TCreateUserCardDto,
  TCreateUserCardReviewSchema,
  // TUpdateUserCardDto,
  TUserCardStatus,
} from 'types';
import { NotFoundError } from '../../classes/app.error.js';
import { Transactional } from '@nestjs-cls/transactional';
import { CardsService } from '../cards/core/cards.service.js';

@Injectable()
export class UserCardsService {
  constructor(
    private readonly userCardsRepository: UserCardsRepository,
    private readonly cardsService: CardsService,
  ) {}

  async findManyByUser(
    userId: string,
    filters?: {
      userLanguageId?: string;
      status?: TUserCardStatus;
      search?: string;
      cursor?: string;
      limit?: number;
    },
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

  // async createOne(userId: string, dto: TCreateUserCardDto) {

  //   if (dto.id) {
  //     await this.createAlreadyCreatedUserCard(id, dto.)
  //   }

  //   // return this.userCardsRepository.createOne(userId, dto);
  // }

  private async createAlreadyCreatedUserCard(id: string, alternativesIds: string[]) {

  }

  @Transactional()
  async addFromPack(dto: TAddUserCardsFromPackDto, userId: string) {
    const pack = await this.userCardsRepository.findCardPackWithCards(
      dto.cardPackId,
    );
    if (!pack) {
      throw new NotFoundError('CardPack');
    }

    const userLanguage =
      await this.userCardsRepository.findUserLanguageByUserAndLanguage(
        userId,
        pack.languageId,
      );
    if (!userLanguage) {
      throw new NotFoundError('UserLanguage');
    }

    const foundCardsToCreateUserCards =
      await this.cardsService.findManyCardsByIds(dto.cardsIds);

    await this.userCardsRepository.createManyFromCards(
      userLanguage.id,
      userId,
      pack.languageId,
      foundCardsToCreateUserCards,
    );

    return foundCardsToCreateUserCards;
  }

  // async updateOne(id: string, userId: string, dto: TUpdateUserCardDto) {
  //   return this.userCardsRepository.updateOne(id, userId, dto);
  // }

  async findStudyQueue(userId: string, limit?: number) {
    return this.userCardsRepository.findStudyQueue(userId, limit);
  }

  async countIntroducedSince(userId: string, since: Date): Promise<number> {
    return this.userCardsRepository.countIntroducedSince(userId, since);
  }

  async findNewCardsByUser(userId: string, limit: number) {
    return this.userCardsRepository.findNewCardsByUser(userId, limit);
  }

  async findReviewCardsByUser(userId: string, limit = 200) {
    return this.userCardsRepository.findReviewCardsByUser(userId, limit);
  }

  async countByScope(params: {
    userId: string;
    userLanguageId?: string;
    status?: UserCardStatus;
  }): Promise<number> {
    return this.userCardsRepository.countByScope(params);
  }

  async countRecentReviews(params: {
    userId: string;
    userLanguageId?: string;
    since: Date;
  }): Promise<number> {
    return this.userCardsRepository.countRecentReviews(params);
  }

  async findRecentReviewDates(params: {
    userId: string;
    userLanguageId?: string;
    take?: number;
  }): Promise<Date[]> {
    return this.userCardsRepository.findRecentReviewDates(params);
  }

  async submitSwipeReview(userId: string, dto: TCreateUserCardReviewSchema) {
    const grade = calculateSwipeGrade(dto.swipeDir, dto.answerMs);

    return this.userCardsRepository.recordSwipeReview({
      userId,
      userCardId: dto.userCardId,
      swipeDir: dto.swipeDir,
      answerMs: dto.answerMs,
      grade,
    });
  }

  async deleteOne(id: string, userId: string): Promise<void> {
    await this.userCardsRepository.deleteOne(id, userId);
  }
}

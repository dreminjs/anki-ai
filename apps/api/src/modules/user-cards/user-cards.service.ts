import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import {
  AI_PATTERNS,
  type TRephraseTranslationDto,
  type TRephraseTranslationResult,
} from 'contracts';
import { firstValueFrom, timeout } from 'rxjs';
import type { UserCardStatus } from '../../../generated/prisma/enums.js';
import { UserCardsRepository } from './user-cards.repository.js';
import type {
  TAddUserCardsFromPackDto,
  TCreateUserCardDto,
  TListUserCardsQueryDto,
  // TUpdateUserCardDto,
} from 'types';
import {
  NotFoundError,
  TooManyRequestsError,
} from '../../classes/app.error.js';
import { Transactional } from '@nestjs-cls/transactional';
import { AI_SERVICE } from '../app/app-microservices.js';
import { REDIS_KEYS } from '../infra/redis/redis.keys.js';
import { RedisService } from '../infra/redis/redis.service.js';
import { CardsService } from '../cards/core/cards.service.js';

@Injectable()
export class UserCardsService {
  constructor(
    private readonly userCardsRepository: UserCardsRepository,
    private readonly cardsService: CardsService,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
  ) { }

  async findManyByUser(userId: string, filters: TListUserCardsQueryDto) {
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

  async countIntroducedSince(
    userId: string,
    since: Date,
    userLanguageId?: string,
  ): Promise<number> {
    return this.userCardsRepository.countIntroducedSince(
      userId,
      since,
      userLanguageId,
    );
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

  async deleteOne(id: string, userId: string): Promise<void> {
    await this.userCardsRepository.deleteOne(id, userId);
  }

  async reportTranslation(id: string, userId: string, userNote?: string) {
    const card = await this.userCardsRepository.findOneByIdAndUser(id, userId);
    if (!card) {
      throw new NotFoundError('UserCard');
    }

    const acquired = await this.redisService.setIfAbsentTyped(
      REDIS_KEYS.rephraseTranslationCooldown,
      { userId, cardId: id },
      { lockedAt: Date.now() },
    );
    if (!acquired) {
      throw new TooManyRequestsError(
        'Подожди пару секунд перед повторным переформулированием.',
      );
    }

    const utcDate = new Date().toISOString().slice(0, 10);
    const usedToday = await this.redisService.incrTyped(
      REDIS_KEYS.rephraseTranslationDailyQuota,
      { userId, date: utcDate },
    );
    if (usedToday > 10) {
      throw new TooManyRequestsError(
        'Дневной лимит жалоб на переводы (10) исчерпан. Попробуй завтра.',
      );
    }

    const nativeLanguageCode =
      await this.userCardsRepository.findUserNativeLanguageCode(userId);
    const contextSentence =
      card.userCardExamples?.[0]?.sentence ??
      card.lexemeMeaning?.example ??
      undefined;

    const payload: TRephraseTranslationDto = {
      word: card.word,
      currentTranslation: card.meaning,
      targetLanguageCode: card.language.code,
      nativeLanguageCode,
      partOfSpeech:
        card.partOfSpeech ?? card.lexemeMeaning?.partOfSpeech ?? undefined,
      contextSentence,
      userNote: userNote?.trim() || undefined,
    };

    const result = await firstValueFrom(
      this.aiClient
        .send<TRephraseTranslationResult, TRephraseTranslationDto>(
          AI_PATTERNS.REPHRASE_TRANSLATION,
          payload,
        )
        .pipe(timeout(25_000)),
    );

    const nextTranslation = result.translation.trim();
    const shouldApply =
      result.shouldUpdate !== false &&
      nextTranslation.length > 0 &&
      nextTranslation.toLowerCase() !== card.meaning.trim().toLowerCase();

    if (!shouldApply) {
      return {
        card,
        updated: false,
        note: result.note ?? 'Текущий перевод уже точный — оставили как есть.',
      };
    }

    const updatedCard = await this.userCardsRepository.updateMeaning(
      id,
      userId,
      nextTranslation,
    );

    return {
      card: updatedCard,
      updated: true,
      note: result.note ?? null,
    };
  }
}

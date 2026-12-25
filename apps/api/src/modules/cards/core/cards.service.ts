import { Inject, Injectable, Logger } from '@nestjs/common';
import { CardsRepository, type SaveUserCardInput } from './cards.repository';
import {
  NotFoundError,
  TooManyRequestsError,
} from '../../../classes/app.error';
import { AI_SERVICE, LEXEME_SERVICE } from '../../app/app-microservices';
import { REDIS_KEYS } from '../../infra/redis/redis.keys';
import { RedisService } from '../../infra/redis/redis.service';
import { ClientProxy } from '@nestjs/microservices';
import {
  TAddCardsDto,
  TAddCustomCardItemDto,
  TAddDictionaryCardItemDto,
  TCheckCardCorrectnessDto,
  TCheckCardCorrectnessResultDto,
} from 'types';
import { firstValueFrom } from 'rxjs';
import {
  AI_PATTERNS,
  LEXEME_PATTERNS,
  type TEnrichCustomWordEvent,
} from 'contracts';
import { LexemeService } from '../../lexeme/lexeme.service';
import { CardOrigin } from '../../../../generated/prisma/enums';

const isDictionaryCard = (
  item: TAddDictionaryCardItemDto | TAddCustomCardItemDto,
): item is TAddDictionaryCardItemDto =>
  'meaningId' in item && item.meaningId !== undefined;

@Injectable()
export class CardsService {
  private readonly logger = new Logger(CardsService.name);

  constructor(
    private readonly cardsRepository: CardsRepository,
    private readonly lexemeService: LexemeService,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly client: ClientProxy,
    @Inject(LEXEME_SERVICE) private readonly lexemeQueueClient: ClientProxy,
  ) { }

  async findManyCardsByIds(cardsIds: string[]) {
    const cards = await this.cardsRepository.findManyCardsByIds(cardsIds);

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
    userId: string,
  ): Promise<TCheckCardCorrectnessResultDto> {
    const cached = await this.lexemeService.findCached(body);
    if (cached) {
      return this.attachVocabularyStatus(cached, userId);
    }

    const utcDate = new Date().toISOString().slice(0, 10);
    const usedToday = await this.redisService.incrTyped(
      REDIS_KEYS.aiCheckWordDailyQuota,
      { userId, date: utcDate },
    );
    if (usedToday > 60) {
      throw new TooManyRequestsError(
        'Дневной лимит AI-проверок новых слов (60) исчерпан. Попробуй завтра.',
      );
    }

    const aiResult = await firstValueFrom(
      this.client.send<
        TCheckCardCorrectnessResultDto,
        TCheckCardCorrectnessDto
      >(AI_PATTERNS.CHECK_WORD_CORRECTNESS, body),
    );

    const saved = await this.lexemeService.saveFromAi(body.content, aiResult);
    return this.attachVocabularyStatus(saved, userId);
  }

  private async attachVocabularyStatus(
    result: TCheckCardCorrectnessResultDto,
    userId: string,
  ): Promise<TCheckCardCorrectnessResultDto> {
    const meaningIds = result.translations
      .map((item) => item.id)
      .filter((id): id is string => Boolean(id));

    if (meaningIds.length === 0) {
      return result;
    }

    const existingByMeaningId =
      await this.cardsRepository.findExistingUserCardIdsByMeanings(
        userId,
        result.targetLanguageCode,
        meaningIds,
      );

    return {
      ...result,
      translations: result.translations.map((item) => {
        const existingUserCardId = item.id
          ? (existingByMeaningId.get(item.id) ?? null)
          : null;

        return {
          ...item,
          inVocabulary: Boolean(existingUserCardId),
          existingUserCardId,
        };
      }),
    };
  }

  async addCards(userId: string, dto: TAddCardsDto) {
    const dictionaryItems = dto.cards.filter(isDictionaryCard);
    const customItems = dto.cards.filter(
      (item): item is TAddCustomCardItemDto => !isDictionaryCard(item),
    );

    const uniqueMeaningIds = [
      ...new Set(dictionaryItems.map((item) => item.meaningId)),
    ];

    const meanings =
      uniqueMeaningIds.length > 0
        ? await this.cardsRepository.findMeaningsWithLexeme(uniqueMeaningIds)
        : [];

    if (meanings.length !== uniqueMeaningIds.length) {
      throw new NotFoundError('LexemeMeaning');
    }

    const meaningById = new Map(meanings.map((m) => [m.id, m]));

    const languageCodes = [
      ...new Set([
        ...meanings.map((m) => m.lexeme.targetLanguageCode),
        ...customItems.map((c) => c.targetLanguageCode),
      ]),
    ];

    const userLanguagesByCodesQuery = this.cardsRepository.findUserLanguagesByCodes(userId, languageCodes)

    const nativeLanguageCodeQuery =
      customItems.length > 0 ? this.cardsRepository.findUserNativeLanguageCode(userId) : Promise.resolve('ru')

    const [userLanguages, nativeLanguageCode] = await Promise.all([
      userLanguagesByCodesQuery,
      nativeLanguageCodeQuery,
    ]);

    const userLanguageByCode = new Map(
      userLanguages.map((ul) => [ul.language.code, ul]),
    );

    const inputs: SaveUserCardInput[] = dto.cards.map((item) => {
      if (isDictionaryCard(item)) {
        const meaning = meaningById.get(item.meaningId)!;
        const userLanguage = userLanguageByCode.get(
          meaning.lexeme.targetLanguageCode,
        );
        if (!userLanguage) {
          throw new NotFoundError('UserLanguage');
        }

        return {
          userId,
          userLanguageId: userLanguage.id,
          languageId: userLanguage.languageId,
          lexemeMeaningId: meaning.id,
          word: meaning.word,
          meaning: item.translation ?? meaning.translation,
          hasCustomTranslation: item.translation !== undefined,
          partOfSpeech: meaning.partOfSpeech,
          origin: CardOrigin.AI_CONTEXT,
          examples: item.examples,
        };
      }

      const userLanguage = userLanguageByCode.get(item.targetLanguageCode);
      if (!userLanguage) {
        throw new NotFoundError('UserLanguage');
      }

      return {
        userId,
        userLanguageId: userLanguage.id,
        languageId: userLanguage.languageId,
        lexemeMeaningId: null,
        word: item.word,
        meaning: item.translation,
        hasCustomTranslation: true,
        partOfSpeech: item.partOfSpeech ?? null,
        origin: CardOrigin.MANUAL,
        examples: item.examples,
      };
    });

    const savedCards = await this.cardsRepository.saveUserCards(inputs);

    for (const card of savedCards) {
      if (card.lexemeMeaningId !== null) continue;

      const event: TEnrichCustomWordEvent = {
        userCardId: card.id,
        userLanguageId: card.userLanguageId,
        word: card.word,
        userTranslation: card.meaning,
        targetLanguageCode: card.language.code,
        nativeLanguageCode,
      };

      this.lexemeQueueClient
        .emit(LEXEME_PATTERNS.ENRICH_CUSTOM_WORD, event)
        .subscribe({
          error: (err) =>
            this.logger.warn(
              `Failed to enqueue lexeme enrichment for "${card.word}": ${err instanceof Error ? err.message : String(err)}`,
            ),
        });
    }

    return savedCards;
  }
}

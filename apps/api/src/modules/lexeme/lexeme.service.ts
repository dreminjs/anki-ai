import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  AI_PATTERNS,
  IMAGE_PATTERNS,
  type TEnrichCustomWordEvent,
  type TGeneratedImageResult,
  type TGenerateWordIllustrationDto,
} from 'contracts';
import type {
  TCheckCardCorrectnessDto,
  TCheckCardCorrectnessResultDto,
} from 'types';
import { AI_SERVICE, IMAGE_SERVICE } from '../app/app-microservices';
import { REDIS_KEYS } from '../infra/redis/redis.keys';
import { RedisService } from '../infra/redis/redis.service';
import { LexemeRepository } from './lexeme.repository';
import { WordAliasKind } from '../../../generated/prisma/enums';
import { normalizeWordInput } from './utils/normalize-word-input';
import { toCheckWordResult } from './mappers/check-word-result.mapper';

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const CYRILLIC_LANGS = new Set(['ru', 'uk', 'be', 'bg', 'sr', 'mk']);

function normalizeTranslationDirection(
  aiResult: TCheckCardCorrectnessResultDto,
): TCheckCardCorrectnessResultDto {
  const targetIsCyrillic = CYRILLIC_LANGS.has(
    aiResult.targetLanguageCode.toLowerCase(),
  );
  const nativeIsCyrillic = CYRILLIC_LANGS.has(
    aiResult.nativeLanguageCode.toLowerCase(),
  );

  if (targetIsCyrillic === nativeIsCyrillic) {
    return aiResult;
  }

  return {
    ...aiResult,
    translations: aiResult.translations.map((item) => {
      const wordHasCyrillic = CYRILLIC_RE.test(item.word);
      const transHasCyrillic = CYRILLIC_RE.test(item.translation);

      const shouldSwap = targetIsCyrillic
        ? !wordHasCyrillic && transHasCyrillic
        : wordHasCyrillic && !transHasCyrillic;

      if (!shouldSwap) {
        return item;
      }

      return {
        ...item,
        word: item.translation,
        translation: item.word,
      };
    }),
  };
}

@Injectable()
export class LexemeService {
  private readonly logger = new Logger(LexemeService.name);

  constructor(
    private readonly lexemeRepository: LexemeRepository,
    private readonly redisService: RedisService,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
    @Inject(IMAGE_SERVICE) private readonly imageClient: ClientProxy,
  ) { }

  async findCached(
    dto: TCheckCardCorrectnessDto,
  ): Promise<TCheckCardCorrectnessResultDto | null> {
    if (dto.direction === 'NATIVE_TO_TARGET') return null;

    const rawInput = normalizeWordInput(dto.content);

    const alias = await this.lexemeRepository.findAlias(
      dto.targetLanguageCode,
      dto.nativeLanguageCode,
      rawInput,
    );

    if (alias?.lexeme.meaningsComplete && alias.lexeme.meanings.length > 0) {
      return toCheckWordResult(
        dto.content,
        alias.lexeme,
        alias.correctedForm,
        alias.kind === WordAliasKind.TYPO ? 'TYPO' : 'VALID',
      );
    }

    const lexeme = await this.lexemeRepository.findByLemma(
      dto.targetLanguageCode,
      dto.nativeLanguageCode,
      rawInput,
    );

    if (lexeme?.meaningsComplete && lexeme.meanings.length > 0) {
      return toCheckWordResult(dto.content, lexeme, lexeme.lemma, 'VALID');
    }

    return null;
  }

  async saveFromAi(
    input: string,
    rawAiResult: TCheckCardCorrectnessResultDto,
    options?: { enqueueIllustrations?: boolean },
  ): Promise<TCheckCardCorrectnessResultDto> {
    if (
      rawAiResult.valid === 'INVALID' ||
      rawAiResult.translations.length === 0
    ) {
      return rawAiResult;
    }

    const shouldEnqueueImages = options?.enqueueIllustrations !== false;
    const aiResult = normalizeTranslationDirection(rawAiResult);
    const rawInput = normalizeWordInput(input);

    try {
      if (aiResult.direction === 'NATIVE_TO_TARGET') {
        const ids = await this.lexemeRepository.saveNativeToTarget(aiResult);
        if (shouldEnqueueImages) {
          this.enqueueWordIllustrations(
            aiResult.targetLanguageCode,
            aiResult.translations.map((item, index) => ({
              id: ids[index],
              word: item.word,
              meaning: item.translation,
              example: item.example,
              partOfSpeech: item.partOfSpeech,
            })),
          );
        }
        return {
          ...aiResult,
          translations: aiResult.translations.map((item, index) => ({
            ...item,
            id: ids[index],
          })),
        };
      }

      if (aiResult.direction === 'TARGET_TO_NATIVE' && aiResult.lemma) {
        const lexeme = await this.lexemeRepository.saveTargetToNative(
          rawInput,
          normalizeWordInput(aiResult.lemma),
          aiResult,
        );
        if (shouldEnqueueImages) {
          this.enqueueWordIllustrations(
            lexeme.targetLanguageCode,
            lexeme.meanings.map((item) => ({
              id: item.id,
              word: item.word,
              meaning: item.translation,
              example: item.example,
              partOfSpeech: item.partOfSpeech,
            })),
          );
        }
        return toCheckWordResult(
          aiResult.input,
          lexeme,
          aiResult.output ?? lexeme.lemma,
          aiResult.valid === 'TYPO' ? 'TYPO' : 'VALID',
          aiResult.wordBreakdown ?? null,
        );
      }
    } catch (error) {
      this.logger.warn(
        `Failed to cache lexeme "${rawInput}": ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return aiResult;
  }

  async enrichCustomWord(event: TEnrichCustomWordEvent): Promise<void> {
    const checkDto: TCheckCardCorrectnessDto = {
      content: event.word,
      targetLanguageCode: event.targetLanguageCode,
      nativeLanguageCode: event.nativeLanguageCode,
      direction: 'TARGET_TO_NATIVE',
    };

    try {
      let result = await this.findCached(checkDto);

      if (!result) {
        const aiResult = await firstValueFrom(
          this.aiClient.send<
            TCheckCardCorrectnessResultDto,
            TCheckCardCorrectnessDto
          >(AI_PATTERNS.CHECK_WORD_CORRECTNESS, checkDto),
        );
        result = await this.saveFromAi(event.word, aiResult);
      }

      if (result.valid !== 'VALID' || result.translations.length === 0) {
        return;
      }

      const normalizedUserTranslation = normalizeWordInput(
        event.userTranslation,
      );
      const matched =
        result.translations.find((t) => {
          const norm = normalizeWordInput(t.translation);
          return (
            norm === normalizedUserTranslation ||
            norm.includes(normalizedUserTranslation) ||
            normalizedUserTranslation.includes(norm)
          );
        }) ?? result.translations[0];

      if (!matched?.id) return;

      await this.lexemeRepository.linkUserCardMeaningIfFree({
        userCardId: event.userCardId,
        userLanguageId: event.userLanguageId,
        lexemeMeaningId: matched.id,
        partOfSpeech: matched.partOfSpeech,
      });
    } catch (error) {
      this.logger.warn(
        `Background enrich failed for "${event.word}": ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  async enqueueWordIllustrations(
    languageCode: string,
    items: Array<{
      id?: string;
      word: string;
      meaning: string;
      example?: string;
      partOfSpeech?: string;
    }>,
  ): Promise<void> {
    const utcDate = new Date().toISOString().slice(0, 10);
    const parsedCap = Number.parseInt(
      process.env.IMAGE_GEN_DAILY_LIMIT ?? '',
      10,
    );
    const dailyCap =
      Number.isFinite(parsedCap) && parsedCap > 0 ? parsedCap : 65;

    for (const item of items) {
      if (!item.id) continue;

      const usedToday = await this.redisService.incrTyped(
        REDIS_KEYS.aiImageGenDailyQuota,
        { date: utcDate },
      );
      if (usedToday > dailyCap) {
        this.logger.warn(
          `Daily global image generation cap (${dailyCap}) reached — skipping remaining illustrations.`,
        );
        return;
      }

      const payload: TGenerateWordIllustrationDto = {
        word: item.word,
        meaning: item.meaning,
        languageCode,
        example: item.example,
        partOfSpeech: item.partOfSpeech,
        aspectRatio: '1:1',
      };

      const meaningId = item.id;
      this.imageClient
        .send<TGeneratedImageResult, TGenerateWordIllustrationDto>(
          IMAGE_PATTERNS.GENERATE_WORD_ILLUSTRATION,
          payload,
        )
        .subscribe({
          next: (result) => {
            if (!result?.url) return;
            void this.lexemeRepository
              .updateMeaningImageUrl(meaningId, result.url)
              .catch((err) =>
                this.logger.warn(
                  `Failed to save imageUrl for "${item.word}": ${err instanceof Error ? err.message : String(err)}`,
                ),
              );
          },
          error: (err) =>
            this.logger.warn(
              `Failed to generate illustration for "${item.word}": ${err instanceof Error ? err.message : String(err)}`,
            ),
        });
    }
  }
}

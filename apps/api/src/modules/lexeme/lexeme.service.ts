import { Inject, Injectable, Logger } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import {
  AI_PATTERNS,
  type TEnrichCustomWordEvent,
} from 'contracts';
import type {
  TCheckCardCorrectnessDto,
  TCheckCardCorrectnessResultDto,
} from 'types';
import { AI_SERVICE } from '../app/app-microservices';
import { LexemeRepository } from './lexeme.repository';
import { WordAliasKind } from '../../../generated/prisma/enums';
import { normalizeWordInput } from './utils/normalize-word-input';
import { toCheckWordResult } from './mappers/check-word-result.mapper';

@Injectable()
export class LexemeService {
  private readonly logger = new Logger(LexemeService.name);

  constructor(
    private readonly lexemeRepository: LexemeRepository,
    @Inject(AI_SERVICE) private readonly aiClient: ClientProxy,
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

  /**
   * Сохраняет ответ нейронки в словарь и возвращает его с id значений (translations[].id),
   * чтобы по ним можно было добавить карточки. При ошибке записи отдаёт ответ без id.
   */
  async saveFromAi(
    input: string,
    aiResult: TCheckCardCorrectnessResultDto,
  ): Promise<TCheckCardCorrectnessResultDto> {
    if (aiResult.valid === 'INVALID' || aiResult.translations.length === 0) {
      return aiResult;
    }

    const rawInput = normalizeWordInput(input);

    try {
      if (aiResult.direction === 'NATIVE_TO_TARGET') {
        const ids = await this.lexemeRepository.saveNativeToTarget(aiResult);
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
        return toCheckWordResult(
          aiResult.input,
          lexeme,
          aiResult.output ?? lexeme.lemma,
          aiResult.valid === 'TYPO' ? 'TYPO' : 'VALID',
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
}

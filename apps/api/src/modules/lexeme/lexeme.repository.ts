import { Injectable } from '@nestjs/common';
import type { TCheckCardCorrectnessResultDto } from 'types';
import { PrismaService } from '../prisma/prisma.service';
import {
  PartOfSpeech,
  WordAliasKind,
  WordFrequency,
} from '../../../generated/prisma/enums';
import type { Prisma } from '../../../generated/prisma/client';

type Tx = Prisma.TransactionClient;
type MeaningInput = TCheckCardCorrectnessResultDto['translations'][number];

const meaningsInclude = {
  meanings: {
    orderBy: { position: 'asc' as const },
  },
};

const meaningKey = (translation: string, partOfSpeech: string) =>
  `${partOfSpeech}:${translation.trim().toLowerCase()}`;

@Injectable()
export class LexemeRepository {
  constructor(private readonly prisma: PrismaService) { }

  async updateMeaningImageUrl(id: string, imageUrl: string) {
    return this.prisma.lexemeMeaning.update({
      where: { id },
      data: { imageUrl },
      select: { id: true, imageUrl: true },
    });
  }

  async findAlias(
    targetLanguageCode: string,
    nativeLanguageCode: string,
    rawInput: string,
  ) {
    return this.prisma.lexemeAlias.findUnique({
      where: {
        targetLanguageCode_nativeLanguageCode_rawInput: {
          targetLanguageCode,
          nativeLanguageCode,
          rawInput,
        },
      },
      include: {
        lexeme: { include: meaningsInclude },
      },
    });
  }

  async findByLemma(
    targetLanguageCode: string,
    nativeLanguageCode: string,
    lemma: string,
  ) {
    return this.prisma.lexeme.findUnique({
      where: {
        targetLanguageCode_nativeLanguageCode_lemma: {
          targetLanguageCode,
          nativeLanguageCode,
          lemma,
        },
      },
      include: meaningsInclude,
    });
  }

  async saveTargetToNative(
    rawInput: string,
    lemma: string,
    aiResult: TCheckCardCorrectnessResultDto,
  ) {
    const { targetLanguageCode, nativeLanguageCode } = aiResult;
    const correctedForm = (aiResult.output ?? lemma).trim();
    const kind =
      aiResult.valid === 'TYPO' ? WordAliasKind.TYPO : WordAliasKind.FORM;

    return this.prisma.$transaction(async (tx) => {
      const lexeme = await this.upsertLexeme(
        tx,
        targetLanguageCode,
        nativeLanguageCode,
        lemma,
        aiResult.frequency,
      );

      if (!lexeme.meaningsComplete) {
        await this.ensureMeanings(tx, lexeme.id, aiResult.translations);
        await tx.lexeme.update({
          where: { id: lexeme.id },
          data: {
            meaningsComplete: true,
            frequency: aiResult.frequency ?? lexeme.frequency,
          },
        });
      }

      await tx.lexemeAlias.upsert({
        where: {
          targetLanguageCode_nativeLanguageCode_rawInput: {
            targetLanguageCode,
            nativeLanguageCode,
            rawInput,
          },
        },
        update: { kind, correctedForm, lexemeId: lexeme.id },
        create: {
          rawInput,
          targetLanguageCode,
          nativeLanguageCode,
          kind,
          correctedForm,
          lexemeId: lexeme.id,
        },
      });

      return tx.lexeme.findUniqueOrThrow({
        where: { id: lexeme.id },
        include: meaningsInclude,
      });
    });
  }

  async saveNativeToTarget(
    aiResult: TCheckCardCorrectnessResultDto,
  ): Promise<string[]> {
    const { targetLanguageCode, nativeLanguageCode } = aiResult;

    return this.prisma.$transaction(async (tx) => {
      const ids: string[] = [];

      for (const item of aiResult.translations) {
        const lexeme = await this.upsertLexeme(
          tx,
          targetLanguageCode,
          nativeLanguageCode,
          item.word.trim().toLowerCase(),
          null,
        );
        const [meaningId] = await this.ensureMeanings(tx, lexeme.id, [item]);
        ids.push(meaningId);
      }

      return ids;
    });
  }

  private upsertLexeme(
    tx: Tx,
    targetLanguageCode: string,
    nativeLanguageCode: string,
    lemma: string,
    frequency: WordFrequency | null,
  ) {
    return tx.lexeme.upsert({
      where: {
        targetLanguageCode_nativeLanguageCode_lemma: {
          targetLanguageCode,
          nativeLanguageCode,
          lemma,
        },
      },
      update: {},
      create: { lemma, targetLanguageCode, nativeLanguageCode, frequency },
    });
  }

  private async ensureMeanings(
    tx: Tx,
    lexemeId: string,
    items: MeaningInput[],
  ): Promise<string[]> {
    const existing = await tx.lexemeMeaning.findMany({
      where: { lexemeId },
      select: { id: true, translation: true, partOfSpeech: true },
    });

    const idsByKey = new Map(
      existing.map((m) => [meaningKey(m.translation, m.partOfSpeech), m.id]),
    );
    let nextPosition = existing.length;
    const ids: string[] = [];

    for (const item of items) {
      const key = meaningKey(item.translation, item.partOfSpeech);
      let id = idsByKey.get(key);

      if (!id) {
        const created = await tx.lexemeMeaning.create({
          data: {
            lexemeId,
            word: item.word,
            translation: item.translation,
            partOfSpeech: item.partOfSpeech,
            cefrLevel: item.cefrLevel,
            explanation: item.explanation,
            explanationTranslation: item.explanationTranslation,
            synonyms: item.synonyms,
            example: item.example,
            exampleTranslation: item.exampleTranslation,
            position: nextPosition++,
          },
          select: { id: true },
        });
        id = created.id;
        idsByKey.set(key, id);
      }

      ids.push(id);
    }

    return ids;
  }

  /**
   * Привязывает кастомную карточку пользователя к найденному в базе знаний LexemeMeaning
   * (не затирая пользовательские word и meaning), если у пользователя ещё нет карточки с этим meaningId.
   */
  async linkUserCardMeaningIfFree(params: {
    userCardId: string;
    userLanguageId: string;
    lexemeMeaningId: string;
    partOfSpeech: PartOfSpeech;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const card = await tx.userCard.findUnique({
        where: { id: params.userCardId },
        select: { id: true, lexemeMeaningId: true, partOfSpeech: true },
      });

      if (!card || card.lexemeMeaningId !== null) return;

      const conflict = await tx.userCard.findUnique({
        where: {
          userLanguageId_lexemeMeaningId: {
            userLanguageId: params.userLanguageId,
            lexemeMeaningId: params.lexemeMeaningId,
          },
        },
        select: { id: true },
      });

      if (conflict) return;

      await tx.userCard.update({
        where: { id: params.userCardId },
        data: {
          lexemeMeaningId: params.lexemeMeaningId,
          ...(card.partOfSpeech === null
            ? { partOfSpeech: params.partOfSpeech }
            : {}),
        },
      });
    });
  }
}

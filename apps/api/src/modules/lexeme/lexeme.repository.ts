import { Injectable } from '@nestjs/common';
import type { TAuditLexemeResult } from 'contracts';
import type { TCheckCardCorrectnessResultDto } from 'types';
import { PrismaService } from '../prisma/prisma.service';
import {
  AuditConfidence,
  LexemeAuditStatus,
  LexemeAuditTrigger,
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

  async findMissingImageMeanings(limit: number) {
    const userWords = await this.prisma.lexemeMeaning.findMany({
      where: {
        imageUrl: null,
        userCards: { some: {} },
      },
      include: { lexeme: { select: { targetLanguageCode: true } } },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      take: limit,
    });

    if (userWords.length >= limit) {
      return userWords;
    }

    const remaining = limit - userWords.length;
    const excludeIds = userWords.map((item) => item.id);
    const otherWords = await this.prisma.lexemeMeaning.findMany({
      where: {
        imageUrl: null,
        ...(excludeIds.length > 0 ? { id: { notIn: excludeIds } } : {}),
      },
      include: { lexeme: { select: { targetLanguageCode: true } } },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      take: remaining,
    });

    return [...userWords, ...otherWords];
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
      const incomingBreakdown = aiResult.wordBreakdown
        ? (aiResult.wordBreakdown as Prisma.InputJsonValue)
        : undefined;

      const lexeme = await this.upsertLexeme(
        tx,
        targetLanguageCode,
        nativeLanguageCode,
        lemma,
        aiResult.frequency,
        incomingBreakdown,
      );

      const shouldFillBreakdown =
        incomingBreakdown !== undefined && lexeme.wordBreakdown === null;

      if (!lexeme.meaningsComplete) {
        await this.ensureMeanings(tx, lexeme.id, aiResult.translations);
        await tx.lexeme.update({
          where: { id: lexeme.id },
          data: {
            meaningsComplete: true,
            frequency: aiResult.frequency ?? lexeme.frequency,
            ...(shouldFillBreakdown ? { wordBreakdown: incomingBreakdown } : {}),
          },
        });
      } else if (shouldFillBreakdown) {
        await tx.lexeme.update({
          where: { id: lexeme.id },
          data: { wordBreakdown: incomingBreakdown },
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
    wordBreakdown?: Prisma.InputJsonValue,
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
      create: {
        lemma,
        targetLanguageCode,
        nativeLanguageCode,
        frequency,
        ...(wordBreakdown !== undefined ? { wordBreakdown } : {}),
      },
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

  async findExistingCompleteLemmas(
    targetLanguageCode: string,
    nativeLanguageCode: string,
    lemmas: string[],
  ): Promise<Set<string>> {
    if (lemmas.length === 0) return new Set();

    const rows = await this.prisma.lexeme.findMany({
      where: {
        targetLanguageCode,
        nativeLanguageCode,
        meaningsComplete: true,
        lemma: { in: lemmas },
      },
      select: { lemma: true },
    });

    return new Set(rows.map((row) => row.lemma));
  }

  async findLexemesPendingAudit(params: {
    targetLanguageCode: string;
    nativeLanguageCode: string;
    currentAuditVersion: number;
    limit: number;
  }) {
    return this.prisma.lexeme.findMany({
      where: {
        targetLanguageCode: params.targetLanguageCode,
        nativeLanguageCode: params.nativeLanguageCode,
        meanings: { some: {} },
        OR: [
          { auditedAt: null },
          { auditVersion: { lt: params.currentAuditVersion } },
        ],
      },
      include: meaningsInclude,
      orderBy: [{ auditVersion: 'asc' }, { updatedAt: 'asc' }],
      take: params.limit,
    });
  }

  async applyAuditOutcome(params: {
    lexemeId: string;
    currentAuditVersion: number;
    trigger: LexemeAuditTrigger;
    status: LexemeAuditStatus;
    confidence: AuditConfidence;
    reason: string;
    beforeJson: Prisma.InputJsonValue;
    afterJson?: Prisma.InputJsonValue;
    frequency?: WordFrequency | null;
    patches?: TAuditLexemeResult['patches'];
  }) {
    return this.prisma.$transaction(async (tx) => {
      if (params.status === LexemeAuditStatus.APPLIED && params.patches?.length) {
        const ownedMeanings = await tx.lexemeMeaning.findMany({
          where: { lexemeId: params.lexemeId },
          select: { id: true },
        });
        const ownedIds = new Set(ownedMeanings.map((item) => item.id));

        for (const patch of params.patches) {
          if (!ownedIds.has(patch.id)) continue;

          await tx.lexemeMeaning.update({
            where: { id: patch.id },
            data: {
              ...(patch.word !== undefined ? { word: patch.word } : {}),
              ...(patch.translation !== undefined
                ? { translation: patch.translation }
                : {}),
              ...(patch.partOfSpeech !== undefined
                ? { partOfSpeech: patch.partOfSpeech }
                : {}),
              ...(patch.cefrLevel !== undefined
                ? { cefrLevel: patch.cefrLevel }
                : {}),
              ...(patch.explanation !== undefined
                ? { explanation: patch.explanation }
                : {}),
              ...(patch.explanationTranslation !== undefined
                ? { explanationTranslation: patch.explanationTranslation }
                : {}),
              ...(patch.synonyms !== undefined
                ? { synonyms: patch.synonyms }
                : {}),
              ...(patch.example !== undefined
                ? { example: patch.example }
                : {}),
              ...(patch.exampleTranslation !== undefined
                ? { exampleTranslation: patch.exampleTranslation }
                : {}),
              ...(patch.ipa !== undefined ? { ipa: patch.ipa } : {}),
            },
          });
        }
      }

      await tx.lexeme.update({
        where: { id: params.lexemeId },
        data: {
          auditedAt: new Date(),
          auditVersion: params.currentAuditVersion,
          ...(params.status === LexemeAuditStatus.APPLIED &&
          params.frequency !== undefined
            ? { frequency: params.frequency }
            : {}),
        },
      });

      await tx.lexemeAuditLog.create({
        data: {
          lexemeId: params.lexemeId,
          trigger: params.trigger,
          status: params.status,
          confidence: params.confidence,
          reason: params.reason,
          beforeJson: params.beforeJson,
          ...(params.afterJson !== undefined
            ? { afterJson: params.afterJson }
            : {}),
        },
      });
    });
  }
}

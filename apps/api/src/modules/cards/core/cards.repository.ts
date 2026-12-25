import { Injectable } from '@nestjs/common';
import type { TAddCardExampleDto } from 'types';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CardOrigin,
  CardState,
  PartOfSpeech,
  UserCardStatus,
} from '../../../../generated/prisma/enums';

export interface SaveUserCardInput {
  userId: string;
  userLanguageId: string;
  languageId: string;
  lexemeMeaningId: string | null;
  word: string;
  meaning: string;
  hasCustomTranslation: boolean;
  partOfSpeech: PartOfSpeech | null;
  origin: CardOrigin;
  examples?: TAddCardExampleDto[];
}

const userCardInclude = {
  lexemeMeaning: {
    include: {
      lexeme: true,
    },
  },
  language: true,
  userCardExamples: {
    orderBy: { position: 'asc' as const },
  },
};

@Injectable()
export class CardsRepository {
  constructor(private readonly prisma: PrismaService) { }

  async findManyByCardPackId(cardPackId: string) {
    return await this.prisma.lexemeMeaning.findMany({
      where: {
        cardPackCards: {
          some: {
            cardPackId,
          },
        },
      },
      include: {
        lexeme: true,
      },
    });
  }

  async findManyCardsByIds(cardsIds: string[]) {
    return await this.prisma.lexemeMeaning.findMany({
      where: {
        id: {
          in: cardsIds,
        },
      },
    });
  }

  async findOneById(id: string) {
    return await this.prisma.lexemeMeaning.findFirst({
      where: {
        id,
      },
      include: {
        lexeme: true,
      },
    });
  }

  async findMeaningsWithLexeme(meaningIds: string[]) {
    return this.prisma.lexemeMeaning.findMany({
      where: { id: { in: meaningIds } },
      include: { lexeme: true },
    });
  }

  async findUserLanguagesByCodes(userId: string, languageCodes: string[]) {
    return this.prisma.userLanguage.findMany({
      where: {
        userId,
        language: { code: { in: languageCodes } },
      },
      select: {
        id: true,
        languageId: true,
        language: { select: { code: true } },
      },
    });
  }

  async findExistingUserCardIdsByMeanings(
    userId: string,
    targetLanguageCode: string,
    meaningIds: string[],
  ): Promise<Map<string, string>> {
    if (meaningIds.length === 0) {
      return new Map();
    }

    const existing = await this.prisma.userCard.findMany({
      where: {
        userId,
        isExcluded: false,
        lexemeMeaningId: { in: meaningIds },
        language: { code: targetLanguageCode },
      },
      select: {
        id: true,
        lexemeMeaningId: true,
      },
    });

    const byMeaningId = new Map<string, string>();
    for (const card of existing) {
      if (card.lexemeMeaningId) {
        byMeaningId.set(card.lexemeMeaningId, card.id);
      }
    }
    return byMeaningId;
  }

  async findUserNativeLanguageCode(userId: string): Promise<string> {
    const info = await this.prisma.userInfo.findUnique({
      where: { userId },
      select: {
        uiLocale: true,
        nativeLanguage: { select: { code: true } },
      },
    });

    return info?.nativeLanguage?.code ?? info?.uiLocale ?? 'ru';
  }

  async saveUserCards(items: SaveUserCardInput[]) {
    return this.prisma.$transaction(async (tx) => {
      const savedIds: string[] = [];

      for (const item of items) {
        const existing = item.lexemeMeaningId
          ? await tx.userCard.findUnique({
            where: {
              userLanguageId_lexemeMeaningId: {
                userLanguageId: item.userLanguageId,
                lexemeMeaningId: item.lexemeMeaningId,
              },
            },
            include: {
              _count: { select: { userCardExamples: true } },
            },
          })
          : await tx.userCard.findFirst({
            where: {
              userLanguageId: item.userLanguageId,
              lexemeMeaningId: null,
              word: { equals: item.word, mode: 'insensitive' },
              meaning: { equals: item.meaning, mode: 'insensitive' },
            },
            include: {
              _count: { select: { userCardExamples: true } },
            },
          });

        if (existing) {
          const basePos = existing._count.userCardExamples;

          if (
            existing.isExcluded ||
            (item.hasCustomTranslation && existing.meaning !== item.meaning) ||
            (item.examples && item.examples.length > 0)
          ) {
            await tx.userCard.update({
              where: { id: existing.id },
              data: {
                ...(existing.isExcluded
                  ? {
                    isExcluded: false,
                    status: UserCardStatus.NEW,
                    state: CardState.NEW,
                    selfMarkedKnown: false,
                    knownVerifiedAt: null,
                    introducedAt: null,
                    due: null,
                  }
                  : {}),
                ...(item.hasCustomTranslation ? { meaning: item.meaning } : {}),
                ...(item.examples && item.examples.length > 0
                  ? {
                    userCardExamples: {
                      create: item.examples.map((ex, idx) => ({
                        sentence: ex.sentence,
                        translation: ex.translation,
                        position: basePos + idx,
                      })),
                    },
                  }
                  : {}),
              },
            });
          }

          savedIds.push(existing.id);
          continue;
        }

        const created = await tx.userCard.create({
          data: {
            userId: item.userId,
            userLanguageId: item.userLanguageId,
            languageId: item.languageId,
            lexemeMeaningId: item.lexemeMeaningId,
            word: item.word,
            meaning: item.meaning,
            partOfSpeech: item.partOfSpeech,
            origin: item.origin,
            status: UserCardStatus.NEW,
            ...(item.examples && item.examples.length > 0
              ? {
                userCardExamples: {
                  create: item.examples.map((ex, idx) => ({
                    sentence: ex.sentence,
                    translation: ex.translation,
                    position: idx,
                  })),
                },
              }
              : {}),
          },
          select: { id: true },
        });

        savedIds.push(created.id);
      }

      const uniqueIds = [...new Set(savedIds)];
      const cards = await tx.userCard.findMany({
        where: { id: { in: uniqueIds } },
        include: userCardInclude,
      });

      const byId = new Map(cards.map((c) => [c.id, c]));
      return uniqueIds
        .map((id) => byId.get(id))
        .filter((c): c is NonNullable<typeof c> => Boolean(c));
    });
  }
}

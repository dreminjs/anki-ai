import { Prisma } from '../../../generated/prisma/client.js';
import type { TCardPackSortBy, TCuratedPackCategory } from 'types';
import {
  INTEREST_KEYS_BY_CATEGORY,
  KEY_SNIPPETS_BY_CATEGORY,
  LEGACY_TAGS_BY_CATEGORY,
} from './card-packs.mapper.js';

export const DEFAULT_CARD_PACKS_LIMIT = 40;
export const MAX_CARD_PACKS_LIMIT = 60;

export class CardPackQueryBuilder {
  private readonly where: Prisma.CardPackWhereInput = {};
  private cursorObj?: Prisma.CardPackWhereUniqueInput;
  private skipCount?: number;
  private takeCount: number = DEFAULT_CARD_PACKS_LIMIT + 1;
  private orderBy: Prisma.CardPackOrderByWithRelationInput[] = [
    { interest: { interestCategory: { name: 'asc' } } },
    { interest: { name: 'asc' } },
    { id: 'asc' },
  ];

  withInterest(interestId?: string, interestIds?: string[] | string): this {
    const normalizedIds = Array.isArray(interestIds)
      ? interestIds.flatMap((id) =>
          id
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean),
        )
      : typeof interestIds === 'string'
        ? interestIds
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean)
        : [];

    if (normalizedIds.length > 0) {
      this.where.interestId = { in: normalizedIds };
    } else if (interestId) {
      this.where.interestId = interestId;
    }
    return this;
  }

  withCategory(interestCategoryId?: string): this {
    if (interestCategoryId) {
      this.where.interest = {
        interestCategoryId,
      };
    }
    return this;
  }

  withCuratedCategory(category?: TCuratedPackCategory): this {
    if (!category) return this;

    const interestKeys = [...INTEREST_KEYS_BY_CATEGORY[category]];
    const ownSnippets = KEY_SNIPPETS_BY_CATEGORY[category];
    const legacyTags = LEGACY_TAGS_BY_CATEGORY[category] ?? [];

    const allOtherSnippets = (
      Object.entries(KEY_SNIPPETS_BY_CATEGORY) as Array<
        [TCuratedPackCategory, readonly string[]]
      >
    )
      .filter(([cat]) => cat !== category)
      .flatMap(([, snippets]) => snippets);

    const orClauses: Prisma.CardPackWhereInput[] = [
      { categoryTag: category },
    ];

    if (ownSnippets.length > 0) {
      orClauses.push({
        AND: [
          {
            OR: [
              { categoryTag: null },
              { categoryTag: { in: ['students', 'exams', 'slang', 'daily'] } },
            ],
          },
          {
            OR: ownSnippets.map((snippet) => ({
              key: { contains: snippet, mode: 'insensitive' as const },
            })),
          },
        ],
      });
    }

    if (legacyTags.length > 0) {
      orClauses.push({
        AND: [
          { categoryTag: { in: [...legacyTags] } },
          ...(allOtherSnippets.length > 0
            ? [
                {
                  NOT: {
                    OR: allOtherSnippets.map((snippet) => ({
                      key: { contains: snippet, mode: 'insensitive' as const },
                    })),
                  },
                },
              ]
            : []),
        ],
      });
    }

    if (interestKeys.length > 0) {
      orClauses.push({
        AND: [
          { categoryTag: null },
          { interest: { key: { in: interestKeys } } },
          ...(allOtherSnippets.length > 0
            ? [
                {
                  NOT: {
                    OR: allOtherSnippets.map((snippet) => ({
                      key: { contains: snippet, mode: 'insensitive' as const },
                    })),
                  },
                },
              ]
            : []),
        ],
      });
    }

    const condition: Prisma.CardPackWhereInput = { OR: orClauses };

    const existingAnd = Array.isArray(this.where.AND)
      ? this.where.AND
      : this.where.AND
        ? [this.where.AND]
        : [];

    this.where.AND = [...existingAnd, condition];
    return this;
  }

  withLanguage(languageId?: string, languageCode?: string): this {
    if (languageId) {
      this.where.languageId = languageId;
    } else if (languageCode) {
      const normalizedCode = languageCode.trim().toLowerCase();
      if (normalizedCode) {
        this.where.language = {
          code: normalizedCode,
        };
      }
    }
    return this;
  }

  withLevel(level?: string): this {
    if (level && level !== 'ALL') {
      this.where.level = level.trim().toUpperCase();
    }
    return this;
  }

  withSort(sortBy?: TCardPackSortBy): this {
    if (sortBy === 'id') {
      this.orderBy = [{ id: 'asc' }];
    } else {
      this.orderBy = [
        { interest: { interestCategory: { name: 'asc' } } },
        { interest: { name: 'asc' } },
        { id: 'asc' },
      ];
    }
    return this;
  }

  withPagination(cursor?: string, limit?: number | string): this {
    if (cursor) {
      this.cursorObj = { id: cursor };
      this.skipCount = 1;
    }

    const parsedLimit =
      limit !== undefined ? Number(limit) : DEFAULT_CARD_PACKS_LIMIT;
    const safeLimit =
      Number.isInteger(parsedLimit) && parsedLimit > 0
        ? Math.min(parsedLimit, MAX_CARD_PACKS_LIMIT)
        : DEFAULT_CARD_PACKS_LIMIT;

    this.takeCount = safeLimit + 1;
    return this;
  }

  getLimit(limit?: number | string): number {
    const parsedLimit =
      limit !== undefined ? Number(limit) : DEFAULT_CARD_PACKS_LIMIT;
    return Number.isInteger(parsedLimit) && parsedLimit > 0
      ? Math.min(parsedLimit, MAX_CARD_PACKS_LIMIT)
      : DEFAULT_CARD_PACKS_LIMIT;
  }

  build(): Prisma.CardPackFindManyArgs {
    return {
      where: this.where,
      ...(this.cursorObj
        ? { cursor: this.cursorObj, skip: this.skipCount }
        : {}),
      take: this.takeCount,
      orderBy: this.orderBy,
    };
  }
}

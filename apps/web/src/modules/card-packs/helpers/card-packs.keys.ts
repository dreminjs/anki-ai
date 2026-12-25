import type { GetCardPacksParams } from '../models/card-pack.interface';

const normalizeListParams = (params: GetCardPacksParams) => ({
  interestId: params.interestId,
  interestIds: params.interestIds ? [...params.interestIds].sort() : undefined,
  interestCategoryId: params.interestCategoryId,
  languageId: params.languageId,
  languageCode: params.languageCode,
  level: params.level,
  sortBy: params.sortBy,
  limit: params.limit,
});

export const cardPacksKeys = {
  all: ['card-packs'] as const,
  list: (params: GetCardPacksParams) =>
    [
      ...cardPacksKeys.all,
      'list',
      { ...normalizeListParams(params), cursor: params.cursor },
    ] as const,
  infinite: (params: Omit<GetCardPacksParams, 'cursor'>) =>
    [...cardPacksKeys.all, 'infinite', normalizeListParams(params)] as const,
  detail: (id: string) => [...cardPacksKeys.all, 'detail', id] as const,
};

import type { GetCardPacksParams } from '../models/card-pack.interface';

export const cardPacksKeys = {
  all: ['card-packs'] as const,
  list: (params: GetCardPacksParams) =>
    [
      ...cardPacksKeys.all,
      'list',
      {
        interestId: params.interestId,
        interestIds: params.interestIds
          ? [...params.interestIds].sort()
          : undefined,
        cursor: params.cursor,
        limit: params.limit,
      },
    ] as const,
  detail: (id: string) => [...cardPacksKeys.all, 'detail', id] as const,
};

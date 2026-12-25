import { useInfiniteQuery } from '@tanstack/react-query';
import { cardPacksKeys } from '../helpers/card-packs.keys';
import type { GetCardPacksParams } from '../models/card-pack.interface';
import { getCardPacks } from '../services/card-packs.service';

const DEFAULT_PAGE_SIZE = 12;

export const useCardPacksInfiniteQuery = (
  params: Omit<GetCardPacksParams, 'cursor'>,
  enabled = true,
) => {
  const limit = params.limit ?? DEFAULT_PAGE_SIZE;

  return useInfiniteQuery({
    queryKey: cardPacksKeys.infinite({ ...params, limit }),
    queryFn: ({ pageParam }) =>
      getCardPacks({
        ...params,
        limit,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    enabled,
    staleTime: 1000 * 60 * 5,
  });
};

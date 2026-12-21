import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';
import { wordsKeys } from '../helpers/words.keys';
import type { UserWordStatus } from '../models/words.interface';
import { getMyCards } from '../services/words.service';

export interface UseGetMyCardsParams {
  status?: UserWordStatus;
  search?: string;
  limit?: number;
}

export function useGetMyCardsQuery({
  status,
  search,
  limit = 20,
}: UseGetMyCardsParams = {}) {
  return useInfiniteQuery({
    queryKey: wordsKeys.myCards({ status, search }),
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      getMyCards({
        status,
        search,
        cursor: pageParam,
        limit,
      }),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60,
  });
}

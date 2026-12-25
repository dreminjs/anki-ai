import { useInfiniteQuery } from '@tanstack/react-query';
import { practiceKeys } from '../helpers/practice.keys';
import { getPracticeAnswers } from '../services/practice.service';

export function usePracticeAnswersQuery() {
  return useInfiniteQuery({
    queryKey: practiceKeys.answers,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => getPracticeAnswers(pageParam),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? (lastPage.nextCursor ?? undefined) : undefined,
    refetchInterval: (query) => {
      const hasPending = query.state.data?.pages.some((page) =>
        page.items.some((item) => item.status === 'PENDING'),
      );
      return hasPending ? 2000 : false;
    },
  });
}

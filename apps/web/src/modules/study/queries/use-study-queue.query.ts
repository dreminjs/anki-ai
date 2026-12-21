import { useQuery } from '@tanstack/react-query';
import { studyKeys } from '../helpers/study.keys';
import { getStudyQueue } from '../services/study.service';

export function useStudyQueueQuery(limit = 20) {
  return useQuery({
    queryKey: studyKeys.queue(limit),
    queryFn: () => getStudyQueue(limit),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });
}

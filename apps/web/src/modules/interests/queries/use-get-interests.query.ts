import { useQuery } from '@tanstack/react-query';
import { interestsKeys } from '../helpers/interests.keys';
import { getInterests } from '../services/interests.service';

const INTERESTS_STALE_TIME = 1000 * 60 * 10;

export const useGetInterestsQuery = () =>
  useQuery({
    queryKey: interestsKeys.list(),
    queryFn: getInterests,
    staleTime: INTERESTS_STALE_TIME,
  });

export const usePrefetchInterests = () =>
  useQuery({
    queryKey: interestsKeys.list(),
    queryFn: getInterests,
    staleTime: INTERESTS_STALE_TIME,
    notifyOnChangeProps: [],
  });

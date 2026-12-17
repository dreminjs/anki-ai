import { useQuery } from '@tanstack/react-query';
import { userKeys } from '../helpers/user.keys';
import { getMe } from '../services/user.service';

interface UseGetMeQueryOptions {
  enabled?: boolean;
}

export const useGetMeQuery = ({ enabled = true }: UseGetMeQueryOptions = {}) =>
  useQuery({
    queryKey: userKeys.me(),
    queryFn: getMe,
    enabled,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
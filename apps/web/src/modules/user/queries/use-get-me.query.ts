import { useQuery } from '@tanstack/react-query';
import { userKeys } from '../helpers/user.keys';
import { getMe } from '../services/user.service';

export const useGetMeQuery = () =>
  useQuery({
    queryKey: userKeys.me(),
    queryFn: getMe,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });

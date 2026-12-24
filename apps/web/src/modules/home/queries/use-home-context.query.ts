import { useQuery } from '@tanstack/react-query';
import { homeKeys } from '../helpers/home.keys';
import { fetchHomeContext } from '../services/home.service';

export function useHomeContextQuery() {
  return useQuery({
    queryKey: [...homeKeys.overview(), 'context'],
    queryFn: fetchHomeContext,
    staleTime: 1000 * 60 * 5,
  });
}

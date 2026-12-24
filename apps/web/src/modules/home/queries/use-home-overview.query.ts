import { useQuery } from '@tanstack/react-query';
import { homeKeys } from '../helpers/home.keys';
import { fetchHomeOverview } from '../services/home.service';

export function useHomeOverviewQuery() {
  return useQuery({
    queryKey: homeKeys.overview(),
    queryFn: () => fetchHomeOverview(),
    staleTime: 1000 * 60 * 2,
  });
}

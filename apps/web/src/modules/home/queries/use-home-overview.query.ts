import { useQuery } from '@tanstack/react-query';
import { getAccessToken } from '../../infra/api';
import { useGetMeQuery } from '../../user';
import { homeKeys } from '../helpers/home.keys';
import { fetchHomeOverview } from '../services/home.service';

export function useHomeOverviewQuery() {
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });
  const username = user?.userInfo?.username ?? null;

  return useQuery({
    queryKey: [...homeKeys.overview(), username],
    queryFn: () => fetchHomeOverview({ username }),
    staleTime: 1000 * 60 * 2,
  });
}

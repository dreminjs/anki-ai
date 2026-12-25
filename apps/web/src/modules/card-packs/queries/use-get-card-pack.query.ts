import { useQuery } from '@tanstack/react-query';
import { cardPacksKeys } from '../helpers/card-packs.keys';
import { getCardPackById } from '../services/card-packs.service';

export interface UseGetCardPackOptions {
  enabled?: boolean;
  profileId?: string | null;
}

export const useGetCardPackQuery = (
  id: string,
  options?: boolean | UseGetCardPackOptions,
) => {
  const resolved =
    typeof options === 'boolean' ? { enabled: options } : (options ?? {});
  const enabled = resolved.enabled ?? true;
  const profileId = resolved.profileId ?? null;

  return useQuery({
    queryKey: cardPacksKeys.detail(id, profileId),
    queryFn: () => getCardPackById(id, profileId),
    enabled: enabled && Boolean(id),
    staleTime: 1000 * 60 * 5,
  });
};

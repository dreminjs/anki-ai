import { useQuery } from '@tanstack/react-query';
import { cardPacksKeys } from '../helpers/card-packs.keys';
import { getCardPackById } from '../services/card-packs.service';

export const useGetCardPackQuery = (id: string, enabled = true) =>
  useQuery({
    queryKey: cardPacksKeys.detail(id),
    queryFn: () => getCardPackById(id),
    enabled: enabled && Boolean(id),
    staleTime: 1000 * 60 * 5,
  });

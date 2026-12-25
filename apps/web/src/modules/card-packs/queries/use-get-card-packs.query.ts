import { useQuery } from '@tanstack/react-query';
import { cardPacksKeys } from '../helpers/card-packs.keys';
import type { GetCardPacksParams } from '../models/card-pack.interface';
import { getCardPacks } from '../services/card-packs.service';

export const useGetCardPacksQuery = (
  params: GetCardPacksParams,
  enabled = true,
) =>
  useQuery({
    queryKey: cardPacksKeys.list(params),
    queryFn: () => getCardPacks(params),
    select: (page) => page.items,
    enabled,
    staleTime: 1000 * 60 * 5,
  });

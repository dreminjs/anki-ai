import { apiClient } from '../../infra/api';
import type {
  CardPackItem,
  GetCardPacksParams,
} from '../models/card-pack.interface';

export const getCardPacks = async (
  params: GetCardPacksParams,
): Promise<CardPackItem[]> => {
  const { interestIds, ...rest } = params;
  const { data } = await apiClient.get<CardPackItem[]>('/card-packs', {
    params: {
      ...rest,
      ...(interestIds?.length ? { interestIds: interestIds.join(',') } : {}),
    },
  });
  return data;
};

import type {
  TAddUserCardsFromPackDto,
  TImportPackCardsBodyDto,
  TImportPackCardsResultDto,
} from 'types';
import { apiClient } from '../../infra/api';
import type {
  CardPackDetail,
  CardPacksPageResponse,
  GetCardPacksParams,
} from '../models/card-pack.interface';

export const getCardPacks = async (
  params: GetCardPacksParams,
): Promise<CardPacksPageResponse> => {
  const { interestIds, ...rest } = params;
  const { data } = await apiClient.get<CardPacksPageResponse>('/card-packs', {
    params: {
      ...rest,
      ...(interestIds?.length ? { interestIds: interestIds.join(',') } : {}),
    },
  });
  return data;
};

export const getCardPackById = async (
  id: string,
  profileId?: string | null,
): Promise<CardPackDetail> => {
  const { data } = await apiClient.get<CardPackDetail>(`/card-packs/${id}`, {
    params: profileId ? { profileId } : undefined,
  });
  return data;
};

export const addCardsFromPack = async (
  dto: TAddUserCardsFromPackDto,
): Promise<unknown> => {
  const { data } = await apiClient.post('/user-cards/from-pack', dto);
  return data;
};

export const importCardsFromPack = async (
  dto: TImportPackCardsBodyDto,
): Promise<TImportPackCardsResultDto> => {
  const { data } = await apiClient.post<TImportPackCardsResultDto>(
    '/user-cards/import-pack',
    dto,
  );
  return data;
};

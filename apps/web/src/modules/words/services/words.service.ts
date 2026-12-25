import type { TAddCardsDto, TCheckCardCorrectnessResultDto } from 'types';
import { apiClient } from '../../infra/api';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type {
  SaveWordCardItem,
  UserCardsPageResponse,
  UserWordCard,
  UserWordStatus,
} from '../models/words.interface';

export async function checkWordForCard(params: {
  content: string;
  targetLanguageCode: string;
  nativeLanguageCode: string;
}): Promise<TCheckCardCorrectnessResultDto> {
  const { data } = await apiClient.post<TCheckCardCorrectnessResultDto>(
    '/cards/check-word',
    {
      content: params.content.trim(),
      targetLanguageCode: params.targetLanguageCode,
      nativeLanguageCode: params.nativeLanguageCode,
      direction: 'AUTO',
    },
  );
  return data;
}

export async function createUserCards(
  items: SaveWordCardItem[],
): Promise<void> {
  if (items.length === 0) {
    return;
  }

  const payload: TAddCardsDto = {
    cards: items.map((item) => {
      const trimmedExample = item.customExample?.trim();
      const examples = trimmedExample
        ? [{ sentence: trimmedExample }]
        : undefined;

      if (item.meaningId) {
        return {
          meaningId: item.meaningId,
          translation: item.translation.trim(),
          examples,
        };
      }

      return {
        word: item.word.trim(),
        translation: item.translation.trim(),
        targetLanguageCode: item.targetLanguageCode,
        partOfSpeech: item.partOfSpeech,
        examples,
      };
    }),
  };

  await apiClient.post('/cards', payload);
}

export async function getMyCards(params?: {
  status?: UserWordStatus;
  search?: string;
  cursor?: string;
  limit?: number;
  languageCode?: string;
}): Promise<UserCardsPageResponse> {
  const effectiveLanguageCode =
    params?.languageCode ??
    useActiveLanguageStore.getState().activeLanguageCode;

  if (!effectiveLanguageCode) {
    throw new Error('languageCode is required to fetch user cards');
  }

  const { data } = await apiClient.get<UserCardsPageResponse>('/user-cards', {
    params: {
      languageCode: effectiveLanguageCode,
      ...(params?.status ? { status: params.status } : {}),
      ...(params?.search?.trim() ? { search: params.search.trim() } : {}),
      ...(params?.cursor ? { cursor: params.cursor } : {}),
      ...(params?.limit ? { limit: params.limit } : {}),
    },
  });
  return data;
}

export async function deleteUserCard(id: string): Promise<void> {
  await apiClient.delete(`/user-cards/${id}`);
}

export async function reportCardTranslation(
  id: string,
  note?: string,
): Promise<{ card: UserWordCard; updated: boolean; note: string | null }> {
  const { data } = await apiClient.post<{
    card: UserWordCard;
    updated: boolean;
    note: string | null;
  }>(
    `/user-cards/${id}/report-translation`,
    note?.trim() ? { note: note.trim() } : {},
  );
  return data;
}

import type { TAddCardsDto, TCheckCardCorrectnessResultDto } from 'types';
import { apiClient, getAccessToken } from '../../infra/api';
import { buildFallbackLookupResult } from '../helpers/words.mock';
import type { SaveWordCardItem } from '../models/words.interface';

export async function checkWordForCard(params: {
  content: string;
  targetLanguageCode: string;
  nativeLanguageCode: string;
}): Promise<TCheckCardCorrectnessResultDto> {
  if (!getAccessToken()) {
    return buildFallbackLookupResult(
      params.content,
      params.targetLanguageCode,
      params.nativeLanguageCode,
    );
  }

  try {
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
  } catch {
    return buildFallbackLookupResult(
      params.content,
      params.targetLanguageCode,
      params.nativeLanguageCode,
    );
  }
}

export async function createUserCards(
  items: SaveWordCardItem[],
): Promise<void> {
  if (items.length === 0 || !getAccessToken()) {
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

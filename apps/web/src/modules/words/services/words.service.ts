import type { TAddCardsDto, TCheckCardCorrectnessResultDto } from 'types';
import { apiClient, getAccessToken } from '../../infra/api';
import { buildFallbackLookupResult } from '../helpers/words.mock';
import type { AddWordFormValues } from '../models/words.interface';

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
        direction: 'TARGET_TO_NATIVE',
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

export async function createUserCard(values: AddWordFormValues): Promise<void> {
  const trimmedWord = values.word.trim();
  const trimmedTranslation = values.translation.trim();
  const trimmedExample = values.example.trim();

  if (!getAccessToken()) {
    return;
  }

  const examples = trimmedExample ? [{ sentence: trimmedExample }] : undefined;

  const payload: TAddCardsDto = values.selectedMeaningId
    ? {
        cards: [
          {
            meaningId: values.selectedMeaningId,
            translation: trimmedTranslation,
            examples,
          },
        ],
      }
    : {
        cards: [
          {
            word: trimmedWord,
            translation: trimmedTranslation,
            targetLanguageCode: values.targetLanguageCode,
            partOfSpeech: values.partOfSpeech,
            examples,
          },
        ],
      };

  await apiClient.post('/cards', payload);
}

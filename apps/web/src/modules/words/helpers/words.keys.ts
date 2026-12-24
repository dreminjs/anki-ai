import type { UserWordStatus } from '../models/words.interface';

export const wordsKeys = {
  all: ['words'] as const,
  myCards: (params?: {
    status?: UserWordStatus;
    search?: string;
    languageCode?: string | null;
  }) =>
    [
      ...wordsKeys.all,
      'my-cards',
      params?.languageCode ?? 'default',
      params?.status ?? 'ALL',
      params?.search?.trim().toLowerCase() ?? '',
    ] as const,
  checkWord: (
    content: string,
    targetLanguageCode: string,
    nativeLanguageCode: string,
  ) =>
    [
      ...wordsKeys.all,
      'check',
      targetLanguageCode,
      nativeLanguageCode,
      content.trim().toLowerCase(),
    ] as const,
};

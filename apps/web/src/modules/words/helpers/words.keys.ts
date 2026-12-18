export const wordsKeys = {
  all: ['words'] as const,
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

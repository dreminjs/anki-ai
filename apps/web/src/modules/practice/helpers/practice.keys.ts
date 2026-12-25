export const practiceKeys = {
  all: ['practice'] as const,
  answers: ['practice', 'answers'] as const,
  questions: (languageCode: string) =>
    ['practice', 'questions', languageCode] as const,
};

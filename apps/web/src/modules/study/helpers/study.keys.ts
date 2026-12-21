export const studyKeys = {
  all: ['study'] as const,
  queue: (limit: number) => [...studyKeys.all, 'queue', limit] as const,
};

export const interestsKeys = {
  all: ['interests'] as const,
  list: () => [...interestsKeys.all, 'list'] as const,
};

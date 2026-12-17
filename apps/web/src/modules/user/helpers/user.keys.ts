export const userKeys = {
  all: ['user'] as const,
  me: () => [...userKeys.all, 'me'] as const,
  availableLanguages: () => [...userKeys.all, 'available-languages'] as const,
};

export const storiesKeys = {
  all: ['stories'] as const,
  list: (languageCode?: string | null) =>
    [...storiesKeys.all, 'list', languageCode ?? 'all'] as const,
  detail: (storyId: string) => [...storiesKeys.all, 'detail', storyId] as const,
};

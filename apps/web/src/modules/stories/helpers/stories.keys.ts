export const storiesKeys = {
  all: ['stories'] as const,
  list: () => [...storiesKeys.all, 'list'] as const,
  detail: (storyId: string) => [...storiesKeys.all, 'detail', storyId] as const,
};

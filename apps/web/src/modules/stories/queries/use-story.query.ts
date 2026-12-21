import { useQuery } from '@tanstack/react-query';
import { storiesKeys } from '../helpers/stories.keys';
import { getStoryById } from '../services/stories.service';

export function useStoryQuery(storyId: string | undefined) {
  return useQuery({
    queryKey: storiesKeys.detail(storyId ?? ''),
    queryFn: () => (storyId ? getStoryById(storyId) : Promise.resolve(null)),
    enabled: Boolean(storyId),
    staleTime: 1000 * 60 * 5,
  });
}

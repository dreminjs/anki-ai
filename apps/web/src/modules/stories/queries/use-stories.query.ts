import { useQuery } from '@tanstack/react-query';
import { storiesKeys } from '../helpers/stories.keys';
import { getStories } from '../services/stories.service';

export function useStoriesQuery() {
  return useQuery({
    queryKey: storiesKeys.list(),
    queryFn: () => getStories(),
    staleTime: 1000 * 60 * 5,
  });
}

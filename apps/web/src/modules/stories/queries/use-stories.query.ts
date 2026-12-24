import { useQuery } from '@tanstack/react-query';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import { storiesKeys } from '../helpers/stories.keys';
import { getStories } from '../services/stories.service';

export function useStoriesQuery() {
  const activeLanguageCode = useActiveLanguageStore(
    (state) => state.activeLanguageCode,
  );

  return useQuery({
    queryKey: storiesKeys.list(activeLanguageCode),
    queryFn: () =>
      getStories({ languageCode: activeLanguageCode ?? undefined }),
    enabled: Boolean(activeLanguageCode),
    staleTime: 1000 * 60 * 5,
  });
}

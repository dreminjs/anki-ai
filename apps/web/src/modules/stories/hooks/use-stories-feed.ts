import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import type { StoryLevelFilter } from '../models/stories.interface';
import { useStoriesQuery } from '../queries/use-stories.query';

export function useStoriesFeed() {
  const navigate = useNavigate();
  const [levelFilter, setLevelFilter] = useState<StoryLevelFilter>('ALL');

  const storiesQuery = useStoriesQuery();
  const allStories = storiesQuery.data ?? [];

  const filteredStories = useMemo(() => {
    if (levelFilter === 'ALL') {
      return allStories;
    }
    if (levelFilter === 'FAVORITES') {
      return allStories.filter((story) => Boolean(story.isFavorite));
    }
    return allStories.filter((story) => story.level === levelFilter);
  }, [allStories, levelFilter]);

  const featuredStory = useMemo(() => {
    if (levelFilter !== 'ALL') {
      return null;
    }
    return filteredStories.find((story) => story.isDaily) ?? filteredStories[0] ?? null;
  }, [filteredStories, levelFilter]);

  const remainingStories = useMemo(() => {
    if (!featuredStory) {
      return filteredStories;
    }
    return filteredStories.filter((story) => story.id !== featuredStory.id);
  }, [filteredStories, featuredStory]);

  const openStory = (storyId: string) => {
    void navigate(`/read/${storyId}`);
  };

  return {
    featuredStory,
    stories: remainingStories,
    totalCount: filteredStories.length,
    levelFilter,
    setLevelFilter,
    openStory,
    isLoading: storiesQuery.isPending,
  };
}

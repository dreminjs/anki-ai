import { useMutation, useQueryClient } from '@tanstack/react-query';
import { storiesKeys } from '../helpers/stories.keys';
import type { StoryItem, StoryReactionType } from '../models/stories.interface';
import {
  setStoryReaction,
  toggleStoryFavorite,
} from '../services/stories.service';

export function useToggleStoryFavoriteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storyId,
      isFavorite,
    }: {
      storyId: string;
      isFavorite?: boolean;
    }) => toggleStoryFavorite(storyId, isFavorite),
    onSuccess: (result) => {
      queryClient.setQueryData<StoryItem[]>(storiesKeys.list(), (prev) =>
        Array.isArray(prev)
          ? prev.map((story) =>
              story.id === result.id
                ? { ...story, isFavorite: result.isFavorite }
                : story,
            )
          : prev,
      );
      queryClient.setQueryData<StoryItem | null>(
        storiesKeys.detail(result.id),
        (prev) => (prev ? { ...prev, isFavorite: result.isFavorite } : prev),
      );
    },
  });
}

export function useSetStoryReactionMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      storyId,
      reaction,
    }: {
      storyId: string;
      reaction: StoryReactionType | null;
    }) => setStoryReaction(storyId, reaction),
    onSuccess: (result) => {
      queryClient.setQueryData<StoryItem[]>(storiesKeys.list(), (prev) =>
        Array.isArray(prev)
          ? prev.map((story) =>
              story.id === result.id
                ? {
                    ...story,
                    reaction: result.reaction,
                    reactionCounts: result.reactionCounts,
                  }
                : story,
            )
          : prev,
      );
      queryClient.setQueryData<StoryItem | null>(
        storiesKeys.detail(result.id),
        (prev) =>
          prev
            ? {
                ...prev,
                reaction: result.reaction,
                reactionCounts: result.reactionCounts,
              }
            : prev,
      );
    },
  });
}

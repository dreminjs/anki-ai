import { SAMPLE_STORIES } from '../helpers/stories.mock';
import type { StoryItem } from '../models/stories.interface';

export async function getStories(): Promise<StoryItem[]> {
  // Contract-ready for GET /texts once apps/api texts endpoints are implemented
  return Promise.resolve(SAMPLE_STORIES);
}

export async function getStoryById(storyId: string): Promise<StoryItem | null> {
  const found = SAMPLE_STORIES.find((story) => story.id === storyId);
  return Promise.resolve(found ?? null);
}

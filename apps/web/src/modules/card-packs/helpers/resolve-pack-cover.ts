import type { TCuratedPackCategory } from 'types';
import type { CardPackItem } from '../models/card-pack.interface';
import coverCafeChat from '../ui/covers/cover-cafe-chat.svg';
import coverCinemaGolden from '../ui/covers/cover-cinema-golden.svg';
import coverCollocationsCraft from '../ui/covers/cover-collocations-craft.svg';
import coverGenerationsSun from '../ui/covers/cover-generations-sun.svg';
import coverPhrasalKeys from '../ui/covers/cover-phrasal-keys.svg';
import coverPhrasalMotion from '../ui/covers/cover-phrasal-motion.svg';
import coverStoryLantern from '../ui/covers/cover-story-lantern.svg';
import coverStreetFriends from '../ui/covers/cover-street-friends.svg';
import coverStudioTech from '../ui/covers/cover-studio-tech.svg';
import coverStudyBotanical from '../ui/covers/cover-study-botanical.svg';
import coverTravelTrain from '../ui/covers/cover-travel-train.svg';
import coverVoicesPark from '../ui/covers/cover-voices-park.svg';
import { resolveClientPackCategory } from './curated-pack-categories';

const CATEGORY_COVER_POOLS: Readonly<
  Record<TCuratedPackCategory, readonly string[]>
> = {
  live_speech: [coverCafeChat, coverVoicesPark, coverStreetFriends],
  phrasal_verbs: [coverPhrasalMotion, coverPhrasalKeys, coverTravelTrain],
  collocations: [coverCollocationsCraft, coverPhrasalKeys, coverCafeChat],
  media_books: [coverCinemaGolden, coverStoryLantern, coverVoicesPark],
  exams: [coverStudyBotanical, coverCollocationsCraft, coverStoryLantern],
  work_it: [coverStudioTech, coverStudyBotanical, coverStreetFriends],
  travel_daily: [coverTravelTrain, coverCafeChat, coverGenerationsSun],
  native_age: [
    coverGenerationsSun,
    coverVoicesPark,
    coverStoryLantern,
    coverStreetFriends,
    coverStudyBotanical,
  ],
};

function hashPackKey(key: string): number {
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function resolvePackFallbackCover(
  pack: Pick<CardPackItem, 'key' | 'categoryTag' | 'interest'>,
  indexInShelf = 0,
): string {
  const category = resolveClientPackCategory(pack);
  const pool = CATEGORY_COVER_POOLS[category];
  const index = (indexInShelf + hashPackKey(pack.key)) % pool.length;
  return pool[index] ?? coverCafeChat;
}

import type { UserWordCard } from '../models/words.interface';

const LOCAL_VOCAB_ILLUSTRATIONS: Record<string, string> = {
  blanket: '/vocab/blanket.jpg',
  'go hand in hand': '/vocab/go-hand-in-hand.jpg',
  hug: '/vocab/hug.jpg',
  insecure: '/vocab/insecure.jpg',
  overwhelmed: '/vocab/overwhelmed.jpg',
  'peer pressure': '/vocab/peer-pressure.jpg',
  procrastinate: '/vocab/procrastinate.jpg',
  thirsty: '/vocab/thirsty.jpg',
};

export function getVocabImageUrlByWord(word: string): string | null {
  const normalized = word.trim().toLowerCase();
  return LOCAL_VOCAB_ILLUSTRATIONS[normalized] ?? null;
}

export function getVocabImageUrl(card: UserWordCard): string | null {
  if (card.imageUrl) return card.imageUrl;
  if (card.lexemeMeaning?.imageUrl) return card.lexemeMeaning.imageUrl;

  return getVocabImageUrlByWord(card.word);
}

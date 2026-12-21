import type {
  UserWordCard,
  UserWordStatusFilter,
} from '../models/words.interface';

export function countCardsByStatus(
  cards: UserWordCard[],
): Record<UserWordStatusFilter, number> {
  const counts: Record<UserWordStatusFilter, number> = {
    ALL: cards.length,
    NEW: 0,
    LEARNING: 0,
    REVIEW: 0,
  };

  for (const card of cards) {
    counts[card.status] += 1;
  }

  return counts;
}

export function filterUserCards(
  cards: UserWordCard[],
  statusFilter: UserWordStatusFilter,
  query: string,
): UserWordCard[] {
  const normalizedQuery = query.trim().toLowerCase();

  return cards.filter((card) => {
    if (statusFilter !== 'ALL' && card.status !== statusFilter) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const matchesWord = card.word.toLowerCase().includes(normalizedQuery);
    const matchesMeaning = card.meaning.toLowerCase().includes(normalizedQuery);
    const matchesExplanation =
      card.lexemeMeaning?.explanation
        ?.toLowerCase()
        .includes(normalizedQuery) ?? false;

    return matchesWord || matchesMeaning || matchesExplanation;
  });
}

export function collectCardExamples(card: UserWordCard): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of card.userCardExamples) {
    const trimmed = item.sentence.trim();
    if (trimmed && !seen.has(trimmed.toLowerCase())) {
      seen.add(trimmed.toLowerCase());
      result.push(trimmed);
    }
  }

  const dictExample = card.lexemeMeaning?.example?.trim();
  if (dictExample && !seen.has(dictExample.toLowerCase())) {
    result.push(dictExample);
  }

  return result;
}

import { useMemo } from 'react';
import {
  useExcludedCardIdsSet,
  useIsPackSelected,
  useSelectedCardIdsSet,
  type CardPackMeaningCard,
} from '../../card-packs';

export function useCardPackStats(
  packId: string,
  cards: CardPackMeaningCard[] | undefined,
) {
  const isPackSelected = useIsPackSelected(packId);
  const selectedCardIdsSet = useSelectedCardIdsSet();
  const excludedCardIdsSet = useExcludedCardIdsSet();

  return useMemo(() => {
    if (!cards?.length) {
      return { activeCount: 0, skippedCount: 0 };
    }

    let activeCount = 0;
    for (const card of cards) {
      const isSelected = isPackSelected
        ? !excludedCardIdsSet.has(card.id)
        : selectedCardIdsSet.has(card.id);
      if (isSelected) {
        activeCount += 1;
      }
    }

    return {
      activeCount,
      skippedCount: cards.length - activeCount,
    };
  }, [cards, isPackSelected, excludedCardIdsSet, selectedCardIdsSet]);
}

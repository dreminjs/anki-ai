import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useExcludedCardIds,
  useGetCardPackQuery,
  useSelectedCardIds,
  useSelectedPackIds,
  useTogglePackCard,
} from '../../card-packs';
import { useOnboardingDraft } from '../../user';

export function useCardPackDetail(packId: string) {
  const { i18n } = useTranslation('auth');
  const onboardingDraft = useOnboardingDraft();
  const selectedPackIds = useSelectedPackIds();
  const selectedCardIds = useSelectedCardIds();
  const excludedCardIds = useExcludedCardIds();
  const togglePackCard = useTogglePackCard();

  const {
    data: pack,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetCardPackQuery(packId);

  const selectedPackIdsSet = useMemo(
    () => new Set(selectedPackIds),
    [selectedPackIds],
  );
  const isPackSelected = selectedPackIdsSet.has(packId);

  const selectedCardIdsSet = useMemo(
    () => new Set(selectedCardIds),
    [selectedCardIds],
  );
  const excludedCardIdsSet = useMemo(
    () => new Set(excludedCardIds),
    [excludedCardIds],
  );

  const locale = i18n.language.slice(0, 2);
  const title = pack
    ? (pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key)
    : '';

  const { activeCount, skippedCount } = useMemo(() => {
    if (!pack?.cards.length) {
      return { activeCount: 0, skippedCount: 0 };
    }

    let active = 0;
    for (const card of pack.cards) {
      const isSelected = isPackSelected
        ? !excludedCardIdsSet.has(card.id)
        : selectedCardIdsSet.has(card.id);
      if (isSelected) {
        active += 1;
      }
    }

    return {
      activeCount: active,
      skippedCount: pack.cards.length - active,
    };
  }, [pack, isPackSelected, excludedCardIdsSet, selectedCardIdsSet]);

  const dailyLimit = onboardingDraft.dailyRepeatWordsLimit || 10;

  return {
    pack,
    title,
    isLoading,
    isError,
    isFetching,
    refetch,
    isPackSelected,
    selectedCardIdsSet,
    excludedCardIdsSet,
    activeCount,
    skippedCount,
    dailyLimit,
    handleToggleCard: (cardId: string) =>
      togglePackCard(cardId, isPackSelected),
  };
}

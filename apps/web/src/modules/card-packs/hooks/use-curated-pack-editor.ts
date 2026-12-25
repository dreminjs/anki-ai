import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { notify } from '../../notifications';
import type { CardPackMeaningCard } from '../models/card-pack.interface';
import { useGetCardPackQuery } from '../queries/use-get-card-pack.query';
import { useImportPackCardsMutation } from '../queries/use-import-pack-cards.mutation';

export type PackWordUserState = 'TO_LEARN' | 'KNOWN' | 'EXCLUDED';
export type PackWordResolvedState = PackWordUserState | 'ALREADY_ADDED';

export interface UseCuratedPackEditorParams {
  packId: string;
  profileId: string | null;
  onSuccess: () => void;
}

export function useCuratedPackEditor({
  packId,
  profileId,
  onSuccess,
}: UseCuratedPackEditorParams) {
  const { t } = useTranslation('cardPacks');
  const query = useGetCardPackQuery(packId, { profileId });
  const importMutation = useImportPackCardsMutation();

  const [overrides, setOverrides] = useState<
    Record<string, PackWordUserState>
  >({});

  const cards = query.data?.cards ?? [];

  const getCardState = (card: CardPackMeaningCard): PackWordResolvedState => {
    if (card.alreadyAdded) {
      return 'ALREADY_ADDED';
    }
    return overrides[card.id] ?? (card.isExcluded ? 'EXCLUDED' : 'TO_LEARN');
  };

  const summary = useMemo(() => {
    const toLearnIds: string[] = [];
    const knownIds: string[] = [];
    const excludedIds: string[] = [];
    const newlyExcludedIds: string[] = [];
    let alreadyAddedCount = 0;

    for (const card of cards) {
      if (card.alreadyAdded) {
        alreadyAddedCount += 1;
        continue;
      }

      const effective =
        overrides[card.id] ?? (card.isExcluded ? 'EXCLUDED' : 'TO_LEARN');

      if (effective === 'TO_LEARN') {
        toLearnIds.push(card.id);
      } else if (effective === 'KNOWN') {
        knownIds.push(card.id);
      } else {
        excludedIds.push(card.id);
        if (!card.isExcluded) {
          newlyExcludedIds.push(card.id);
        }
      }
    }

    return {
      toLearnIds,
      knownIds,
      excludedIds,
      newlyExcludedIds,
      alreadyAddedCount,
      toLearnCount: toLearnIds.length,
      knownCount: knownIds.length,
      excludedCount: excludedIds.length,
      hasChanges:
        toLearnIds.length > 0 ||
        knownIds.length > 0 ||
        newlyExcludedIds.length > 0,
    };
  }, [cards, overrides]);

  const toggleKnown = (card: CardPackMeaningCard) => {
    if (card.alreadyAdded) return;
    setOverrides((prev) => {
      const current = prev[card.id] ?? (card.isExcluded ? 'EXCLUDED' : 'TO_LEARN');
      return {
        ...prev,
        [card.id]: current === 'KNOWN' ? 'TO_LEARN' : 'KNOWN',
      };
    });
  };

  const excludeCard = (card: CardPackMeaningCard) => {
    if (card.alreadyAdded) return;
    setOverrides((prev) => ({
      ...prev,
      [card.id]: 'EXCLUDED',
    }));
  };

  const restoreCard = (card: CardPackMeaningCard) => {
    if (card.alreadyAdded) return;
    setOverrides((prev) => ({
      ...prev,
      [card.id]: 'TO_LEARN',
    }));
  };

  const submit = async () => {
    if (!summary.hasChanges || importMutation.isPending) return;

    try {
      await importMutation.mutateAsync({
        packId,
        ...(profileId ? { profileId } : {}),
        toLearnCardIds: summary.toLearnIds,
        knownCardIds: summary.knownIds,
        excludedCardIds: summary.newlyExcludedIds,
      });

      notify.success(
        summary.toLearnCount > 0
          ? t('detail.addedToast', { count: summary.toLearnCount })
          : t('detail.savedChoiceToast'),
      );
      onSuccess();
    } catch {
      notify.error(t('detail.saveErrorToast'));
    }
  };

  return {
    pack: query.data ?? null,
    cards,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    refetch: query.refetch,
    isSubmitting: importMutation.isPending,
    getCardState,
    summary,
    toggleKnown,
    excludeCard,
    restoreCard,
    submit,
  };
}

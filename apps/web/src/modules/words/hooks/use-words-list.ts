import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { notify } from '../../notifications';
import type {
  UserWordCard,
  UserWordStatusFilter,
} from '../models/words.interface';
import { useDeleteUserCardMutation, useGetMyCardsQuery } from '../queries';

const EMPTY_COUNTS: Record<UserWordStatusFilter, number> = {
  ALL: 0,
  NEW: 0,
  LEARNING: 0,
  REVIEW: 0,
};

export function useWordsList() {
  const { t } = useTranslation('words');
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<UserWordStatusFilter>('ALL');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

  const cardsQuery = useGetMyCardsQuery({
    status: statusFilter === 'ALL' ? undefined : statusFilter,
    search: searchQuery,
    limit: 20,
  });
  const deleteMutation = useDeleteUserCardMutation();

  const cards = useMemo<UserWordCard[]>(() => {
    const pages = cardsQuery.data?.pages ?? [];
    const seen = new Set<string>();
    const merged: UserWordCard[] = [];

    for (const page of pages) {
      for (const item of page.items) {
        if (!seen.has(item.id)) {
          seen.add(item.id);
          merged.push(item);
        }
      }
    }
    return merged;
  }, [cardsQuery.data]);

  const statusCounts =
    cardsQuery.data?.pages[0]?.counts ?? EMPTY_COUNTS;
  const totalCount = statusCounts.ALL;
  const isFiltered =
    statusFilter !== 'ALL' || searchQuery.trim().length > 0;

  const toggleExpand = (cardId: string) => {
    setExpandedCardId((prev) => (prev === cardId ? null : cardId));
  };

  const handleDeleteCard = async (cardId: string) => {
    if (deletingCardId) {
      return;
    }

    setDeletingCardId(cardId);
    try {
      await deleteMutation.mutateAsync(cardId);
      setExpandedCardId((prev) => (prev === cardId ? null : prev));
      notify.success(t('myWords.deletedToast'));
    } catch {
      notify.error(t('myWords.deleteErrorToast'));
    } finally {
      setDeletingCardId(null);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
  };

  const navigateToAddWord = () => {
    void navigate('/words/new');
  };

  return {
    cards,
    totalCount,
    statusCounts,
    isFiltered,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    expandedCardId,
    toggleExpand,
    deletingCardId,
    handleDeleteCard,
    resetFilters,
    navigateToAddWord,
    hasNextPage: Boolean(cardsQuery.hasNextPage),
    isFetchingNextPage: cardsQuery.isFetchingNextPage,
    fetchNextPage: () => {
      if (cardsQuery.hasNextPage && !cardsQuery.isFetchingNextPage) {
        cardsQuery.fetchNextPage();
      }
    },
    isLoading: cardsQuery.isPending,
    isError: cardsQuery.isError,
    refetch: () => {
      cardsQuery.refetch();
    },
  };
}

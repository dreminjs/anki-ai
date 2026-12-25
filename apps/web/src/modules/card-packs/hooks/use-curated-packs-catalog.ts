import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { TCuratedPackCategory } from 'types';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import { useSetPrefillQuery } from '../../words';
import {
  CURATED_PACK_CATEGORIES,
  resolveClientPackCategory,
  resolveLocalizedPackTitle,
} from '../helpers/curated-pack-categories';
import type {
  CardPackItem,
  CardPackLevelFilter,
  CuratedPackCategoryFilter,
  CuratedPackShelfGroup,
} from '../models/card-pack.interface';
import { useCardPacksInfiniteQuery } from '../queries/use-card-packs-infinite.query';

export function useCuratedPacksCatalog() {
  const { t, i18n } = useTranslation('cardPacks');
  const locale = i18n.language.slice(0, 2);
  const navigate = useNavigate();
  const setPrefillQuery = useSetPrefillQuery();

  const activeLanguageCode = useActiveLanguageStore(
    (state) => state.activeLanguageCode,
  );
  const activeUserLanguageId = useActiveLanguageStore(
    (state) => state.activeUserLanguageId,
  );

  const [categoryFilter, setCategoryFilter] =
    useState<CuratedPackCategoryFilter>('ALL');
  const [levelFilter, setLevelFilter] = useState<CardPackLevelFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const query = useCardPacksInfiniteQuery({
    languageCode: activeLanguageCode ?? undefined,
    profileId: activeUserLanguageId ?? undefined,
    category: categoryFilter === 'ALL' ? undefined : categoryFilter,
    level: levelFilter === 'ALL' ? undefined : levelFilter,
    sortBy: 'category',
    limit: 50,
  });

  const allLoadedPacks = useMemo<CardPackItem[]>(
    () => query.data?.pages.flatMap((page) => page.items) ?? [],
    [query.data],
  );

  const trimmedSearch = searchQuery.trim();
  const normalizedSearch = trimmedSearch.toLowerCase();

  const packs = useMemo<CardPackItem[]>(() => {
    if (!normalizedSearch) return allLoadedPacks;

    return allLoadedPacks.filter((pack) => {
      const category = resolveClientPackCategory(pack);
      const categoryLabel = t(`categories.${category}`).toLowerCase();
      const localizedTitle = resolveLocalizedPackTitle(pack, locale).toLowerCase();
      const enTitle = (pack.name.en ?? '').toLowerCase();
      const ruTitle = (pack.name.ru ?? '').toLowerCase();
      const interestName = (pack.interest?.name ?? '').toLowerCase();

      return (
        localizedTitle.includes(normalizedSearch) ||
        enTitle.includes(normalizedSearch) ||
        ruTitle.includes(normalizedSearch) ||
        categoryLabel.includes(normalizedSearch) ||
        interestName.includes(normalizedSearch)
      );
    });
  }, [allLoadedPacks, normalizedSearch, locale, t]);

  const shelves = useMemo<CuratedPackShelfGroup[]>(() => {
    const grouped = new Map<TCuratedPackCategory, CardPackItem[]>();
    for (const category of CURATED_PACK_CATEGORIES) {
      grouped.set(category, []);
    }

    for (const pack of packs) {
      const category = resolveClientPackCategory(pack);
      const list = grouped.get(category);
      if (list) {
        list.push(pack);
      }
    }

    return CURATED_PACK_CATEGORIES.map((category) => ({
      category,
      packs: grouped.get(category) ?? [],
    })).filter((shelf) => shelf.packs.length > 0);
  }, [packs]);

  const toggleLevel = (level: Exclude<CardPackLevelFilter, 'ALL'>) => {
    setLevelFilter((prev) => (prev === level ? 'ALL' : level));
  };

  const resetFilters = () => {
    setCategoryFilter('ALL');
    setLevelFilter('ALL');
    setSearchQuery('');
  };

  const openWordLookup = () => {
    if (!trimmedSearch) return;
    setPrefillQuery(trimmedSearch);
    void navigate('/words/new');
  };

  const isShelfMode = categoryFilter === 'ALL' && !normalizedSearch;

  return {
    profileId: activeUserLanguageId ?? null,
    languageCode: activeLanguageCode ?? null,
    categoryFilter,
    setCategoryFilter,
    levelFilter,
    setLevelFilter,
    toggleLevel,
    searchQuery,
    setSearchQuery,
    trimmedSearch,
    openWordLookup,
    resetFilters,
    isFiltered:
      categoryFilter !== 'ALL' ||
      levelFilter !== 'ALL' ||
      Boolean(normalizedSearch),
    isShelfMode,
    packs,
    shelves,
    isLoading: query.isLoading,
    isError: query.isError,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    hasNextPage: Boolean(query.hasNextPage),
    fetchNextPage: query.fetchNextPage,
    refetch: query.refetch,
  };
}

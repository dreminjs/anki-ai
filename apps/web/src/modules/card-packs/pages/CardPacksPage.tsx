import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Grid, RetryBox } from '../../../shared/ui';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type {
  CardPackItem,
  CardPackLevelFilter,
} from '../models/card-pack.interface';
import { useCardPacksInfiniteQuery } from '../queries/use-card-packs-infinite.query';
import { CardPackCatalogCard } from '../ui/CardPackCatalogCard/CardPackCatalogCard';
import { CardPackLevelTabs } from '../ui/CardPackLevelTabs/CardPackLevelTabs';
import { CardPackPreviewModal } from '../ui/CardPackPreviewModal/CardPackPreviewModal';
import styles from './CardPacksPage.module.css';

interface CardPackCategoryGroup {
  id: string;
  name: string;
  items: CardPackItem[];
}

export function CardPacksPage() {
  const { t, i18n } = useTranslation('cardPacks');
  const activeLanguageCode = useActiveLanguageStore(
    (state) => state.activeLanguageCode,
  );
  const [levelFilter, setLevelFilter] = useState<CardPackLevelFilter>('ALL');
  const [selectedPack, setSelectedPack] = useState<CardPackItem | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const locale = i18n.language.slice(0, 2);
  const levelParam = levelFilter === 'ALL' ? undefined : levelFilter;

  const {
    data,
    isLoading,
    isError,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useCardPacksInfiniteQuery({
    languageCode: activeLanguageCode ?? undefined,
    level: levelParam,
    sortBy: 'category',
  });

  const packs = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const groups = useMemo<CardPackCategoryGroup[]>(() => {
    const byCategory = new Map<string, CardPackCategoryGroup>();

    for (const pack of packs) {
      const category = pack.interest.interestCategory;
      const existing = byCategory.get(category.id);
      if (existing) {
        existing.items.push(pack);
      } else {
        byCategory.set(category.id, {
          id: category.id,
          name: category.name,
          items: [pack],
        });
      }
    }

    return Array.from(byCategory.values());
  }, [packs]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      { rootMargin: '200px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('page.title')}</h1>
        <p className={styles.subtitle}>{t('page.subtitle')}</p>
      </header>

      <CardPackLevelTabs activeLevel={levelFilter} onChange={setLevelFilter} />

      {isLoading && (
        <div className={styles.skeletonList} aria-label={t('page.loading')}>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className={styles.skeletonCard} />
          ))}
        </div>
      )}

      {isError && (
        <RetryBox
          message={t('page.error')}
          retryLabel={t('page.retry')}
          isRetrying={isFetching}
          onRetry={() => refetch()}
        />
      )}

      {!isLoading && !isError && packs.length === 0 && (
        <p className={styles.empty}>
          {levelFilter === 'ALL' ? t('page.empty') : t('page.emptyLevel')}
        </p>
      )}

      {!isLoading && !isError && groups.length > 0 && (
        <div className={styles.groups}>
          {groups.map((group) => (
            <section key={group.id} className={styles.categoryGroup}>
              <h2 className={styles.categoryTitle}>{group.name}</h2>
              <div className={styles.list}>
                {group.items.map((pack) => (
                  <CardPackCatalogCard
                    key={pack.id}
                    pack={pack}
                    locale={locale}
                    onOpen={setSelectedPack}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {hasNextPage && <div ref={sentinelRef} className={styles.sentinel} />}
      {isFetchingNextPage && (
        <div className={styles.loadingMore}>{t('page.loading')}</div>
      )}

      {selectedPack && (
        <CardPackPreviewModal
          pack={selectedPack}
          locale={locale}
          onClose={() => setSelectedPack(null)}
        />
      )}
    </Grid>
  );
}

import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import { useCuratedPacksCatalog } from '../../hooks/use-curated-packs-catalog';
import { CuratedPackCategoryShelf } from '../CuratedPackCategoryShelf/CuratedPackCategoryShelf';
import { CuratedPackDetailSheet } from '../CuratedPackDetailSheet/CuratedPackDetailSheet';
import { CuratedPacksFilters } from '../CuratedPacksFilters/CuratedPacksFilters';
import { CuratedPackShelfCard } from '../CuratedPackShelfCard/CuratedPackShelfCard';
import { CuratedPacksSearchBar } from '../CuratedPacksSearchBar/CuratedPacksSearchBar';
import styles from './CuratedPacksCatalog.module.css';

export interface CuratedPacksCatalogProps {
  activePackId: string | null;
  onOpenPack: (packId: string) => void;
  onClosePack: () => void;
}

export function CuratedPacksCatalog({
  activePackId,
  onOpenPack,
  onClosePack,
}: CuratedPacksCatalogProps) {
  const { t, i18n } = useTranslation('cardPacks');
  const locale = i18n.language.slice(0, 2);
  const catalog = useCuratedPacksCatalog();
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !catalog.hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0]?.isIntersecting &&
          catalog.hasNextPage &&
          !catalog.isFetchingNextPage
        ) {
          void catalog.fetchNextPage();
        }
      },
      { rootMargin: '240px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [catalog.hasNextPage, catalog.isFetchingNextPage, catalog.fetchNextPage]);

  const activeCategoryLabel =
    catalog.categoryFilter !== 'ALL'
      ? t(`categories.${catalog.categoryFilter}`)
      : null;

  return (
    <section className={styles.catalog} aria-label={t('page.title')}>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('page.title')}</h1>
        <p className={styles.subtitle}>{t('page.subtitle')}</p>
      </header>

      <div className={styles.controlsBlock}>
        <CuratedPacksSearchBar
          value={catalog.searchQuery}
          trimmedQuery={catalog.trimmedSearch}
          onChange={catalog.setSearchQuery}
          onLookupWord={catalog.openWordLookup}
        />

        <CuratedPacksFilters
          activeCategory={catalog.categoryFilter}
          activeLevel={catalog.levelFilter}
          onCategoryChange={catalog.setCategoryFilter}
          onLevelToggle={catalog.toggleLevel}
        />
      </div>

      {catalog.isLoading && (
        <div className={styles.skeletonWrap} aria-label={t('page.loading')}>
          {Array.from({ length: 3 }, (_, shelfIndex) => (
            <div key={shelfIndex} className={styles.skeletonShelf}>
              <div className={styles.skeletonShelfHeading} />
              <div className={styles.skeletonTrack}>
                <div className={styles.skeletonSquare} />
                <div className={styles.skeletonSquare} />
                <div className={styles.skeletonSquare} />
              </div>
            </div>
          ))}
        </div>
      )}

      {catalog.isError && (
        <RetryBox
          message={t('page.error')}
          retryLabel={t('page.retry')}
          isRetrying={catalog.isFetching}
          onRetry={() => void catalog.refetch()}
        />
      )}

      {!catalog.isLoading && !catalog.isError && catalog.packs.length === 0 && (
        <div className={styles.emptyBox}>
          <p className={styles.emptyText}>
            {catalog.isFiltered ? t('page.emptyLevel') : t('page.empty')}
          </p>
          {catalog.isFiltered && (
            <button
              type="button"
              className={styles.resetButton}
              onClick={catalog.resetFilters}
            >
              {t('page.resetFilters')}
            </button>
          )}
        </div>
      )}

      {!catalog.isLoading &&
        !catalog.isError &&
        catalog.packs.length > 0 &&
        catalog.isShelfMode && (
          <div className={styles.shelvesStack}>
            {catalog.shelves.map((shelf) => (
              <CuratedPackCategoryShelf
                key={shelf.category}
                shelf={shelf}
                locale={locale}
                onSelectCategory={catalog.setCategoryFilter}
                onOpenPack={onOpenPack}
              />
            ))}
          </div>
        )}

      {!catalog.isLoading &&
        !catalog.isError &&
        catalog.packs.length > 0 &&
        !catalog.isShelfMode && (
          <div className={styles.drilldownSection}>
            {activeCategoryLabel && (
              <div className={styles.drilldownHeader}>
                <button
                  type="button"
                  className={styles.backToShelvesButton}
                  onClick={() => catalog.setCategoryFilter('ALL')}
                >
                  {t('page.backToAllCategories')}
                </button>
                <div className={styles.drilldownTitleRow}>
                  <h2 className={styles.drilldownTitle}>
                    {activeCategoryLabel}
                  </h2>
                  <span className={styles.drilldownCount}>
                    {catalog.packs.length}
                  </span>
                </div>
              </div>
            )}

            <div className={styles.grid}>
              {catalog.packs.map((pack, index) => (
                <CuratedPackShelfCard
                  key={pack.id}
                  pack={pack}
                  locale={locale}
                  indexInShelf={index}
                  variant="grid"
                  onOpen={onOpenPack}
                />
              ))}
            </div>
          </div>
        )}

      {catalog.hasNextPage && (
        <div ref={sentinelRef} className={styles.sentinel} />
      )}
      {catalog.isFetchingNextPage && (
        <div className={styles.loadingMore}>{t('page.loading')}</div>
      )}

      {activePackId && (
        <CuratedPackDetailSheet
          key={activePackId}
          packId={activePackId}
          profileId={catalog.profileId}
          languageCode={catalog.languageCode ?? 'en'}
          locale={locale}
          onClose={onClosePack}
        />
      )}
    </section>
  );
}

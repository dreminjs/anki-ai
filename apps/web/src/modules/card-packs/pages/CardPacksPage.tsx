import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Grid, RetryBox } from '../../../shared/ui';
import type {
  CardPackItem,
  CardPackLevelFilter,
} from '../models/card-pack.interface';
import { useGetCardPacksQuery } from '../queries/use-get-card-packs.query';
import { CardPackCatalogCard } from '../ui/CardPackCatalogCard/CardPackCatalogCard';
import { CardPackLevelTabs } from '../ui/CardPackLevelTabs/CardPackLevelTabs';
import { CardPackPreviewModal } from '../ui/CardPackPreviewModal/CardPackPreviewModal';
import styles from './CardPacksPage.module.css';

export function CardPacksPage() {
  const { t, i18n } = useTranslation('cardPacks');
  const [levelFilter, setLevelFilter] = useState<CardPackLevelFilter>('ALL');
  const [selectedPack, setSelectedPack] = useState<CardPackItem | null>(null);

  const locale = i18n.language.slice(0, 2);
  const { data: packs, isLoading, isError, isFetching, refetch } =
    useGetCardPacksQuery({});

  const filteredPacks = useMemo(() => {
    const items = packs ?? [];
    if (levelFilter === 'ALL') {
      return items;
    }
    return items.filter((pack) => pack.level === levelFilter);
  }, [packs, levelFilter]);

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

      {!isLoading && !isError && (!packs || packs.length === 0) && (
        <p className={styles.empty}>{t('page.empty')}</p>
      )}

      {!isLoading &&
        !isError &&
        packs &&
        packs.length > 0 &&
        filteredPacks.length === 0 && (
          <p className={styles.empty}>{t('page.emptyLevel')}</p>
        )}

      {!isLoading && !isError && filteredPacks.length > 0 && (
        <section className={styles.list}>
          {filteredPacks.map((pack) => (
            <CardPackCatalogCard
              key={pack.id}
              pack={pack}
              locale={locale}
              onOpen={setSelectedPack}
            />
          ))}
        </section>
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

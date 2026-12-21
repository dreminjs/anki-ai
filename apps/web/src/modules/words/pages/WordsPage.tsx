import { useTranslation } from 'react-i18next';
import { Grid, RetryBox } from '../../../shared/ui';
import { useWordsList } from '../hooks';
import {
  VirtualizedWordsList,
  WordSearchInput,
  WordsEmptyState,
  WordsListSkeleton,
  WordsPageHeader,
  WordsStatusTabs,
} from '../ui';
import styles from './WordsPage.module.css';

export function WordsPage() {
  const { t } = useTranslation('words');
  const list = useWordsList();

  const showControls = list.totalCount > 0 || list.isFiltered;

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <WordsPageHeader onAddWord={list.navigateToAddWord} />

      {showControls && (
        <div className={styles.controls}>
          <WordSearchInput
            value={list.searchQuery}
            onChange={list.setSearchQuery}
            placeholder={t('myWords.searchPlaceholder')}
            debounceMs={250}
            autoFocus={false}
          />
          <WordsStatusTabs
            activeStatus={list.statusFilter}
            counts={list.statusCounts}
            onChange={list.setStatusFilter}
          />
        </div>
      )}

      {list.isLoading && <WordsListSkeleton />}

      {!list.isLoading && list.isError && (
        <RetryBox
          message={t('myWords.loadError')}
          retryLabel={t('myWords.retry')}
          onRetry={list.refetch}
        />
      )}

      {!list.isLoading &&
        !list.isError &&
        list.totalCount === 0 &&
        !list.isFiltered && (
          <WordsEmptyState
            variant="empty"
            onAddWord={list.navigateToAddWord}
          />
        )}

      {!list.isLoading &&
        !list.isError &&
        list.isFiltered &&
        list.cards.length === 0 && (
          <WordsEmptyState
            variant="no-matches"
            onResetFilters={list.resetFilters}
          />
        )}

      {!list.isLoading && !list.isError && list.cards.length > 0 && (
        <VirtualizedWordsList
          cards={list.cards}
          expandedCardId={list.expandedCardId}
          deletingCardId={list.deletingCardId}
          hasNextPage={list.hasNextPage}
          isFetchingNextPage={list.isFetchingNextPage}
          onToggleExpand={list.toggleExpand}
          onDelete={list.handleDeleteCard}
          onLoadMore={list.fetchNextPage}
        />
      )}
    </Grid>
  );
}

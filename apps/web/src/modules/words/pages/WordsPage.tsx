import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Grid, RetryBox } from '../../../shared/ui';
import { CuratedPacksCatalog } from '../../card-packs';
import { useWordsList } from '../hooks';
import {
  UserWordDetailModal,
  VirtualizedWordsList,
  WordSearchInput,
  WordsEmptyState,
  WordsListSkeleton,
  WordsPageHeader,
  WordsSectionSwitch,
  WordsStatusTabs,
  type WordsSectionId,
} from '../ui';
import styles from './WordsPage.module.css';

export function WordsPage() {
  const { t } = useTranslation('words');
  const [searchParams, setSearchParams] = useSearchParams();
  const list = useWordsList();

  const activeSection: WordsSectionId =
    searchParams.get('tab') === 'packs' ? 'packs' : 'words';
  const activePackId = searchParams.get('pack');

  const handleSectionChange = (section: WordsSectionId) => {
    setSearchParams(section === 'packs' ? { tab: 'packs' } : {}, {
      replace: true,
    });
  };

  const handleOpenPack = (packId: string) => {
    setSearchParams({ tab: 'packs', pack: packId });
  };

  const handleClosePack = () => {
    setSearchParams({ tab: 'packs' }, { replace: true });
  };

  const showControls = list.totalCount > 0 || list.isFiltered;
  const selectedCard =
    list.cards.find((card) => card.id === list.expandedCardId) ?? null;

  return (
    <Grid
      as="main"
      columns={1}
      gap="md"
      data-wide-page="true"
      className={
        activeSection === 'packs'
          ? styles.pagePacks
          : showControls
            ? styles.pageWithControls
            : styles.page
      }
    >
      <div className={styles.topBar}>
        <div className={styles.topBarInner}>
          <WordsSectionSwitch
            activeSection={activeSection}
            onChange={handleSectionChange}
          />

          {activeSection === 'words' && (
            <>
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
            </>
          )}
        </div>
      </div>

      {activeSection === 'words' ? (
        <>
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
              hasNextPage={list.hasNextPage}
              isFetchingNextPage={list.isFetchingNextPage}
              onSelectCard={list.toggleExpand}
              onLoadMore={list.fetchNextPage}
            />
          )}

          <UserWordDetailModal
            card={selectedCard}
            isDeleting={
              selectedCard !== null && list.deletingCardId === selectedCard.id
            }
            onClose={() => {
              if (selectedCard) {
                list.toggleExpand(selectedCard.id);
              }
            }}
            onDelete={list.handleDeleteCard}
          />
        </>
      ) : (
        <CuratedPacksCatalog
          activePackId={activePackId}
          onOpenPack={handleOpenPack}
          onClosePack={handleClosePack}
        />
      )}
    </Grid>
  );
}

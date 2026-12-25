import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import { formatAccusativeWords } from '../../helpers/format-accusative-words';
import { useCuratedPackEditor } from '../../hooks/use-curated-pack-editor';
import { CuratedPackDetailHeader } from './CuratedPackDetailHeader';
import { CuratedPackWordRow } from './CuratedPackWordRow';
import styles from './CuratedPackDetailSheet.module.css';

export interface CuratedPackDetailSheetProps {
  packId: string;
  profileId: string | null;
  languageCode: string;
  locale: string;
  onClose: () => void;
}

export function CuratedPackDetailSheet({
  packId,
  profileId,
  languageCode,
  locale,
  onClose,
}: CuratedPackDetailSheetProps) {
  const { t } = useTranslation('cardPacks');
  const editor = useCuratedPackEditor({
    packId,
    profileId,
    onSuccess: onClose,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const { toLearnCount, knownCount, excludedCount, hasChanges } = editor.summary;
  const ctaLabel = editor.isSubmitting
    ? t('detail.ctaSubmitting')
    : toLearnCount > 0
      ? t('detail.ctaAddQueue', {
          words: formatAccusativeWords(toLearnCount, locale),
        })
      : t('detail.ctaSaveChoice');

  return (
    <div
      className={styles.backdrop}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className={styles.sheet}
        role="dialog"
        aria-modal="true"
        aria-labelledby="curated-pack-detail-title"
      >
        <CuratedPackDetailHeader
          pack={editor.pack}
          locale={locale}
          toLearnCount={toLearnCount}
          knownCount={knownCount}
          excludedCount={excludedCount}
          onClose={onClose}
        />

        <div className={styles.content}>
          {editor.isLoading && (
            <div className={styles.skeletonList} aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <div key={index} className={styles.skeletonRow} />
              ))}
            </div>
          )}

          {editor.isError && (
            <RetryBox
              message={t('detail.error')}
              retryLabel={t('detail.retry')}
              isRetrying={editor.isFetching}
              onRetry={() => void editor.refetch()}
            />
          )}

          {!editor.isLoading && !editor.isError && editor.cards.length === 0 && (
            <p className={styles.empty}>{t('detail.empty')}</p>
          )}

          {!editor.isLoading && !editor.isError && editor.cards.length > 0 && (
            <ul className={styles.wordList}>
              {editor.cards.map((card) => (
                <CuratedPackWordRow
                  key={card.id}
                  card={card}
                  state={editor.getCardState(card)}
                  languageCode={languageCode}
                  onToggleKnown={editor.toggleKnown}
                  onExclude={editor.excludeCard}
                  onRestore={editor.restoreCard}
                />
              ))}
            </ul>
          )}
        </div>

        {!editor.isLoading && !editor.isError && editor.cards.length > 0 && (
          <footer className={styles.footer}>
            <button
              type="button"
              className={styles.submitButton}
              disabled={!hasChanges || editor.isSubmitting}
              onClick={() => void editor.submit()}
            >
              {ctaLabel}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}

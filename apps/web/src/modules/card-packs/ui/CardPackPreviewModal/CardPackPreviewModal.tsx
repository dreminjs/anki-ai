import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import { notify } from '../../../notifications';
import { formatWordsCount } from '../../helpers/format-words-count';
import type { CardPackItem } from '../../models/card-pack.interface';
import { useAddCardsFromPackMutation } from '../../queries/use-add-cards-from-pack.mutation';
import { useGetCardPackQuery } from '../../queries/use-get-card-pack.query';
import styles from './CardPackPreviewModal.module.css';

export interface CardPackPreviewModalProps {
  pack: CardPackItem;
  locale: string;
  onClose: () => void;
}

export function CardPackPreviewModal({
  pack,
  locale,
  onClose,
}: CardPackPreviewModalProps) {
  const { t } = useTranslation('cardPacks');
  const {
    data: detail,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useGetCardPackQuery(pack.id);
  const addFromPackMutation = useAddCardsFromPackMutation();

  const title = pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;
  const cards = detail?.cards ?? [];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleAddAll = async () => {
    if (cards.length === 0) return;

    try {
      await addFromPackMutation.mutateAsync({
        cardPackId: pack.id,
        cardsIds: cards.map((card) => card.id),
      });
      notify.success(t('preview.addedToast'));
      onClose();
    } catch {
      notify.error(t('preview.addErrorToast'));
    }
  };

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
        aria-labelledby="card-pack-preview-title"
      >
        <header className={styles.header}>
          <div className={styles.headerText}>
            <div className={styles.badges}>
              <span className={styles.levelBadge}>{pack.level}</span>
              <span className={styles.count}>
                {formatWordsCount(pack.wordsCount, locale)}
              </span>
            </div>
            <h2 id="card-pack-preview-title" className={styles.title}>
              {title}
            </h2>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            aria-label={t('preview.closeAria')}
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className={styles.content}>
          {isLoading && (
            <div className={styles.skeletonList} aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className={styles.skeletonRow} />
              ))}
            </div>
          )}

          {isError && (
            <RetryBox
              message={t('preview.error')}
              retryLabel={t('preview.retry')}
              isRetrying={isFetching}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !isError && cards.length === 0 && (
            <p className={styles.empty}>{t('preview.empty')}</p>
          )}

          {!isLoading && !isError && cards.length > 0 && (
            <ul className={styles.wordList}>
              {cards.map((card) => (
                <li key={card.id} className={styles.wordItem}>
                  <span className={styles.lemma}>{card.lexeme.lemma}</span>
                  <span className={styles.translation}>{card.translation}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!isLoading && !isError && cards.length > 0 && (
          <footer className={styles.footer}>
            <button
              type="button"
              className={styles.addButton}
              disabled={addFromPackMutation.isPending}
              onClick={() => void handleAddAll()}
            >
              {addFromPackMutation.isPending
                ? t('preview.adding')
                : t('preview.addAll')}
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}

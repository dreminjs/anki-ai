import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import styles from './WordsEmptyState.module.css';

export interface WordsEmptyStateProps {
  variant: 'empty' | 'no-matches';
  onAddWord?: () => void;
  onResetFilters?: () => void;
}

export function WordsEmptyState({
  variant,
  onAddWord,
  onResetFilters,
}: WordsEmptyStateProps) {
  const { t } = useTranslation('words');

  if (variant === 'no-matches') {
    return (
      <section className={styles.container}>
        <h2 className={styles.title}>{t('myWords.noMatchesTitle')}</h2>
        <p className={styles.hint}>{t('myWords.noMatchesHint')}</p>
        {onResetFilters && (
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onResetFilters}
          >
            {t('myWords.resetFilters')}
          </button>
        )}
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <GhostMascot size={76} />
      <h2 className={styles.title}>{t('myWords.emptyTitle')}</h2>
      <p className={styles.hint}>{t('myWords.emptyHint')}</p>
      {onAddWord && (
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onAddWord}
        >
          {t('myWords.emptyCta')}
        </button>
      )}
    </section>
  );
}

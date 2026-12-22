import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import styles from './StudyEmptyState.module.css';

export interface StudyEmptyStateProps {
  onAddWord: () => void;
  onGoHome: () => void;
}

export function StudyEmptyState({
  onAddWord,
  onGoHome,
}: StudyEmptyStateProps) {
  const { t } = useTranslation('study');

  return (
    <section className={styles.emptyCard}>
      <GhostMascot size={76} />
      <h1 className={styles.emptyTitle}>{t('empty.title')}</h1>
      <p className={styles.emptyHint}>{t('empty.hint')}</p>
      <button
        type="button"
        className={styles.primaryButton}
        onClick={onAddWord}
      >
        {t('empty.addWordCta')}
      </button>
      <button
        type="button"
        className={styles.ghostButton}
        onClick={onGoHome}
      >
        {t('empty.goHome')}
      </button>
    </section>
  );
}

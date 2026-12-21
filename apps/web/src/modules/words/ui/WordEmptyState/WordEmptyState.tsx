import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import styles from './WordEmptyState.module.css';

export interface WordEmptyStateProps {
  onSelectWord: (word: string) => void;
}

export function WordEmptyState({ onSelectWord }: WordEmptyStateProps) {
  const { t } = useTranslation('words');

  return (
    <section className={styles.emptyState}>
      <GhostMascot size={76} />
      <h2 className={styles.emptyTitle}>{t('addWord.emptyTitle')}</h2>
      <p className={styles.emptyHint}>{t('addWord.emptyHint')}</p>

    </section>
  );
}

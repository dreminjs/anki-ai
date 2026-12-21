import { useTranslation } from 'react-i18next';
import type { SwipeDirection } from '../../models/study.interface';
import styles from './StudyActionBar.module.css';

export interface StudyActionBarProps {
  isRevealed: boolean;
  onReveal: () => void;
  onSwipe: (direction: SwipeDirection) => void;
}

export function StudyActionBar({
  isRevealed,
  onReveal,
  onSwipe,
}: StudyActionBarProps) {
  const { t } = useTranslation('study');

  return (
    <div className={styles.bar}>
      <button
        type="button"
        className={styles.againButton}
        onClick={() => onSwipe('LEFT')}
      >
        {t('actions.again')}
      </button>

      {!isRevealed && (
        <button
          type="button"
          className={styles.revealButton}
          onClick={onReveal}
        >
          {t('actions.reveal')}
        </button>
      )}

      <button
        type="button"
        className={styles.knowButton}
        onClick={() => onSwipe('RIGHT')}
      >
        {t('actions.know')}
      </button>
    </div>
  );
}

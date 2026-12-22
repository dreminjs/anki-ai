import { useTranslation } from 'react-i18next';
import type { SwipeDirection } from '../../models/study.interface';
import { useStudySessionStore } from '../../store/study-session.store';
import styles from './StudyActionBar.module.css';

export interface StudyActionBarProps {
  onReveal: () => void;
  onSwipe: (direction: SwipeDirection) => void;
}

export function StudyActionBar({ onReveal, onSwipe }: StudyActionBarProps) {
  const { t } = useTranslation('study');
  const isRevealed = useStudySessionStore((s) => s.isRevealed);
  const pendingSwipe = useStudySessionStore((s) => s.pendingSwipe);

  if (pendingSwipe) {
    return (
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.revealButton}
          onClick={onReveal}
        >
          {t('actions.next')}
        </button>
      </div>
    );
  }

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

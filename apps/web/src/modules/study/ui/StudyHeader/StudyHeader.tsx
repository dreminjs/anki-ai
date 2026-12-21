import { useTranslation } from 'react-i18next';
import closeIcon from './close.svg';
import styles from './StudyHeader.module.css';

export interface StudyHeaderProps {
  completedCount: number;
  totalCount: number;
  progressPercent: number;
  isRetry: boolean;
  onClose: () => void;
}

export function StudyHeader({
  completedCount,
  totalCount,
  progressPercent,
  isRetry,
  onClose,
}: StudyHeaderProps) {
  const { t } = useTranslation('study');

  return (
    <header className={styles.header}>
      <button
        type="button"
        className={styles.closeButton}
        aria-label={t('header.closeAria')}
        onClick={onClose}
      >
        <img src={closeIcon} alt="" width={18} height={18} aria-hidden="true" />
      </button>

      <div className={styles.progressTrack} role="progressbar" aria-valuenow={progressPercent} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={styles.progressFill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <span className={styles.counter}>
        {isRetry
          ? t('header.retryBadge')
          : `${Math.min(completedCount + 1, totalCount)}/${totalCount}`}
      </span>
    </header>
  );
}

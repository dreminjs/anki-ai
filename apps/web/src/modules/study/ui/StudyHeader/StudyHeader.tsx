import { useTranslation } from 'react-i18next';
import { useStudySessionStore } from '../../store/study-session.store';
import closeIcon from './close.svg';
import styles from './StudyHeader.module.css';

export interface StudyHeaderProps {
  onClose: () => void;
}

export function StudyHeader({ onClose }: StudyHeaderProps) {
  const { t } = useTranslation('study');
  const completedCount = useStudySessionStore((s) => s.completedUniqueIds.size);
  const totalCount = useStudySessionStore((s) => s.totalUniqueWords);
  const isRetry = useStudySessionStore((s) => s.queue[0]?.isRetry ?? false);

  const progressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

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

      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-valuenow={progressPercent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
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

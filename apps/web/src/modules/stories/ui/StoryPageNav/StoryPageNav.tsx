import { useTranslation } from 'react-i18next';
import { chevronRightIcon } from '../../../../shared/ui';
import styles from './StoryPageNav.module.css';

export interface StoryPageNavProps {
  pageIndex: number;
  totalPages: number;
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function StoryPageNav({
  pageIndex,
  totalPages,
  isFirst,
  isLast,
  onPrev,
  onNext,
  onFinish,
}: StoryPageNavProps) {
  const { t } = useTranslation('stories');
  const progressPercent = ((pageIndex + 1) / totalPages) * 100;

  return (
    <div className={styles.navContainer}>
      <nav className={styles.nav}>
      <div className={styles.progressTrack} aria-hidden="true">
        <div
          className={styles.progressFill}
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className={styles.row}>
        <button
          type="button"
          className={styles.prevButton}
          disabled={isFirst}
          aria-label={t('reader.prevPageAria')}
          onClick={onPrev}
        >
          <img
            src={chevronRightIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className={styles.prevIcon}
          />
        </button>

        <span className={styles.indicator}>
          {t('reader.pageOf', { current: pageIndex + 1, total: totalPages })}
        </span>

        <button
          type="button"
          className={styles.nextButton}
          onClick={isLast ? onFinish : onNext}
        >
          {isLast ? t('reader.finish') : t('reader.nextPage')}
        </button>
      </div>
    </nav>
    </div>
  );
}

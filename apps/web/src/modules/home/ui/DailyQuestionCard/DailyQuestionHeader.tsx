import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { MascotAnimationPhase } from '../../models/home.interface';
import quillIcon from './icons/quill.svg';
import refreshIcon from './icons/refresh.svg';
import styles from './DailyQuestionCard.module.css';

export interface DailyQuestionHeaderProps {
  phase: MascotAnimationPhase;
  onRotate: () => void;
}

export function DailyQuestionHeader({
  phase,
  onRotate,
}: DailyQuestionHeaderProps) {
  const { t } = useTranslation('home');

  return (
    <div className={styles.topRow}>
      <span className={styles.eyebrowLeft}>
        <img
          src={quillIcon}
          alt=""
          width={14}
          height={14}
          aria-hidden="true"
          className={styles.eyebrowIcon}
        />
        <span className={styles.badge}>{t('question.badge')}</span>
      </span>

      <button
        type="button"
        className={styles.rotateButton}
        aria-label={t('question.nextAriaLabel')}
        onClick={onRotate}
      >
        <img
          src={refreshIcon}
          alt=""
          width={12}
          height={12}
          aria-hidden="true"
          className={clsx(
            styles.refreshIcon,
            phase !== 'idle' && styles.refreshIconSpin,
          )}
        />
        {t('question.nextButton')}
      </button>
    </div>
  );
}

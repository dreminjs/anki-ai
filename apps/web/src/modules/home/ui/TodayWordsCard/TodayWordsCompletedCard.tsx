import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import checkIcon from './check.svg';
import styles from './TodayWordsCard.module.css';

export interface TodayWordsCompletedCardProps {
  recalledCount: number;
  totalTodayCount: number;
  onRepeatMore: () => void;
  onAddWord: () => void;
}

export function TodayWordsCompletedCard({
  recalledCount,
  totalTodayCount,
  onRepeatMore,
  onAddWord,
}: TodayWordsCompletedCardProps) {
  const { t } = useTranslation('home');

  return (
    <section
      className={clsx(styles.card, styles.cardCompleted)}
      aria-label={t('words.eyebrow')}
    >
      <div className={styles.eyebrowRow}>
        <span className={styles.eyebrowLeft}>
          <span className={styles.checkCircle} aria-hidden="true">
            <img src={checkIcon} alt="" width={11} height={11} />
          </span>
          <span className={styles.eyebrowText}>{t('words.eyebrow')}</span>
        </span>
      </div>

      <div className={styles.headingGroup}>
        <h2 className={styles.heroTitle}>{t('words.titleCompleted')}</h2>
        <p className={styles.subtitle}>
          {t('words.subtitleCompleted', {
            recalled: recalledCount,
            total: totalTodayCount,
          })}
        </p>
      </div>

      <div className={styles.actionsStack}>
        <button
          type="button"
          className={styles.secondaryWhiteButton}
          onClick={onRepeatMore}
        >
          {t('words.repeatMoreCta')}
        </button>

        <button
          type="button"
          className={styles.secondaryWhiteButton}
          onClick={onAddWord}
        >
          {t('words.addWordCta')}
        </button>
      </div>
    </section>
  );
}

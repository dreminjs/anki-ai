import { useTranslation } from 'react-i18next';
import cardsDeckIcon from './cards-deck.svg';
import styles from './TodayWordsCard.module.css';

export interface TodayWordsEyebrowRowProps {
  estimatedMinutes: number;
}

export function TodayWordsEyebrowRow({
  estimatedMinutes,
}: TodayWordsEyebrowRowProps) {
  const { t } = useTranslation('home');

  return (
    <div className={styles.eyebrowRow}>
      <span className={styles.eyebrowLeft}>
        <img
          src={cardsDeckIcon}
          alt=""
          width={14}
          height={14}
          className={styles.eyebrowIcon}
        />
        <span className={styles.eyebrowText}>{t('words.eyebrow')}</span>
      </span>

      <span className={styles.durationMeta}>
        {t('words.durationEstimate', {
          minutes: estimatedMinutes,
        })}
      </span>
    </div>
  );
}

import { useTranslation } from 'react-i18next';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailTopMetaProps {
  level: string;
  wordsCount: number;
  skippedCount: number;
}

export function CardPackDetailTopMeta({
  level,
  wordsCount,
  skippedCount,
}: CardPackDetailTopMetaProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={styles.topMeta}>
      <span className={styles.packBadge}>
        {level} ·{' '}
        {t('form.starterPacks.wordsCount', {
          count: wordsCount,
        })}
      </span>
      {skippedCount > 0 && (
        <span className={styles.skippedBadge}>
          {t('form.packDetail.skippedCount', { count: skippedCount })}
        </span>
      )}
    </div>
  );
}

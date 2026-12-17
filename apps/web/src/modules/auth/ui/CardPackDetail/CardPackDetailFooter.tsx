import { useTranslation } from 'react-i18next';
import { AuthSubmitButton } from '../AuthSubmitButton';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailFooterProps {
  activeCount: number;
  dailyLimit: number;
  onDone: () => void;
}

export function CardPackDetailFooter({
  activeCount,
  dailyLimit,
  onDone,
}: CardPackDetailFooterProps) {
  const { t } = useTranslation('auth');
  const daysEstimate = activeCount > 0 ? Math.ceil(activeCount / dailyLimit) : 0;

  return (
    <div className={styles.footer}>
      <AuthSubmitButton type="button" onClick={onDone}>
        {t('form.packDetail.submit', { count: activeCount })}
      </AuthSubmitButton>
      {daysEstimate > 0 && (
        <p className={styles.paceHint}>
          {t('form.packDetail.paceHint', {
            days: daysEstimate,
            limit: dailyLimit,
          })}
        </p>
      )}
    </div>
  );
}

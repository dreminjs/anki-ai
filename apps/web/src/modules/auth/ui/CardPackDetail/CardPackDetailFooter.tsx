import { useTranslation } from 'react-i18next';
import { AuthSubmitButton } from '../AuthSubmitButton';
import styles from './CardPackDetail.module.css';

export interface CardPackDetailFooterProps {
  activeCount: number;
  dailyLimit: number;
  isSubmitting?: boolean;
  onDone: () => void;
}

export function CardPackDetailFooter({
  activeCount,
  dailyLimit,
  isSubmitting = false,
  onDone,
}: CardPackDetailFooterProps) {
  const { t } = useTranslation('auth');
  const daysEstimate = activeCount > 0 ? Math.ceil(activeCount / dailyLimit) : 0;

  return (
    <div className={styles.footer}>
      <AuthSubmitButton type="button" disabled={isSubmitting} onClick={onDone}>
        {t('form.packDetail.submit')}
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

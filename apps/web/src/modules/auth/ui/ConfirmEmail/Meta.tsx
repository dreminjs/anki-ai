import { useTranslation } from 'react-i18next';
import styles from './ConfirmEmailForm.module.css';

interface MetaProps {
  email: string;
  remainingSeconds: number;
  isResending: boolean;
  onResend: () => void;
  onChangeEmail: () => void;
}

const formatCountdown = (remainingSeconds: number): string => {
  const safe = Math.max(0, remainingSeconds);
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
};

export function Meta({
  email,
  remainingSeconds,
  isResending,
  onResend,
  onChangeEmail,
}: MetaProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={styles.meta}>
      {remainingSeconds > 0 ? (
        <p className={styles.countdown}>
          {t('form.resendCountdown', {
            time: formatCountdown(remainingSeconds),
          })}
        </p>
      ) : (
        <button
          type="button"
          className={styles.resendButton}
          disabled={!email || isResending}
          onClick={onResend}
        >
          {t('form.resendAction')}
        </button>
      )}

      <p className={styles.changeEmailRow}>
        {t('form.wrongEmailPrompt')}{' '}
        <button
          type="button"
          className={styles.changeEmailButton}
          onClick={onChangeEmail}
        >
          {t('form.changeEmailLink')}
        </button>
      </p>

      <p className={styles.spamHint}>{t('form.spamHint')}</p>
    </div>
  );
}

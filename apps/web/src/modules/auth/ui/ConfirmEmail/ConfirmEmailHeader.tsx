import { useTranslation } from 'react-i18next';
import mailIcon from './mail.svg';
import authStyles from '../auth-common.module.css';
import styles from './ConfirmEmailForm.module.css';

interface ConfirmEmailHeaderProps {
  email: string;
}

export function ConfirmEmailHeader({ email }: ConfirmEmailHeaderProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={authStyles.header}>
      <span className={styles.iconBadge} aria-hidden="true">
        <img src={mailIcon} alt="" width={26} height={26} />
      </span>

      <h1 className={authStyles.title}>{t('form.confirmTitle')}</h1>
      <p className={authStyles.subtitle}>
        {t('form.confirmSubtitleBefore')}{' '}
        <span className={styles.emailHighlight}>{email}</span>.{' '}
        {t('form.confirmSubtitleAfter')}
      </p>
    </div>
  );
}

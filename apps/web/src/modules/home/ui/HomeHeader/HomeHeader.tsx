import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import styles from './HomeHeader.module.css';

export interface HomeHeaderProps {
  userInitial: string;
  userName: string;
  onOpenProfile?: () => void;
}

export function HomeHeader({
  userInitial,
  userName,
  onOpenProfile,
}: HomeHeaderProps) {
  const { t } = useTranslation('home');
  const navigate = useNavigate();

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{t('header.title')}</h1>
      <button
        type="button"
        className={styles.avatarButton}
        aria-label={t('header.profileAriaLabel', { name: userName })}
        onClick={onOpenProfile ?? (() => navigate('/analytics'))}
      >
        <span className={styles.avatarInitial}>{userInitial}</span>
      </button>
    </header>
  );
}

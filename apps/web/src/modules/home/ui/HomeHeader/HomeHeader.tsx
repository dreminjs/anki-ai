import { useTranslation } from 'react-i18next';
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

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{t('header.title')}</h1>
      <button
        type="button"
        className={styles.avatarButton}
        aria-label={t('header.profileAriaLabel', { name: userName })}
        onClick={onOpenProfile}
      >
        <span className={styles.avatarInitial}>{userInitial}</span>
      </button>
    </header>
  );
}

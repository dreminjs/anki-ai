import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { GhostMascot } from '../GhostMascot';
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
      <div className={styles.brand}>
        <GhostMascot size={30} className={styles.mascot} />
        <span className={styles.brandName}>Senso</span>
      </div>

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

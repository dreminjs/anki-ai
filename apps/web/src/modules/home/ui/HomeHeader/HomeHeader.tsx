import { GhostMascot } from '../GhostMascot';
import { SettingsMenu } from './SettingsMenu';
import styles from './HomeHeader.module.css';

export interface HomeHeaderProps {
  userInitial: string;
  userName: string;
  onOpenProfile?: () => void;
}

export function HomeHeader({ onOpenProfile }: HomeHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.brand}>
        <GhostMascot size={30} className={styles.mascot} />
        <span className={styles.brandName}>Senso</span>
      </div>

      <SettingsMenu onOpenProfile={onOpenProfile} />
    </header>
  );
}

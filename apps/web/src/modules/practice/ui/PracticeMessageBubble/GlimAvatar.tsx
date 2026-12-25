import { GhostMascot } from '../../../home/ui/GhostMascot';
import styles from './PracticeMessageBubble.module.css';

export interface GlimAvatarProps {
  show: boolean;
  phase?: 'idle' | 'writing';
}

export function GlimAvatar({ show, phase = 'idle' }: GlimAvatarProps) {
  if (!show) {
    return <div className={styles.avatarSpacer} aria-hidden="true" />;
  }

  return (
    <div className={styles.avatar} aria-hidden="true">
      <GhostMascot size={24} phase={phase} />
    </div>
  );
}

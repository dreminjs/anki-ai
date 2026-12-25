import { GhostMascot } from '../../../home/ui/GhostMascot';
import styles from './MessageLoader.module.css';

export interface MessageLoaderProps {
  label?: string;
}

export function MessageLoader({
  label = 'Глим печатает ответ',
}: MessageLoaderProps) {
  return (
    <div
      className={styles.loaderRow}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className={styles.avatar} aria-hidden="true">
        <GhostMascot size={24} phase="writing" />
      </div>

      <div className={styles.bubble} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    </div>
  );
}

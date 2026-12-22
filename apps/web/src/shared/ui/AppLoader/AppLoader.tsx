import clsx from 'clsx';
import glimLoaderIcon from './glim-loader.svg';
import styles from './AppLoader.module.css';

export interface AppLoaderProps {
  variant?: 'fullscreen' | 'inline';
  label?: string;
  showBrand?: boolean;
  className?: string;
}

export function AppLoader({
  variant = 'fullscreen',
  label = 'Загружаем страницу…',
  showBrand = true,
  className,
}: AppLoaderProps) {
  return (
    <div
      className={clsx(
        styles.root,
        variant === 'fullscreen' ? styles.fullscreen : styles.inline,
        className,
      )}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className={styles.mascotStage} aria-hidden="true">
        <img
          src={glimLoaderIcon}
          alt=""
          width={84}
          height={84}
          className={styles.mascot}
        />
        <span className={styles.shadow} />
      </div>

      {showBrand && (
        <div className={styles.brandRow} aria-hidden="true">
          <p className={styles.wordmark}>Senso</p>
        </div>
      )}

      <div className={styles.dots} aria-hidden="true">
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>

      <p className={styles.label}>{label}</p>
    </div>
  );
}

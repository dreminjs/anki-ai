import clsx from 'clsx';
import styles from './RetryBox.module.css';

export interface RetryBoxProps {
  message: string;
  retryLabel: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function RetryBox({
  message,
  retryLabel,
  onRetry,
  isRetrying = false,
  className,
}: RetryBoxProps) {
  return (
    <div className={clsx(styles.box, className)} role="alert">
      <span>{message}</span>
      <button
        type="button"
        className={styles.button}
        disabled={isRetrying}
        onClick={onRetry}
      >
        {retryLabel}
      </button>
    </div>
  );
}

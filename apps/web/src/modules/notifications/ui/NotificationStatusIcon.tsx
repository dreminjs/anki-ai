import clsx from 'clsx';
import type { NotificationType } from '../models/notification.interface';
import styles from './NotificationList.module.css';

interface NotificationStatusIconProps {
  type: NotificationType;
}

const ICON_CLASS_BY_TYPE: Record<NotificationType, string> = {
  success: styles.iconSuccess,
  error: styles.iconError,
  warning: styles.iconWarning,
  info: styles.iconInfo,
};

export function NotificationStatusIcon({ type }: NotificationStatusIconProps) {
  return (
    <span
      aria-hidden="true"
      className={clsx(styles.icon, ICON_CLASS_BY_TYPE[type])}
    >
      {type === 'success' && (
        <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
          <circle
            cx="10"
            cy="10"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M6.75 10.25L9 12.5L13.5 7.75"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {type === 'error' && (
        <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
          <circle
            cx="10"
            cy="10"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M7.5 7.5L12.5 12.5M12.5 7.5L7.5 12.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      )}

      {type === 'warning' && (
        <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
          <path
            d="M9.13 3.45L2.42 15.12A1 1 0 0 0 3.29 16.62H16.71A1 1 0 0 0 17.58 15.12L10.87 3.45A1 1 0 0 0 9.13 3.45Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M10 7.75V11"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="10" cy="13.75" r="0.9" fill="currentColor" />
        </svg>
      )}

      {type === 'info' && (
        <svg viewBox="0 0 20 20" fill="none" width="18" height="18">
          <circle
            cx="10"
            cy="10"
            r="8.25"
            stroke="currentColor"
            strokeWidth="1.75"
          />
          <path
            d="M10 9.25V13.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="10" cy="6.6" r="0.95" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

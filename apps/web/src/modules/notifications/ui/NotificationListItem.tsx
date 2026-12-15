import clsx from 'clsx';
import type { NotificationItem } from '../models/notification.interface';
import { NotificationStatusIcon } from './NotificationStatusIcon';
import styles from './NotificationList.module.css';

interface NotificationListItemProps {
  item: NotificationItem;
  onClose: (id: string) => void;
}

export function NotificationListItem({
  item,
  onClose,
}: NotificationListItemProps) {
  return (
    <div
      role={item.type === 'error' ? 'alert' : 'status'}
      className={clsx(styles.item, styles[item.type])}
    >
      <NotificationStatusIcon type={item.type} />

      <div className={styles.content}>
        {item.title && <strong className={styles.title}>{item.title}</strong>}
        <span
          className={clsx(
            styles.message,
            item.title && styles.messageWithTitle,
          )}
        >
          {item.message}
        </span>
      </div>

      <button
        type="button"
        aria-label="Закрыть уведомление"
        onClick={() => onClose(item.id)}
        className={styles.closeButton}
      >
        ×
      </button>
    </div>
  );
}

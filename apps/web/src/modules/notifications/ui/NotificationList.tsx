import {
  useNotifications,
  useRemoveNotification,
} from '../store/notifications.selectors';
import { NotificationListItem } from './NotificationListItem';
import styles from './NotificationList.module.css';

export function NotificationList() {
  const notifications = useNotifications();
  const removeNotification = useRemoveNotification();

  if (notifications.size === 0) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Уведомления"
      aria-live="polite"
      className={styles.container}
    >
      {Array.from(notifications.values()).map((item) => (
        <NotificationListItem
          key={item.id}
          item={item}
          onClose={removeNotification}
        />
      ))}
    </div>
  );
}

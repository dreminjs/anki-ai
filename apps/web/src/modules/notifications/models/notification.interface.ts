export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title?: string;
  message: string;
  duration?: number;
  createdAt: number;
}

export type AddNotificationInput = Omit<NotificationItem, 'id' | 'createdAt'>;

export interface NotificationsState {
  notifications: Map<string, NotificationItem>;
  addNotification: (input: AddNotificationInput) => string;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

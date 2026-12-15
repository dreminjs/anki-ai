import { create } from 'zustand';
import type {
  NotificationItem,
  NotificationsState,
} from '../models/notification.interface';

const DEFAULT_DURATION = 4000;
const timers = new Map<string, ReturnType<typeof setTimeout>>();

const clearTimer = (id: string) => {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
};

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: [],

  addNotification: ({ type, message, title, duration = DEFAULT_DURATION }) => {
    const id = crypto.randomUUID();
    const item: NotificationItem = {
      id,
      type,
      title,
      message,
      duration,
      createdAt: Date.now(),
    };

    set((state) => ({
      notifications: [...state.notifications, item],
    }));

    if (duration > 0) {
      const timer = setTimeout(() => {
        timers.delete(id);
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        }));
      }, duration);
      timers.set(id, timer);
    }

    return id;
  },

  removeNotification: (id) => {
    clearTimer(id);
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotifications: () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    set({ notifications: [] });
  },
}));

export const notify = {
  success: (message: string, title?: string, duration?: number) =>
    useNotificationsStore
      .getState()
      .addNotification({ type: 'success', message, title, duration }),
  error: (message: string, title?: string, duration?: number) =>
    useNotificationsStore
      .getState()
      .addNotification({ type: 'error', message, title, duration }),
  warning: (message: string, title?: string, duration?: number) =>
    useNotificationsStore
      .getState()
      .addNotification({ type: 'warning', message, title, duration }),
  info: (message: string, title?: string, duration?: number) =>
    useNotificationsStore
      .getState()
      .addNotification({ type: 'info', message, title, duration }),
};

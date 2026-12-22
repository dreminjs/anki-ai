import { create } from 'zustand';
import { generateUuid } from '../../../shared/helpers/generate-uuid';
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

export const useNotificationsStore = create<NotificationsState>((set, get) => ({
  notifications: new Map<string, NotificationItem>(),

  addNotification: ({ type, message, title, duration = DEFAULT_DURATION }) => {
    const id = generateUuid();
    const item: NotificationItem = {
      id,
      type,
      title,
      message,
      duration,
      createdAt: Date.now(),
    };

    set((state) => {
      const next = new Map(state.notifications);
      next.set(id, item);
      return { notifications: next };
    });

    if (duration > 0) {
      const timer = setTimeout(() => {
        timers.delete(id);
        get().removeNotification(id);
      }, duration);
      timers.set(id, timer);
    }

    return id;
  },

  removeNotification: (id) => {
    clearTimer(id);
    set((state) => {
      if (!state.notifications.has(id)) {
        return state;
      }
      const next = new Map(state.notifications);
      next.delete(id);
      return { notifications: next };
    });
  },

  clearNotifications: () => {
    timers.forEach((timer) => clearTimeout(timer));
    timers.clear();
    set((state) =>
      state.notifications.size === 0
        ? state
        : { notifications: new Map<string, NotificationItem>() },
    );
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

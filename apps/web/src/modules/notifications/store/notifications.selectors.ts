import { useNotificationsStore } from './notifications.store';

export const useNotifications = () =>
  useNotificationsStore((state) => state.notifications);

export const useAddNotification = () =>
  useNotificationsStore((state) => state.addNotification);

export const useRemoveNotification = () =>
  useNotificationsStore((state) => state.removeNotification);

export const useClearNotifications = () =>
  useNotificationsStore((state) => state.clearNotifications);

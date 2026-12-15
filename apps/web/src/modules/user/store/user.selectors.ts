import { useUserStore } from './user.store';

export const usePendingEmail = () =>
  useUserStore((state) => state.pendingEmail);
export const useSetPendingEmail = () =>
  useUserStore((state) => state.setPendingEmail);
export const useResetUser = () => useUserStore((state) => state.resetUser);

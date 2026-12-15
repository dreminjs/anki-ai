import { useUserStore } from './user.store';

export const usePendingEmail = () =>
  useUserStore((state) => state.pendingEmail);
export const useResendAvailableAt = () =>
  useUserStore((state) => state.resendAvailableAt);
export const useOnboardingDraft = () =>
  useUserStore((state) => state.onboardingDraft);
export const useSetPendingEmail = () =>
  useUserStore((state) => state.setPendingEmail);
export const useSetResendAvailableAt = () =>
  useUserStore((state) => state.setResendAvailableAt);
export const useUpdateOnboardingDraft = () =>
  useUserStore((state) => state.updateOnboardingDraft);
export const useResetOnboardingDraft = () =>
  useUserStore((state) => state.resetOnboardingDraft);
export const useResetUser = () => useUserStore((state) => state.resetUser);

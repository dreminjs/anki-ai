import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  OnboardingProfileDraft,
  UserState,
} from '../models/user.interface';

const INITIAL_ONBOARDING_DRAFT: OnboardingProfileDraft = {
  username: '',
  nativeLanguage: 'ru',
  learningLanguage: 'en',
  selfAssessedLevel: 'B1',
  dailyRepeatWordsLimit: 10,
  userInterests: [],
};

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      pendingEmail: null,
      resendAvailableAt: null,
      onboardingDraft: INITIAL_ONBOARDING_DRAFT,
      setPendingEmail: (pendingEmail) => set({ pendingEmail }),
      setResendAvailableAt: (resendAvailableAt) => set({ resendAvailableAt }),
      updateOnboardingDraft: (patch) =>
        set((state) => ({
          onboardingDraft: { ...state.onboardingDraft, ...patch },
        })),
      resetOnboardingDraft: () =>
        set({ onboardingDraft: INITIAL_ONBOARDING_DRAFT }),
      resetUser: () =>
        set({
          pendingEmail: null,
          resendAvailableAt: null,
          onboardingDraft: INITIAL_ONBOARDING_DRAFT,
        }),
    }),
    {
      name: 'anki-ai-user',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<UserState> | undefined;
        return {
          ...currentState,
          ...persisted,
          onboardingDraft: {
            ...INITIAL_ONBOARDING_DRAFT,
            ...persisted?.onboardingDraft,
            userInterests: Array.isArray(
              persisted?.onboardingDraft?.userInterests,
            )
              ? persisted.onboardingDraft.userInterests
              : INITIAL_ONBOARDING_DRAFT.userInterests,
          },
        };
      },
    },
  ),
);

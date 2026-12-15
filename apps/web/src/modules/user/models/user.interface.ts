export type RegistrationStep =
  | 'credentials'
  | 'confirm-email'
  | 'setup-profile'
  | 'completed';

export type OnboardingCefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface OnboardingProfileDraft {
  username: string;
  nativeLanguage: string;
  learningLanguage: string;
  selfAssessedLevel: OnboardingCefrLevel;
  dailyRepeatWordsLimit: number;
  userInterests: string[];
}

export interface UserState {
  pendingEmail: string | null;
  resendAvailableAt: number | null;
  onboardingDraft: OnboardingProfileDraft;
  setPendingEmail: (email: string | null) => void;
  setResendAvailableAt: (timestamp: number | null) => void;
  updateOnboardingDraft: (patch: Partial<OnboardingProfileDraft>) => void;
  resetOnboardingDraft: () => void;
  resetUser: () => void;
}

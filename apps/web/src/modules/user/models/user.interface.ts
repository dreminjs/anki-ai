export type RegistrationStep =
  | 'credentials'
  | 'confirm-email'
  | 'setup-profile'
  | 'completed';

export interface UserState {
  pendingEmail: string | null;
  setPendingEmail: (email: string | null) => void;
  resetUser: () => void;
}

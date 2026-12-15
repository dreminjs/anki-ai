import type { TUser } from 'types';
import type { RegistrationStep } from '../models/user.interface';

export const getRegistrationStep = (
  user: TUser | null | undefined,
): RegistrationStep => {
  if (!user) return 'credentials';
  if (!user.emailConfirmed) return 'confirm-email';
  if (!user.userInfo) return 'setup-profile';
  return 'completed';
};

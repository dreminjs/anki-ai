export type TCreateUserDto = {
  email: string;
  passwordHash?: string | null;
  emailConfirmed?: boolean;
};

export type TCreateUserInfoDto = {
  username: string;
  nativeLanguageId: string;
  timezone?: string;
  uiLocale?: string;
  reminderTime?: string | null;
};

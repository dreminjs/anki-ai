export type TCreateUserDto = {
  email: string;
  passwordHash?: string | null;
  emailConfirmed?: boolean;
};

export type TCreateUserInfoDto = {
  username: string;
  affectionateName?: string | null;
  nativeLanguageId: string;
  timezone?: string;
  uiLocale?: string;
  reminderTime?: string | null;
};

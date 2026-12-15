import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

export const useAuthFormSchema = (isLogin: boolean) => {
  const { t } = useTranslation('auth');

  return useMemo(
    () =>
      z.object({
        email: z.email(t('form.validation.emailInvalid')).trim(),
        password: isLogin
          ? z.string().min(1, t('form.validation.passwordRequired'))
          : z.string().min(6, t('form.validation.passwordMin')),
      }),
    [isLogin, t],
  );
};

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { TAuthDto } from 'types';
import { useAuthFormSchema } from '../../hooks';
import { AuthFormContainer } from './AuthFormContainer';
import { AuthInput } from './AuthInput';
import { AuthSubmitButton } from '../AuthSubmitButton';
import styles from '../auth-common.module.css';
import { AuthFormHeader } from './AuthFormHeader';
import { AuthFormFooter } from './AuthFormFooter';

export type AuthFormMode = 'login' | 'register';

interface AuthFormProps {
  mode: AuthFormMode;
  isSubmitting?: boolean;
  onSubmit: (dto: TAuthDto) => void;
}

export function AuthForm({
  mode,
  isSubmitting = false,
  onSubmit,
}: AuthFormProps) {
  const { t } = useTranslation('auth');
  const isLogin = mode === 'login';
  const schema = useAuthFormSchema(isLogin);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TAuthDto>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={isLogin ? t('form.loginTitle') : t('form.registerTitle')}
          subtitle={
            isLogin ? t('form.loginSubtitle') : t('form.registerSubtitle')
          }
        />
      }
    >
      <form
        className={styles.form}
        onSubmit={handleSubmit((dto) => {
          if (isSubmitting) return;
          onSubmit(dto);
        })}
        noValidate
      >
        <AuthInput
          label={t('form.emailLabel')}
          type="email"
          autoComplete="email"
          placeholder={t('form.emailPlaceholder')}
          disabled={isSubmitting}
          error={errors.email?.message}
          {...register('email')}
        />

        <AuthInput
          label={t('form.passwordLabel')}
          type="password"
          autoComplete={isLogin ? 'current-password' : 'new-password'}
          placeholder={t('form.passwordPlaceholder')}
          disabled={isSubmitting}
          error={errors.password?.message}
          {...register('password')}
        />

        <AuthSubmitButton isLoading={isSubmitting}>
          {isLogin ? t('form.loginSubmit') : t('form.registerSubmit')}
        </AuthSubmitButton>
      </form>

      <AuthFormFooter
        prompt={
          isLogin ? t('form.loginSwitchPrompt') : t('form.registerSwitchPrompt')
        }
        linkLabel={
          isLogin ? t('form.loginSwitchLink') : t('form.registerSwitchLink')
        }
        to={isLogin ? '/register' : '/login'}
      />
    </AuthFormContainer>
  );
}

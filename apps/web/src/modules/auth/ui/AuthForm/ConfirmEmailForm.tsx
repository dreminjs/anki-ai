import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useGetMeQuery, usePendingEmail, useResetUser } from '../../../user';
import { useConfirmEmailMutation } from '../../queries';
import { AuthFormContainer } from './AuthFormContainer';
import { AuthFormHeader } from './AuthFormHeader';
import { AuthInput } from './AuthInput';
import styles from './AuthForm.module.css';

interface ConfirmEmailFormProps {
  onSuccess?: () => void;
}

export function ConfirmEmailForm({ onSuccess }: ConfirmEmailFormProps) {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { data: user } = useGetMeQuery();
  const pendingEmail = usePendingEmail();
  const resetUser = useResetUser();
  const confirmEmailMutation = useConfirmEmailMutation();

  const [code, setCode] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) return;
    confirmEmailMutation.mutate(
      { code: trimmed },
      {
        onSuccess: () => {
          onSuccess?.();
        },
      },
    );
  };

  const handleRestart = () => {
    resetUser();
    navigate('/register');
  };

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={t('form.confirmTitle')}
          subtitle={t('form.confirmSubtitle', {
            email: pendingEmail ?? user?.email ?? '',
          })}
        />
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <AuthInput
          label={t('form.codeLabel')}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          className={styles.codeInput}
          placeholder={t('form.codePlaceholder')}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button
          type="submit"
          className={styles.submitButton}
          disabled={confirmEmailMutation.isPending}
        >
          {t('form.confirmSubmit')}
        </button>
      </form>

      <button
        type="button"
        className={styles.secondaryButton}
        onClick={handleRestart}
      >
        {t('form.restartRegister')}
      </button>
    </AuthFormContainer>
  );
}

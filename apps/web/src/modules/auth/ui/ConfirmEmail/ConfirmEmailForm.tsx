import { useState, type FormEvent } from 'react';
import clsx from 'clsx';
import { OTPInput, REGEXP_ONLY_DIGITS_AND_CHARS, type SlotProps } from 'input-otp';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  useGetMeQuery,
  usePendingEmail,
  useResendAvailableAt,
  useResetUser,
} from '../../../user';
import {
  useConfirmEmailMutation,
  useResendVerificationMutation,
} from '../../queries';
import { useResendCountdown } from '../../hooks';
import { AuthFormContainer } from '../AuthForm/AuthFormContainer';
import { AuthSubmitButton } from '../AuthSubmitButton';
import { BackButton } from './BackButton';
import { ConfirmEmailHeader } from './ConfirmEmailHeader';
import { Meta } from './Meta';
import authStyles from '../auth-common.module.css';
import styles from './ConfirmEmailForm.module.css';

interface ConfirmEmailFormProps {
  onSuccess?: () => void;
}

const CODE_LENGTH = 6;

function OtpSlot({ char, hasFakeCaret, isActive }: SlotProps) {
  return (
    <div className={clsx(styles.otpSlot, isActive && styles.otpSlotActive)}>
      {char}
      {hasFakeCaret && <span className={styles.otpCaret} />}
    </div>
  );
}

export function ConfirmEmailForm({ onSuccess }: ConfirmEmailFormProps) {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const { data: user } = useGetMeQuery();
  const pendingEmail = usePendingEmail();
  const resendAvailableAt = useResendAvailableAt();
  const resetUser = useResetUser();

  const confirmEmailMutation = useConfirmEmailMutation();
  const resendMutation = useResendVerificationMutation();

  const [code, setCode] = useState('');

  const email = pendingEmail ?? user?.email ?? '';
  const remainingSeconds = useResendCountdown(resendAvailableAt);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.length !== CODE_LENGTH) return;
    confirmEmailMutation.mutate(
      { code },
      {
        onSuccess: () => {
          onSuccess?.();
        },
      },
    );
  };

  const handleResend = () => {
    if (!email || remainingSeconds > 0 || resendMutation.isPending) return;
    resendMutation.mutate({ email });
  };

  const handleChangeEmail = () => {
    resetUser();
    navigate('/register');
  };

  return (
    <>
      <BackButton
        ariaLabel={t('form.backAriaLabel')}
        onClick={handleChangeEmail}
      />
      <AuthFormContainer
        header={<ConfirmEmailHeader email={email} />}
      >
        <form className={authStyles.form} onSubmit={handleSubmit}>
          <OTPInput
            maxLength={CODE_LENGTH}
            pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
            inputMode="text"
            autoComplete="one-time-code"
            aria-label={t('form.codeLabel')}
            value={code}
            onChange={(value) => setCode(value.toUpperCase())}
            containerClassName={styles.otpContainer}
            render={({ slots }) => (
              <>
                {slots.map((slot, index) => (
                  <OtpSlot key={index} {...slot} />
                ))}
              </>
            )}
          />

          <AuthSubmitButton
            disabled={code.length !== CODE_LENGTH || confirmEmailMutation.isPending}
          >
            {t('form.confirmSubmit')}
          </AuthSubmitButton>
        </form>

        <Meta
          email={email}
          remainingSeconds={remainingSeconds}
          isResending={resendMutation.isPending}
          onResend={handleResend}
          onChangeEmail={handleChangeEmail}
        />
      </AuthFormContainer>
    </>

  );
}

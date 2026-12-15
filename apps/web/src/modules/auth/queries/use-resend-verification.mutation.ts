import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TResendVerificationCodeDto } from 'types';
import { notify, useRemoveNotification } from '../../notifications';
import { useSetResendAvailableAt } from '../../user';
import { resendVerification } from '../services';
import { getAuthErrorMessage } from '../helpers';

const RESEND_COOLDOWN_MS = 15 * 60 * 1000;

export const useResendVerificationMutation = () => {
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();
  const setResendAvailableAt = useSetResendAvailableAt();

  return useMutation({
    mutationFn: (dto: TResendVerificationCodeDto) => resendVerification(dto),
    onMutate: () => {
      const toastId = notify.info(t('resendVerification.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: (_data, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      setResendAvailableAt(Date.now() + RESEND_COOLDOWN_MS);
      notify.success(t('resendVerification.success'));
    },
    onError: (error, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      notify.error(
        getAuthErrorMessage(error, t('resendVerification.errorFallback')),
        t('resendVerification.errorTitle'),
      );
    },
  });
};

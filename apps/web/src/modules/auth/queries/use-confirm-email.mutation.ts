import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TVerificationCode } from 'types';
import { setAccessToken } from '../../infra/api';
import { notify, useRemoveNotification } from '../../notifications';
import {
  userKeys,
  useSetPendingEmail,
  useSetResendAvailableAt,
} from '../../user';
import { confirmEmail } from '../services';
import { authKeys, getAuthErrorMessage } from '../helpers';

export const useConfirmEmailMutation = () => {
  const qc = useQueryClient();
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();
  const setPendingEmail = useSetPendingEmail();
  const setResendAvailableAt = useSetResendAvailableAt();

  return useMutation({
    mutationFn: (dto: TVerificationCode) => confirmEmail(dto),
    onMutate: () => {
      const toastId = notify.info(t('confirmEmail.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: ({ user, accessToken }, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      if (accessToken) {
        setAccessToken(accessToken);
      }
      setPendingEmail(null);
      setResendAvailableAt(null);
      qc.setQueryData(userKeys.me(), user);
      qc.invalidateQueries({ queryKey: authKeys.all });
      notify.success(t('confirmEmail.success'));
    },
    onError: (error, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      notify.error(
        getAuthErrorMessage(error, t('confirmEmail.errorFallback')),
        t('confirmEmail.errorTitle'),
      );
    },
  });
};

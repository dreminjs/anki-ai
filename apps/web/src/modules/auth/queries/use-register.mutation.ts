import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TAuthDto } from 'types';
import { notify, useRemoveNotification } from '../../notifications';
import {
  userKeys,
  useSetPendingEmail,
  useSetResendAvailableAt,
} from '../../user';
import { register } from '../services';
import { authKeys, getAuthErrorMessage } from '../helpers';

export const useRegisterMutation = () => {
  const qc = useQueryClient();
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();
  const setPendingEmail = useSetPendingEmail();
  const setResendAvailableAt = useSetResendAvailableAt();

  return useMutation({
    mutationFn: (dto: TAuthDto) => register(dto),
    onMutate: () => {
      const toastId = notify.info(t('register.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: async (_data, variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      setPendingEmail(variables.email);
      setResendAvailableAt(Date.now() + 15 * 60 * 1000);
      await qc.invalidateQueries({ queryKey: userKeys.me() });
      qc.invalidateQueries({ queryKey: authKeys.all });
      notify.success(t('register.success'));
    },
    onError: (error, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      notify.error(
        getAuthErrorMessage(error, t('register.errorFallback')),
        t('register.errorTitle'),
      );
    },
  });
};

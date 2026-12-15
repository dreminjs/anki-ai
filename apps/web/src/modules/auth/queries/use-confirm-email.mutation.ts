import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import type { TVerificationCode } from 'types';
import { notify, useRemoveNotification } from '../../notifications';
import { confirmEmail } from '../services';
import { authKeys, getAuthErrorMessage } from '../helpers';

export const useConfirmEmailMutation = () => {
  const qc = useQueryClient();
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();

  return useMutation({
    mutationFn: (dto: TVerificationCode) => confirmEmail(dto),
    onMutate: () => {
      const toastId = notify.info(t('confirmEmail.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: (_data, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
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

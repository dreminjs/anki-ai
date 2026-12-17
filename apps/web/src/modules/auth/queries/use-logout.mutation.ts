import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { clearAccessToken } from '../../infra/api';
import { notify, useRemoveNotification } from '../../notifications';
import { useResetUser } from '../../user';
import { logout } from '../services';
import { getAuthErrorMessage } from '../helpers';

export const useLogoutMutation = () => {
  const qc = useQueryClient();
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();
  const resetUser = useResetUser();

  return useMutation({
    mutationFn: () => logout(),
    onMutate: () => {
      const toastId = notify.info(t('logout.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: (_data, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      clearAccessToken();
      resetUser();
      qc.clear();
      notify.success(t('logout.success'));
    },
    onError: (error, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      notify.error(
        getAuthErrorMessage(error, t('logout.errorFallback')),
        t('logout.errorTitle'),
      );
    },
  });
};

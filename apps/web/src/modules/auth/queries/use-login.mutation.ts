import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import { setAccessToken } from '../../infra/api';
import { notify, useRemoveNotification } from '../../notifications';
import { userKeys, useSetPendingEmail } from '../../user';
import { login } from '../services';
import { authKeys, getAuthErrorMessage } from '../helpers';

export const useLoginMutation = () => {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const { t } = useTranslation('auth');
  const removeNotification = useRemoveNotification();
  const setPendingEmail = useSetPendingEmail();

  return useMutation({
    mutationFn: (dto: TAuthDto) => login(dto),
    onMutate: () => {
      const toastId = notify.info(t('login.loading'), undefined, 0);
      return { toastId };
    },
    onSuccess: ({ user, accessToken }, variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      if (!user.emailConfirmed) {
        setPendingEmail(user.email || variables.email);
        void navigate('/confirm-email');
        return;
      }
      if (accessToken) {
        setAccessToken(accessToken);
      }
      qc.setQueryData(userKeys.me(), user);
      qc.invalidateQueries({ queryKey: authKeys.all });
      notify.success(t('login.success'));
    },
    onError: (error, _variables, context) => {
      if (context?.toastId) {
        removeNotification(context.toastId);
      }
      notify.error(
        getAuthErrorMessage(error, t('login.errorFallback')),
        t('login.errorTitle'),
      );
    },
  });
};

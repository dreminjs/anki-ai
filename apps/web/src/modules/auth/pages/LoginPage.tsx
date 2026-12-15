import axios from 'axios';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import {
  getMe,
  getRegistrationStep,
  useSetPendingEmail,
  userKeys,
} from '../../user';
import { useLoginMutation } from '../queries';
import { AuthForm } from '../ui/AuthForm';

export function LoginPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const setPendingEmail = useSetPendingEmail();
  const loginMutation = useLoginMutation();

  const handleSubmit = (dto: TAuthDto) => {
    loginMutation.mutate(dto, {
      onSuccess: async () => {
        const user = await queryClient.fetchQuery({
          queryKey: userKeys.me(),
          queryFn: getMe,
        });

        const step = getRegistrationStep(user);
        if (step === 'confirm-email') {
          setPendingEmail(user?.email ?? dto.email);
          navigate('/confirm-email');
          return;
        }

        if (step === 'setup-profile') {
          navigate('/acquaintance');
          return;
        }

        navigate('/');
      },
      onError: (error) => {
        if (axios.isAxiosError(error) && error.response?.status === 403) {
          setPendingEmail(dto.email);
          navigate('/confirm-email');
        }
      },
    });
  };

  return (
    <AuthForm
      mode="login"
      isSubmitting={loginMutation.isPending}
      onSubmit={handleSubmit}
    />
  );
}

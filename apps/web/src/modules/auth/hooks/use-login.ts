import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import { getRegistrationStep, useSetPendingEmail } from '../../user';
import { useLoginMutation } from '../queries';

export function useLogin() {
  const navigate = useNavigate();
  const setPendingEmail = useSetPendingEmail();
  const loginMutation = useLoginMutation();

  const handleSubmit = (dto: TAuthDto) => {
    loginMutation.mutate(dto, {
      onSuccess: ({ user }) => {
        const step = getRegistrationStep(user);
        if (step === 'confirm-email') {
          setPendingEmail(user.email);
          navigate('/confirm-email');
          return;
        }

        if (step === 'setup-profile') {
          navigate('/acquaintance');
          return;
        }

        navigate('/');
      },
    });
  };

  return {
    handleSubmit,
    isSubmitting: loginMutation.isPending,
  };
}

import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import { useRegisterMutation } from '../queries';

export function useRegister() {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const handleSubmit = (dto: TAuthDto) => {
    registerMutation.mutate(dto, {
      onSuccess: () => {
        navigate('/confirm-email');
      },
    });
  };

  return {
    handleSubmit,
    isSubmitting: registerMutation.isPending,
  };
}

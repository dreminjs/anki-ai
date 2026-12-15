import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import { useRegisterMutation } from '../queries';
import { AuthForm } from '../ui/AuthForm';

export function RegisterPage() {
  const navigate = useNavigate();
  const registerMutation = useRegisterMutation();

  const handleSubmit = (dto: TAuthDto) => {
    registerMutation.mutate(dto, {
      onSuccess: () => {
        navigate('/confirm-email');
      },
    });
  };

  return (
    <AuthForm
      mode="register"
      isSubmitting={registerMutation.isPending}
      onSubmit={handleSubmit}
    />
  );
}

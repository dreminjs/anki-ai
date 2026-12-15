import { useNavigate } from 'react-router';
import type { TAuthDto } from 'types';
import { useLoginMutation } from '../queries';
import { AuthForm } from '../ui/AuthForm';

export function LoginPage() {
  const navigate = useNavigate();
  const loginMutation = useLoginMutation();

  const handleSubmit = (dto: TAuthDto) => {
    loginMutation.mutate(dto, {
      onSuccess: () => {
        navigate('/');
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

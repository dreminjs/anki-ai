import { useLogin } from '../hooks';
import { AuthForm } from '../ui/AuthForm';

export function LoginPage() {
  const { handleSubmit, isSubmitting } = useLogin();

  return (
    <AuthForm
      mode="login"
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
}

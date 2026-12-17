import { useRegister } from '../hooks';
import { AuthForm } from '../ui/AuthForm';

export function RegisterPage() {
  const { handleSubmit, isSubmitting } = useRegister();

  return (
    <AuthForm
      mode="register"
      isSubmitting={isSubmitting}
      onSubmit={handleSubmit}
    />
  );
}

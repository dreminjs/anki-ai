import { Navigate, Outlet } from 'react-router';
import {
  getRegistrationStep,
  useGetMeQuery,
  usePendingEmail,
  type RegistrationStep,
} from '../../user';

interface RegistrationStepGuardProps {
  requiredStep: Extract<RegistrationStep, 'confirm-email' | 'setup-profile'>;
}

const STEP_ROUTE: Record<RegistrationStep, string> = {
  credentials: '/register',
  'confirm-email': '/confirm-email',
  'setup-profile': '/acquaintance',
  completed: '/',
};

export function RegistrationStepGuard({
  requiredStep,
}: RegistrationStepGuardProps) {
  const { data: user, isLoading } = useGetMeQuery();
  const pendingEmail = usePendingEmail();

  if (isLoading) {
    return null;
  }

  // После регистрации токены ещё не выданы — на confirm-email пускаем по pendingEmail
  if (!user) {
    if (requiredStep === 'confirm-email' && pendingEmail) {
      return <Outlet />;
    }
    return <Navigate to="/register" replace />;
  }

  const currentStep = getRegistrationStep(user);

  if (currentStep !== requiredStep) {
    return <Navigate to={STEP_ROUTE[currentStep]} replace />;
  }

  return <Outlet />;
}

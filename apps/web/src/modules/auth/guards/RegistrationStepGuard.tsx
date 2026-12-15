import { Navigate, Outlet } from 'react-router';
import {
  getRegistrationStep,
  useGetMeQuery,
  type RegistrationStep,
} from '../../user';

interface RegistrationStepGuardProps {
  requiredStep: Extract<RegistrationStep, 'confirm-email' | 'setup-profile'>;
}

const STEP_ROUTE: Record<RegistrationStep, string> = {
  credentials: '/register',
  'confirm-email': '/confirm-email',
  'setup-profile': '/setup-profile',
  completed: '/',
};

export function RegistrationStepGuard({
  requiredStep,
}: RegistrationStepGuardProps) {
  const { data: user, isLoading } = useGetMeQuery();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/register" replace />;
  }

  const currentStep = getRegistrationStep(user);

  if (currentStep !== requiredStep) {
    return <Navigate to={STEP_ROUTE[currentStep]} replace />;
  }

  return <Outlet />;
}

import { Navigate, Outlet } from 'react-router';
import { getRegistrationStep, useGetMeQuery } from '../../user';

export function RequireAuthGuard() {
  const { data: user, isLoading } = useGetMeQuery();

  if (isLoading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const step = getRegistrationStep(user);

  if (step === 'confirm-email') {
    return <Navigate to="/confirm-email" replace />;
  }

  if (step === 'setup-profile') {
    return <Navigate to="/setup-profile" replace />;
  }

  return <Outlet />;
}

import { Navigate, Outlet } from 'react-router';
import { getRegistrationStep, useGetMeQuery } from '../../user';

export function GuestOnlyGuard() {
  const { data: user, isLoading } = useGetMeQuery();

  if (isLoading) {
    return null;
  }

  if (user && getRegistrationStep(user) === 'completed') {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

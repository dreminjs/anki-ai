import { createBrowserRouter } from 'react-router';
import {
  AcquaintancePage,
  CardPackDetailPage,
  ConfirmEmailPage,
  GuestOnlyGuard,
  InterestsPage,
  LoginPage,
  OnboardingLayout,
  RegisterPage,
  RegistrationStepGuard,
  SetupLevelAndPacePage,
  StarterPacksPage,
} from '../auth';
import { App } from './App';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    element: <GuestOnlyGuard />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    element: <RegistrationStepGuard requiredStep="confirm-email" />,
    children: [
      {
        path: '/confirm-email',
        element: <ConfirmEmailPage />,
      },
    ],
  },
  {
    element: <RegistrationStepGuard requiredStep="setup-profile" />,
    children: [
      {
        element: <OnboardingLayout />,
        children: [
          {
            path: '/acquaintance',
            element: <AcquaintancePage />,
          },
          {
            path: '/setup-level-and-pace',
            element: <SetupLevelAndPacePage />,
          },
          {
            path: '/interests',
            element: <InterestsPage />,
          },
          {
            path: '/starter-packs',
            element: <StarterPacksPage />,
          },
          {
            path: '/card-packs/:packId',
            element: <CardPackDetailPage />,
          },
        ],
      },
    ],
  },
]);

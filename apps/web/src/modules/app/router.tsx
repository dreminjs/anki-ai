import { createBrowserRouter } from 'react-router';
import {
  ConfirmEmailPage,
  GuestOnlyGuard,
  LoginPage,
  RegisterPage,
  RegistrationStepGuard,
  SetupProfilePage,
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
        path: '/setup-profile',
        element: <SetupProfilePage />,
      },
    ],
  },
]);

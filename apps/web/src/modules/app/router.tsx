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
import { HomeLayout, HomePage, SectionPlaceholderPage } from '../home';
import { StoriesPage, StoryReaderPage } from '../stories';
import { StudyPage } from '../study';
import { AddWordPage, WordsPage } from '../words';

export const router = createBrowserRouter([
  {
    element: <HomeLayout />,
    children: [
      {
        path: '/',
        element: <HomePage />,
      },
      {
        path: '/read',
        element: <StoriesPage />,
      },
      {
        path: '/read/:storyId',
        element: <StoryReaderPage />,
      },
      {
        path: '/words',
        element: <WordsPage />,
      },
      {
        path: '/words/new',
        element: <AddWordPage />,
      },
      {
        path: '/practice',
        element: <SectionPlaceholderPage titleKey="nav.practice" />,
      },
      {
        path: '/analytics',
        element: (
          <SectionPlaceholderPage titleKey="placeholders.analyticsTitle" />
        ),
      },
    ],
  },
  {
    path: '/study',
    element: <StudyPage />,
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

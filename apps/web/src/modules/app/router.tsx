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
import { AnalyticsPage } from '../analytics';
import { CardPacksPage } from '../card-packs';
import { HomeLayout, HomePage, SectionPlaceholderPage } from '../home';
import { StoriesPage, StoryReaderPage } from '../stories';
import { StudyPage } from '../study';
import { AddWordPage, GlobalWordLookup, WordsPage } from '../words';

function AppFrame() {
  return (
    <>
      <HomeLayout />
      <GlobalWordLookup />
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppFrame />,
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
        path: '/packs',
        element: <CardPacksPage />,
      },
      {
        path: '/practice',
        element: <SectionPlaceholderPage titleKey="nav.practice" />,
      },
      {
        path: '/analytics',
        element: <AnalyticsPage />,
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

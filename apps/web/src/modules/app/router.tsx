import {
  lazy,
  Suspense,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from 'react';
import { createBrowserRouter } from 'react-router';
import { AppLoader } from '../../shared/ui/AppLoader';
import { GuestOnlyGuard } from '../auth/guards/GuestOnlyGuard';
import { RegistrationStepGuard } from '../auth/guards/RegistrationStepGuard';
import { OnboardingLayout } from '../auth/ui/OnboardingLayout';
import { HomeLayout } from '../home/ui/HomeLayout';
import { HomeSkeleton } from '../home/ui/HomeSkeleton';

function lazyNamed<TModule extends Record<string, unknown>, TKey extends keyof TModule>(
  loader: () => Promise<TModule>,
  exportName: TKey,
) {
  return lazy(async () => {
    const module = await loader();
    return {
      default: module[exportName] as ComponentType,
    };
  });
}

function withSuspense(node: ReactNode, variant: 'fullscreen' | 'inline' = 'fullscreen') {
  return (
    <Suspense fallback={<AppLoader variant={variant} showBrand={variant === 'fullscreen'} />}>
      {node}
    </Suspense>
  );
}

const GlobalWordLookup = lazyNamed(
  () => import('../words/ui/GlobalWordLookup'),
  'GlobalWordLookup',
);

const HomePage = lazyNamed(() => import('../home/pages/HomePage'), 'HomePage');
const StoriesPage = lazyNamed(
  () => import('../stories/pages/StoriesPage'),
  'StoriesPage',
);
const StoryReaderPage = lazyNamed(
  () => import('../stories/pages/StoryReaderPage'),
  'StoryReaderPage',
);
const WordsPage = lazyNamed(() => import('../words/pages/WordsPage'), 'WordsPage');
const AddWordPage = lazyNamed(
  () => import('../words/pages/AddWordPage'),
  'AddWordPage',
);
const CardPacksPage = lazyNamed(
  () => import('../card-packs/pages/CardPacksPage'),
  'CardPacksPage',
);
const PracticePage = lazyNamed(
  () => import('../practice/pages/PracticePage'),
  'PracticePage',
);
const AnalyticsPage = lazyNamed(
  () => import('../analytics/pages/AnalyticsPage'),
  'AnalyticsPage',
);
const SettingsPage = lazyNamed(
  () => import('../settings/pages/SettingsPage'),
  'SettingsPage',
);
const StudyPage = lazyNamed(() => import('../study/pages/StudyPage'), 'StudyPage');

const LoginPage = lazyNamed(() => import('../auth/pages/LoginPage'), 'LoginPage');
const RegisterPage = lazyNamed(
  () => import('../auth/pages/RegisterPage'),
  'RegisterPage',
);
const ConfirmEmailPage = lazyNamed(
  () => import('../auth/pages/ConfirmEmailPage'),
  'ConfirmEmailPage',
);
const AcquaintancePage = lazyNamed(
  () => import('../auth/pages/AcquaintancePage'),
  'AcquaintancePage',
);
const SetupLevelAndPacePage = lazyNamed(
  () => import('../auth/pages/SetupLevelAndPacePage'),
  'SetupLevelAndPacePage',
);
const InterestsPage = lazyNamed(
  () => import('../auth/pages/InterestsPage'),
  'InterestsPage',
);
const StarterPacksPage = lazyNamed(
  () => import('../auth/pages/StarterPacksPage'),
  'StarterPacksPage',
);
const CardPackDetailPage = lazyNamed(
  () => import('../auth/pages/CardPackDetailPage'),
  'CardPackDetailPage',
);

function AppFrame() {
  const [mountLookup, setMountLookup] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(() => setMountLookup(true), {
        timeout: 1500,
      });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(() => setMountLookup(true), 800);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <HomeLayout />
      {mountLookup && (
        <Suspense fallback={null}>
          <GlobalWordLookup />
        </Suspense>
      )}
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppFrame />,
    children: [
      {
        path: '/',
        element: (
          <Suspense fallback={<HomeSkeleton />}>
            <HomePage />
          </Suspense>
        ),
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
        element: <PracticePage />,
      },
      {
        path: '/analytics',
        element: <AnalyticsPage />,
      },
      {
        path: '/settings',
        element: <SettingsPage />,
      },
    ],
  },
  {
    path: '/study',
    element: withSuspense(<StudyPage />),
  },
  {
    element: <GuestOnlyGuard />,
    children: [
      {
        path: '/login',
        element: withSuspense(<LoginPage />),
      },
      {
        path: '/register',
        element: withSuspense(<RegisterPage />),
      },
    ],
  },
  {
    element: <RegistrationStepGuard requiredStep="confirm-email" />,
    children: [
      {
        path: '/confirm-email',
        element: withSuspense(<ConfirmEmailPage />),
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
            element: withSuspense(<AcquaintancePage />, 'inline'),
          },
          {
            path: '/setup-level-and-pace',
            element: withSuspense(<SetupLevelAndPacePage />, 'inline'),
          },
          {
            path: '/interests',
            element: withSuspense(<InterestsPage />, 'inline'),
          },
          {
            path: '/starter-packs',
            element: withSuspense(<StarterPacksPage />, 'inline'),
          },
          {
            path: '/card-packs/:packId',
            element: withSuspense(<CardPackDetailPage />, 'inline'),
          },
        ],
      },
    ],
  },
]);

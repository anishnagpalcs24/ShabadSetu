import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useParams } from 'react-router-dom';
import MainLayout from './Layouts/MainLayout';
import HomePage from './Features/Home/Pages/HomePage';
import LoadingState from './Shared/Components/LoadingState';
import { RouteError } from './Shared/Components/ErrorBoundary';
import { getBaniRouteForAudio } from './Features/AudioPaath/utils/findBaniAudio';
import { HINDI_BANI_ENTRIES, getHindiBaniPath } from './Shared/Data/hindiBaniSeo';

// Lazy-loaded feature page components for high-performance chunking
const ReaderPage = lazy(() => import('./Features/Gurbani/Pages/ReaderPage'));
const SearchPage = lazy(() => import('./Features/Search/Pages/SearchPage'));
const NitnemPage = lazy(() => import('./Features/Nitnem/Pages/NitnemPage'));
const BaniReaderPage = lazy(() => import('./Features/Nitnem/Pages/BaniReaderPage'));
const SundarGutkaPage = lazy(() => import('./Features/SundarGutka/Pages/SundarGutkaPage'));
const AudioLibraryPage = lazy(() => import('./Features/AudioPaath/Pages/AudioLibraryPage'));
const LiveStreamPage = lazy(() => import('./Features/Live/Pages/LiveStreamPage'));
const LibraryPage = lazy(() => import('./Features/Library/Pages/LibraryPage'));
const ProgressPage = lazy(() => import('./Features/Progress/Pages/ProgressPage'));
const SimranCounterPage = lazy(() => import('./Features/Simran/Pages/SimranCounterPage'));
const SettingsPage = lazy(() => import('./Features/Settings/Pages/SettingsPage'));
const AboutPage = lazy(() => import('./Features/Legal/Pages/AboutPage'));
const HukamnamaPage = lazy(() => import('./Features/Hukamnama/Pages/HukamnamaPage'));
const FaqPage = lazy(() => import('./Features/Legal/Pages/FaqPage'));
const PrivacyPolicyPage = lazy(() => import('./Features/Legal/Pages/PrivacyPolicyPage'));
const TermsPage = lazy(() => import('./Features/Legal/Pages/TermsPage'));
const RefundPolicyPage = lazy(() => import('./Features/Legal/Pages/RefundPolicyPage'));
const ContactPage = lazy(() => import('./Features/Legal/Pages/ContactPage'));
const NotFoundPage = lazy(() => import('./Features/Legal/Pages/NotFoundPage'));

const RouteFallback = () => (
  <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <LoadingState compact={true} message="Opening sanctuary..." />
  </div>
);

const AudioSlugRedirect = () => {
  const { baniSlug } = useParams();
  return <Navigate to={getBaniRouteForAudio(baniSlug)} replace />;
};

const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<RouteFallback />}>{children}</Suspense>
);

export const routes = [
  {
    path: '/',
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'reader',
        element: (
          <SuspenseWrapper>
            <ReaderPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'search',
        element: (
          <SuspenseWrapper>
            <SearchPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'nitnem',
        element: (
          <SuspenseWrapper>
            <NitnemPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'nitnem/bani/:id',
        element: (
          <SuspenseWrapper>
            <BaniReaderPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'sundargutka/bani/:id',
        element: (
          <SuspenseWrapper>
            <BaniReaderPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'nitnem/sundergutka/:id',
        element: (
          <SuspenseWrapper>
            <BaniReaderPage />
          </SuspenseWrapper>
        ),
      },
      ...HINDI_BANI_ENTRIES.map((entry) => ({
        path: getHindiBaniPath(entry).replace(/^\/+/, ''),
        element: (
          <SuspenseWrapper>
            <BaniReaderPage baniIdOverride={entry.id} scriptMode="hindi" />
          </SuspenseWrapper>
        ),
      })),
      {
        path: 'sundargutka',
        element: (
          <SuspenseWrapper>
            <SundarGutkaPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'audio',
        element: (
          <SuspenseWrapper>
            <AudioLibraryPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'audio/:baniSlug',
        element: <AudioSlugRedirect />,
      },
      {
        path: 'live',
        element: (
          <SuspenseWrapper>
            <LiveStreamPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'library',
        element: (
          <SuspenseWrapper>
            <LibraryPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'progress',
        element: (
          <SuspenseWrapper>
            <ProgressPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'simran',
        element: (
          <SuspenseWrapper>
            <SimranCounterPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'settings',
        element: (
          <SuspenseWrapper>
            <SettingsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'hukamnama',
        element: (
          <SuspenseWrapper>
            <HukamnamaPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'faq',
        element: (
          <SuspenseWrapper>
            <FaqPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'about',
        element: (
          <SuspenseWrapper>
            <AboutPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'privacy',
        element: (
          <SuspenseWrapper>
            <PrivacyPolicyPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'terms',
        element: (
          <SuspenseWrapper>
            <TermsPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'refund-policy',
        element: (
          <SuspenseWrapper>
            <RefundPolicyPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: 'contact',
        element: (
          <SuspenseWrapper>
            <ContactPage />
          </SuspenseWrapper>
        ),
      },
      {
        path: '*',
        element: (
          <SuspenseWrapper>
            <NotFoundPage />
          </SuspenseWrapper>
        ),
      },
    ],
  },
];

export const router = createBrowserRouter(routes);

export default router;

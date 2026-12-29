import { useEffect, lazy, Suspense } from 'react';
import { Outlet, useLocation, ScrollRestoration } from 'react-router-dom';
import Navbar from '../Shared/Components/Navbar';
import Footer from '../Shared/Components/Footer';
import { useAudioPlayer } from '../Features/AudioPaath/hooks/useAudioPlayer';
import { applyRouteSeo } from '../Shared/Utils/seo';
import { trackPageView } from '../Shared/Utils/analytics';

const MiniPlayer = lazy(() => import('../Features/AudioPaath/Component/MiniPlayer'));

export const MainLayout = () => {
  const location = useLocation();
  const { currentTrack, isMiniPlayerVisible } = useAudioPlayer();

  useEffect(() => {
    applyRouteSeo(location.pathname);
    trackPageView(location.pathname);
  }, [location.pathname]);

  // Scroll to top on every fresh section navigation (excluding in-page hash anchors)
  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  const hasActiveMiniPlayer = Boolean(
    currentTrack && isMiniPlayerVisible && location.pathname !== `/audio/${currentTrack?.slug}`
  );

  return (
    <div className={`app-layout ${hasActiveMiniPlayer ? 'has-active-miniplayer' : ''}`}>
      {typeof window !== 'undefined' ? <ScrollRestoration /> : null}
      <Navbar />
      <main className="main-content">
        <Outlet />
      </main>
      <Footer />
      {currentTrack ? (
        <Suspense fallback={null}>
          <MiniPlayer />
        </Suspense>
      ) : null}
    </div>
  );
};

export default MainLayout;

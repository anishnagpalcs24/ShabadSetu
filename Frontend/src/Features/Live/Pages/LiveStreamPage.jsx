import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import liveStreamApi from '../services/liveStream.api';
import LiveVideoPlayer from '../Component/LiveVideoPlayer';
import LoadingState from '../../../Shared/Components/LoadingState';
import ErrorState from '../../../Shared/Components/ErrorState';
import { IconRadio, IconBook, IconHeadphones, IconSun } from '../../../Shared/Components/Icons';
import '../Styles/live.scss';

function formatStreamTime(iso) {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  try {
    return dt.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return dt.toISOString();
  }
}

export const LiveStreamPage = () => {
  const [activeStream, setActiveStream] = useState(null);
  const [upcomingStreams, setUpcomingStreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStreams = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const data = await liveStreamApi.getActive();
      setActiveStream(data.activeStream || null);
      setUpcomingStreams(data.upcomingStreams || []);
      setError('');
    } catch (err) {
      if (!silent) {
        setError(err?.response?.data?.message || err?.message || 'Unable to load Live Kirtan right now.');
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    loadStreams();
  }, [loadStreams]);

  // Adaptive polling: refresh faster while active/reconnecting, gentler while offline
  useEffect(() => {
    const intervalMs = activeStream ? 20000 : 45000;
    const timer = window.setInterval(() => {
      loadStreams({ silent: true });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [activeStream, loadStreams]);

  const handlePlaybackError = useCallback(() => {
    loadStreams({ silent: true });
  }, [loadStreams]);

  const isLive = activeStream?.status === 'live';
  const isReconnecting = activeStream?.status === 'reconnecting';

  return (
    <div className="live-page-root">
      <div className="container live-page-container">
        <header className="live-page-header">
          <div className={`live-status-pill ${isLive ? 'is-live' : isReconnecting ? 'is-reconnecting' : 'is-offline'}`}>
            {isLive ? <span className="live-pulse-dot" aria-hidden="true" /> : <IconRadio size={14} />}
            <span>
              {isLive
                ? 'Live Now'
                : isReconnecting
                ? 'Reconnecting'
                : 'Live Kirtan'}
            </span>
          </div>
          <h1 className="live-page-title">ShabadSetu Live Kirtan</h1>
          <p className="live-page-subtitle">
            Watch live Gurbani Kirtan, Gurmat Samagams, and scheduled sacred broadcasts directly on ShabadSetu.
          </p>
        </header>

        {loading ? (
          <LoadingState message="Checking for live broadcasts..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadStreams()} />
        ) : activeStream ? (
          <article className="live-main-card">
            <LiveVideoPlayer
              stream={activeStream}
              onPlaybackError={handlePlaybackError}
            />
            <div className="live-meta-body">
              <div className="live-meta-top">
                <span className={`live-status-pill ${isLive ? 'is-live' : 'is-reconnecting'}`}>
                  {isLive ? <span className="live-pulse-dot" aria-hidden="true" /> : null}
                  <span>{isLive ? 'LIVE' : 'RECONNECTING'}</span>
                </span>
                {(activeStream.started_at || activeStream.scheduled_start_at) && (
                  <span className="live-meta-time">
                    Started {formatStreamTime(activeStream.started_at || activeStream.scheduled_start_at)}
                  </span>
                )}
              </div>
              <h2 className="live-stream-title">{activeStream.title}</h2>
              {activeStream.description ? (
                <p className="live-stream-desc">{activeStream.description}</p>
              ) : null}
            </div>
          </article>
        ) : (
          <section className="live-offline-card" aria-label="No active broadcast">
            <div className="live-offline-icon" aria-hidden="true">
              <IconRadio size={28} />
            </div>
            <h2 className="live-stream-title">No Live Broadcast Right Now</h2>
            <p className="live-stream-desc" style={{ maxWidth: '520px', margin: '0 auto' }}>
              This page updates automatically as soon as a Live Kirtan broadcast begins. In the meantime, read today&apos;s Hukamnama, recite Daily Nitnem, or listen to Audio Paath.
            </p>
            <div className="live-offline-actions">
              <Link to="/hukamnama" className="btn btn-primary btn-sm">
                <IconSun size={15} /> Daily Hukamnama
              </Link>
              <Link to="/nitnem" className="btn btn-secondary btn-sm">
                <IconBook size={15} /> Daily Nitnem
              </Link>
              <Link to="/audio" className="btn btn-secondary btn-sm">
                <IconHeadphones size={15} /> Audio Paath
              </Link>
            </div>
          </section>
        )}

        {upcomingStreams.length > 0 && (
          <section className="live-upcoming-section" aria-label="Upcoming scheduled streams">
            <h2 className="live-upcoming-heading">Upcoming Scheduled Broadcasts</h2>
            <div className="live-upcoming-grid">
              {upcomingStreams.map((item) => (
                <article key={item.id} className="live-upcoming-card">
                  {item.thumbnail_url ? (
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      className="live-upcoming-thumb"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : null}
                  <div className="live-upcoming-body">
                    <span className="live-status-pill is-scheduled" style={{ alignSelf: 'flex-start' }}>
                      Scheduled
                    </span>
                    <h3 className="live-upcoming-title">{item.title}</h3>
                    {item.scheduled_start_at ? (
                      <div className="live-upcoming-time">
                        {formatStreamTime(item.scheduled_start_at)}
                      </div>
                    ) : null}
                    {item.description ? (
                      <p className="live-upcoming-desc">{item.description}</p>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default LiveStreamPage;

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  IconAlertCircle,
  IconMaximize,
  IconPause,
  IconPlay,
  IconRadio,
  IconRefresh,
  IconVolume,
  IconVolumeMute,
} from '../../../Shared/Components/Icons';

function buildYouTubeEmbedUrl(videoId) {
  return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1&playsinline=1`;
}

function deriveWhepUrl(hlsUrl, stream) {
  if (stream?.whep_url) return stream.whep_url;
  if (!hlsUrl) return '';
  try {
    const parsed = new URL(hlsUrl);
    if (!/\/index\.m3u8$/i.test(parsed.pathname)) return '';
    // MediaMTX local dev default: HLS on :8888, WHEP on :8889
    if (parsed.port === '8888') {
      parsed.port = '8889';
      parsed.pathname = parsed.pathname.replace(/\/index\.m3u8$/i, '/whep');
      parsed.search = '';
      return parsed.toString();
    }
    // Reverse-proxied VPS path pattern: /hls/.../index.m3u8 -> /whip/.../whep
    if (parsed.pathname.startsWith('/hls/')) {
      parsed.pathname = parsed.pathname
        .replace(/^\/hls\//, '/whip/')
        .replace(/\/index\.m3u8$/i, '/whep');
      parsed.search = '';
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function waitForIceGather(pc, timeoutMs = 1500) {
  if (pc.iceGatheringState === 'complete') return Promise.resolve();
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      pc.removeEventListener('icegatheringstatechange', onChange);
      resolve();
    }, timeoutMs);
    const onChange = () => {
      if (pc.iceGatheringState === 'complete') {
        window.clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', onChange);
        resolve();
      }
    };
    pc.addEventListener('icegatheringstatechange', onChange);
  });
}

export const LiveVideoPlayer = ({ stream, onPlaybackError }) => {
  const shellRef = useRef(null);
  const videoRef = useRef(null);
  const hlsRef = useRef(null);
  const pcRef = useRef(null);
  const whepResourceRef = useRef(null);
  const hideTimerRef = useRef(null);
  const pendingSeekOffsetRef = useRef(null);
  const onPlaybackErrorRef = useRef(onPlaybackError);

  useEffect(() => {
    onPlaybackErrorRef.current = onPlaybackError;
  }, [onPlaybackError]);

  const protocol = stream?.playback_protocol || (stream?.youtube_video_id ? 'youtube' : 'hls');
  const hlsUrl = protocol === 'hls' ? stream?.playback_url || stream?.stream_url || '' : '';
  const whepUrl = useMemo(() => deriveWhepUrl(hlsUrl, stream), [hlsUrl, stream]);
  const youtubeVideoId = stream?.youtube_video_id || null;
  const isNative = protocol === 'hls' && Boolean(hlsUrl);
  const isYouTube = !isNative && Boolean(youtubeVideoId);

  // Silently use lowest-latency engine first with automatic smooth fallback
  const [engine, setEngine] = useState(() => (whepUrl ? 'whep' : 'hls'));

  const [isPlaying, setIsPlaying] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [playerError, setPlayerError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const [dvrInfo, setDvrInfo] = useState({ start: 0, end: 0, current: 0, behindSec: 0 });

  const isBehindLive = (engine === 'hls' && dvrInfo.behindSec > 3) || !isPlaying;

  const scheduleHideControls = useCallback(() => {
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    setControlsVisible(true);
    if (isPlaying && !playerError) {
      hideTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 3200);
    }
  }, [isPlaying, playerError]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // Helper to tear down active playback engine cleanly
  const cleanupEngines = useCallback(() => {
    if (hlsRef.current) {
      try {
        hlsRef.current.destroy();
      } catch {
        // Ignore destroy errors
      }
      hlsRef.current = null;
    }
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {
        // Ignore close errors
      }
      pcRef.current = null;
    }
    if (whepResourceRef.current) {
      const target = whepResourceRef.current;
      whepResourceRef.current = null;
      fetch(target, { method: 'DELETE' }).catch(() => {});
    }
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.srcObject = null;
      videoEl.removeAttribute('src');
    }
  }, []);

  // Primary playback effect (WebRTC WHEP ultra-low-latency OR Low-Latency HLS)
  useEffect(() => {
    if (!isNative || !videoRef.current) return undefined;

    const videoEl = videoRef.current;
    let cancelled = false;
    cleanupEngines();
    setPlayerError('');
    setBuffering(true);

    const failTimeout = window.setTimeout(() => {
      if (!cancelled && videoEl.readyState < 2) {
        if (engine === 'whep') {
          setEngine('hls');
        } else {
          setBuffering(false);
          setPlayerError('Waiting for the broadcast to resume. Please try again in a moment.');
        }
      }
    }, 8000);

    const onWaiting = () => setBuffering(true);
    const onPlaying = () => {
      setBuffering(false);
      setPlayerError('');
      setIsPlaying(true);
      window.clearTimeout(failTimeout);
    };
    const onPause = () => setIsPlaying(false);
    const onCanPlay = () => {
      setBuffering(false);
      setPlayerError('');
      window.clearTimeout(failTimeout);
    };
    const onLoadedData = () => {
      setBuffering(false);
      setPlayerError('');
      window.clearTimeout(failTimeout);
    };
    const onVolumeChange = () => {
      setIsMuted(videoEl.muted);
      setVolume(videoEl.volume);
    };
    const onTimeUpdate = () => {
      if (engine !== 'hls') {
        setDvrInfo({ start: 0, end: 0, current: 0, behindSec: 0 });
        return;
      }
      const seekable = videoEl.seekable;
      if (seekable && seekable.length > 0) {
        const start = seekable.start(0);
        const end = seekable.end(seekable.length - 1);
        const current = videoEl.currentTime;
        const behind = Math.max(0, end - current);
        setDvrInfo({ start, end, current, behindSec: behind });
      }
    };

    videoEl.addEventListener('waiting', onWaiting);
    videoEl.addEventListener('playing', onPlaying);
    videoEl.addEventListener('pause', onPause);
    videoEl.addEventListener('canplay', onCanPlay);
    videoEl.addEventListener('loadeddata', onLoadedData);
    videoEl.addEventListener('volumechange', onVolumeChange);
    videoEl.addEventListener('timeupdate', onTimeUpdate);

    const startWhep = async () => {
      try {
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
        });
        pcRef.current = pc;

        pc.addTransceiver('video', { direction: 'recvonly' });
        pc.addTransceiver('audio', { direction: 'recvonly' });

        const inboundStream = new MediaStream();
        pc.ontrack = (ev) => {
          if (ev.track) {
            inboundStream.addTrack(ev.track);
            if (videoEl.srcObject !== inboundStream) {
              videoEl.srcObject = inboundStream;
            }
            videoEl.play().catch(() => {
              // Autoplay blocked with sound — try muted so user sees live video instantly
              videoEl.muted = true;
              setIsMuted(true);
              videoEl.play().catch(() => {});
            });
          }
        };

        pc.onconnectionstatechange = () => {
          if (cancelled) return;
          if (pc.connectionState === 'connected') {
            setBuffering(false);
          } else if (pc.connectionState === 'failed' || pc.connectionState === 'disconnected') {
            // Silently fall back to backup playback if connection drops
            setEngine('hls');
          }
        };

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await waitForIceGather(pc);

        const res = await fetch(whepUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/sdp' },
          body: pc.localDescription?.sdp || '',
        });

        if (!res.ok) {
          throw new Error(`WHEP unavailable (${res.status})`);
        }

        const loc = res.headers.get('Location');
        if (loc) {
          try {
            whepResourceRef.current = new URL(loc, whepUrl).toString();
          } catch {
            whepResourceRef.current = null;
          }
        }

        const answerSdp = await res.text();
        if (cancelled) return;
        await pc.setRemoteDescription({ type: 'answer', sdp: answerSdp });
      } catch {
        if (!cancelled) {
          // Automatic graceful fallback to Low-Latency HLS
          setEngine('hls');
        }
      }
    };

    const startHls = async () => {
      try {
        const mod = await import('hls.js');
        const Hls = mod.default;
        if (cancelled) return;

        if (Hls && Hls.isSupported()) {
          const hls = new Hls({
            lowLatencyMode: true,
            liveSyncDurationCount: 1,
            liveMaxLatencyDurationCount: 3,
            maxLiveSyncPlaybackRate: 1.5,
            backBufferLength: 35,
            maxBufferLength: 10,
            enableWorker: true,
          });
          hlsRef.current = hls;

          hls.loadSource(hlsUrl);
          hls.attachMedia(videoEl);

          hls.on(Hls.Events.MANIFEST_PARSED, () => {
            if (cancelled) return;
            setBuffering(false);

            if (pendingSeekOffsetRef.current !== null && videoEl.seekable?.length > 0) {
              const end = videoEl.seekable.end(videoEl.seekable.length - 1);
              videoEl.currentTime = Math.max(0, end - pendingSeekOffsetRef.current);
              pendingSeekOffsetRef.current = null;
            }

            videoEl.play().catch(() => {
              videoEl.muted = true;
              setIsMuted(true);
              videoEl.play().catch(() => {});
            });
          });

          hls.on(Hls.Events.ERROR, (_e, data) => {
            if (!data?.fatal || cancelled) return;
            if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
              setBuffering(true);
              hls.startLoad();
            } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
              hls.recoverMediaError();
            } else {
              hls.destroy();
              hlsRef.current = null;
              setBuffering(false);
              setPlayerError('Live stream connection was interrupted.');
              onPlaybackErrorRef.current?.('hls_fatal');
            }
          });
          return;
        }

        // Native HLS fallback (Safari / iOS)
        if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = hlsUrl;
          videoEl.addEventListener(
            'loadedmetadata',
            () => {
              if (!cancelled) {
                setBuffering(false);
                videoEl.play().catch(() => {});
              }
            },
            { once: true }
          );
          return;
        }

        setBuffering(false);
        setPlayerError('Your browser does not support live video playback.');
      } catch {
        if (!cancelled) {
          setBuffering(false);
          setPlayerError('Could not initialize the live video player.');
        }
      }
    };

    if (engine === 'whep' && whepUrl) {
      startWhep();
    } else {
      startHls();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(failTimeout);
      videoEl.removeEventListener('waiting', onWaiting);
      videoEl.removeEventListener('playing', onPlaying);
      videoEl.removeEventListener('pause', onPause);
      videoEl.removeEventListener('canplay', onCanPlay);
      videoEl.removeEventListener('loadeddata', onLoadedData);
      videoEl.removeEventListener('volumechange', onVolumeChange);
      videoEl.removeEventListener('timeupdate', onTimeUpdate);
      cleanupEngines();
    };
  }, [isNative, engine, hlsUrl, whepUrl, retryCount, cleanupEngines]);

  const handleTogglePlay = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (videoEl.paused) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
    scheduleHideControls();
  };

  const handleToggleMute = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.muted = !videoEl.muted;
    if (!videoEl.muted && videoEl.volume === 0) {
      videoEl.volume = 0.8;
    }
    setIsMuted(videoEl.muted);
    scheduleHideControls();
  };

  const handleVolumeChange = (e) => {
    const nextVol = parseFloat(e.target.value);
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.volume = nextVol;
    videoEl.muted = nextVol === 0;
    setVolume(nextVol);
    setIsMuted(nextVol === 0);
  };

  const handleGoLive = () => {
    const videoEl = videoRef.current;
    if (!videoEl) return;
    if (engine === 'hls') {
      if (hlsRef.current?.liveSyncPosition) {
        videoEl.currentTime = hlsRef.current.liveSyncPosition;
      } else if (videoEl.seekable && videoEl.seekable.length > 0) {
        videoEl.currentTime = videoEl.seekable.end(videoEl.seekable.length - 1);
      }
      if (whepUrl) {
        setEngine('whep');
        setRetryCount((n) => n + 1);
      }
    }
    videoEl.play().catch(() => {});
    setDvrInfo((prev) => ({ ...prev, behindSec: 0 }));
    scheduleHideControls();
  };

  const handleScrub = (e) => {
    const val = parseFloat(e.target.value);
    if (engine === 'whep') {
      const offsetBehind = Math.max(2, 30 - val);
      pendingSeekOffsetRef.current = offsetBehind;
      setEngine('hls');
      return;
    }
    const videoEl = videoRef.current;
    if (!videoEl || !dvrInfo.end) return;
    videoEl.currentTime = val;
    scheduleHideControls();
  };

  const handleToggleFullscreen = async () => {
    const el = shellRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen?.();
    } else {
      await el.requestFullscreen?.();
    }
  };

  if (isYouTube) {
    return (
      <div className="live-player-frame">
        <iframe
          title={stream?.title || 'ShabadSetu Live Kirtan'}
          src={buildYouTubeEmbedUrl(youtubeVideoId)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="live-player-iframe"
        />
      </div>
    );
  }

  if (!isNative) {
    return (
      <div className="live-player-frame">
        <div className="live-player-overlay">
          <IconRadio size={32} />
          <p>Live broadcast video source is being prepared.</p>
        </div>
      </div>
    );
  }

  const dvrDuration = Math.max(0, dvrInfo.end - dvrInfo.start);
  const progressPct =
    engine === 'whep'
      ? 100
      : dvrDuration > 0
      ? Math.min(100, Math.max(0, ((dvrInfo.current - dvrInfo.start) / dvrDuration) * 100))
      : 100;

  return (
    <div
      ref={shellRef}
      className={`live-player-frame ${controlsVisible || !isPlaying ? 'controls-open' : ''}`}
      onMouseMove={scheduleHideControls}
      onMouseLeave={() => isPlaying && setControlsVisible(false)}
      onClick={(e) => {
        if (e.target.closest('button, input')) return;
        handleTogglePlay();
      }}
    >
      <video
        ref={videoRef}
        playsInline
        poster={stream?.thumbnail_url || undefined}
        className="live-player-video"
      />

      {/* Buffering / Error Overlays */}
      {buffering && !playerError ? (
        <div className="live-player-overlay" role="status" aria-live="polite">
          <div className="live-player-spinner" aria-hidden="true" />
          <span>Connecting to Live Kirtan...</span>
        </div>
      ) : null}

      {playerError ? (
        <div className="live-player-overlay is-error" role="alert">
          <IconAlertCircle size={26} />
          <p>{playerError}</p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setPlayerError('');
              setRetryCount((n) => n + 1);
            }}
          >
            <IconRefresh size={14} /> Try Again
          </button>
        </div>
      ) : null}

      {/* Minimal YouTube Live-Style Bottom Control Bar */}
      <div className="live-hud-bottom" onClick={(e) => e.stopPropagation()}>
        <div className="live-scrub-wrap">
          <input
            type="range"
            min={engine === 'whep' ? 0 : dvrInfo.start}
            max={engine === 'whep' ? 30 : Math.max(dvrInfo.start + 1, dvrInfo.end)}
            step="0.2"
            value={engine === 'whep' ? 30 : dvrInfo.current}
            onChange={handleScrub}
            aria-label="Timeline"
            className="live-scrub-input"
            style={{
              background: `linear-gradient(to right, ${isBehindLive ? 'rgba(255,255,255,0.8)' : '#ff0000'} 0%, ${isBehindLive ? 'rgba(255,255,255,0.8)' : '#ff0000'} ${progressPct}%, rgba(255,255,255,0.28) ${progressPct}%, rgba(255,255,255,0.28) 100%)`,
            }}
          />
        </div>

        <div className="live-controls-row">
          <div className="live-controls-left">
            <button
              type="button"
              className="live-ctrl-btn"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <IconPause size={18} /> : <IconPlay size={18} />}
            </button>

            <div className="live-volume-group">
              <button
                type="button"
                className="live-ctrl-btn"
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                title={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted || volume === 0 ? <IconVolumeMute size={18} /> : <IconVolume size={18} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                aria-label="Volume"
                className="live-vol-slider"
              />
            </div>

            {/* Clean YouTube-style Live dot indicator (red when live, grey when behind) */}
            <button
              type="button"
              onClick={handleGoLive}
              className={`live-inline-indicator ${isBehindLive ? 'is-behind' : 'is-at-live'}`}
              aria-label={isBehindLive ? 'Return to live' : 'Live'}
              title={isBehindLive ? 'Return to live' : 'Live'}
            >
              <span className="live-inline-dot" aria-hidden="true" />
              <span>Live</span>
            </button>
          </div>

          <div className="live-controls-right">
            <button
              type="button"
              className="live-ctrl-btn"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            >
              <IconMaximize size={17} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveVideoPlayer;

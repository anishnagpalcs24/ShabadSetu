import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import AUDIO_CATALOG_FALLBACK from '../config/audioCatalogFallback';
import { trackEvent } from '../../../Shared/Utils/analytics';

const AudioPlayerContext = createContext(null);

export const AudioPlayerProvider = ({ children }) => {
  // Global persistent HTMLAudioElement
  const audioRef = useRef(null);

  const [playlist, setPlaylist] = useState(() =>
    AUDIO_CATALOG_FALLBACK.filter((b) => b.is_available)
  );
  const [currentTrack, setCurrentTrack] = useState(null);
  const currentTrackRef = useRef(null);
  useEffect(() => {
    currentTrackRef.current = currentTrack;
  }, [currentTrack]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [isRepeating, setIsRepeating] = useState(false);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isMiniPlayerVisible, setIsMiniPlayerVisible] = useState(false);

  const playlistRef = useRef(playlist);
  const isRepeatingRef = useRef(isRepeating);
  const isShuffledRef = useRef(isShuffled);
  const playbackRateRef = useRef(playbackRate);
  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);
  const playHistoryRef = useRef([]);

  useEffect(() => {
    playlistRef.current = playlist;
  }, [playlist]);

  useEffect(() => {
    isRepeatingRef.current = isRepeating;
    if (audioRef.current) {
      audioRef.current.loop = isRepeating;
    }
  }, [isRepeating]);

  useEffect(() => {
    isShuffledRef.current = isShuffled;
  }, [isShuffled]);

  useEffect(() => {
    playbackRateRef.current = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const loadAndPlayTrack = useCallback(async (track, { recordHistory = true } = {}) => {
    if (!track || !track.audio_url) {
      setError('This Bani recording has not been uploaded yet.');
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;

    const prevTrack = currentTrackRef.current;
    if (recordHistory && prevTrack?.slug && prevTrack.slug !== track.slug) {
      playHistoryRef.current = [...playHistoryRef.current.slice(-29), prevTrack.slug];
    }

    try {
      setError(null);
      setIsLoading(true);
      setCurrentTrack(track);
      setIsMiniPlayerVisible(true);
      setCurrentTime(0);
      setDuration(track.duration_seconds || 0);

      audio.src = track.audio_url;
      audio.loop = isRepeatingRef.current;
      audio.playbackRate = playbackRateRef.current;
      audio.volume = isMutedRef.current ? 0 : volumeRef.current;
      audio.load();

      await audio.play();
    } catch (err) {
      setIsLoading(false);
      if (err?.name !== 'AbortError') {
        setError('Playback was prevented by browser autoplay policy. Please press play.');
      }
    }
  }, []);

  const pickNextTrack = useCallback(() => {
    const list = playlistRef.current;
    if (!list || list.length === 0) return null;
    if (list.length === 1) return list[0];

    const currentSlug = currentTrackRef.current?.slug;
    const currentIndex = list.findIndex((t) => t.slug === currentSlug);

    if (isShuffledRef.current) {
      let nextIdx = Math.floor(Math.random() * list.length);
      if (nextIdx === currentIndex) {
        nextIdx = (nextIdx + 1) % list.length;
      }
      return list[nextIdx];
    }

    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % list.length : 0;
    return list[nextIndex];
  }, []);

  // Initialize Audio element once
  useEffect(() => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audioRef.current = audio;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const onDurationChange = () => {
      if (audio.duration && !isNaN(audio.duration) && isFinite(audio.duration)) {
        setDuration(audio.duration);
      }
    };

    const onWaiting = () => {
      setIsLoading(true);
    };

    const onCanPlay = () => {
      setIsLoading(false);
      setError(null);
    };

    const onPlay = () => {
      setIsPlaying(true);
      setIsLoading(false);
      setIsMiniPlayerVisible(true);
      const t = currentTrackRef.current;
      if (t) {
        trackEvent('audio_play', {
          bani_slug: t.slug || '',
          bani_name: t.english_name || t.title || '',
        });
      }
    };

    const onPause = () => {
      setIsPlaying(false);
      setIsLoading(false);
      if (!audio.ended) {
        const t = currentTrackRef.current;
        if (t) {
          trackEvent('audio_pause', {
            bani_slug: t.slug || '',
            bani_name: t.english_name || t.title || '',
          });
        }
      }
    };

    const onEnded = () => {
      const t = currentTrackRef.current;
      if (t) {
        trackEvent('audio_completed', {
          bani_slug: t.slug || '',
          bani_name: t.english_name || t.title || '',
        });
      }
      if (isRepeatingRef.current) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      const nextTrack = pickNextTrack();
      if (nextTrack && nextTrack.slug !== t?.slug) {
        loadAndPlayTrack(nextTrack);
      } else {
        setIsPlaying(false);
        setCurrentTime(0);
      }
    };

    const onError = () => {
      setIsLoading(false);
      setIsPlaying(false);
      const err = audio.error;
      let msg = 'Unable to stream Gurbani audio. Please check your internet connection.';
      if (err?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
        msg = 'The audio format or recording URL is currently unavailable.';
      } else if (err?.code === MediaError.MEDIA_ERR_NETWORK) {
        msg = 'Network connection lost while streaming audio.';
      }
      setError(msg);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDurationChange);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDurationChange);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [loadAndPlayTrack, pickNextTrack]);

  /**
   * Play a specific Bani track
   * Does NOT reload or restart if same track is already playing
   */
  const playTrack = useCallback(
    async (track) => {
      if (!track || !track.audio_url) {
        setError('This Bani recording has not been uploaded yet.');
        return;
      }

      const audio = audioRef.current;
      if (!audio) return;

      setError(null);

      // If already playing this track, simply resume
      if (currentTrackRef.current?.slug === track.slug) {
        if (audio.paused) {
          try {
            await audio.play();
          } catch {
            setError('Playback interrupted. Tap play to resume.');
          }
        }
        setIsMiniPlayerVisible(true);
        return;
      }

      await loadAndPlayTrack(track);
    },
    [loadAndPlayTrack]
  );

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const resume = useCallback(async () => {
    if (!audioRef.current) return;
    try {
      setError(null);
      await audioRef.current.play();
    } catch {
      setError('Tap play to start audio playback.');
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) return;
    if (isPlaying) {
      pause();
    } else {
      resume();
    }
  }, [currentTrack, isPlaying, pause, resume]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(false);
    setCurrentTime(0);
    setIsMiniPlayerVisible(false);
  }, []);

  const closeMiniPlayer = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlaying(false);
    setIsMiniPlayerVisible(false);
  }, []);

  const seek = useCallback((timeInSeconds) => {
    const audio = audioRef.current;
    if (audio && !isNaN(timeInSeconds)) {
      const clamped = Math.max(0, Math.min(timeInSeconds, audio.duration || 99999));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
    }
  }, []);

  const setVolume = useCallback((val) => {
    const audio = audioRef.current;
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    if (audio) {
      audio.volume = clamped;
      if (clamped === 0) {
        setIsMuted(true);
      } else if (isMuted) {
        setIsMuted(false);
      }
    }
  }, [isMuted]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted) {
      audio.volume = volume > 0 ? volume : 1;
      setIsMuted(false);
    } else {
      audio.volume = 0;
      setIsMuted(true);
    }
  }, [isMuted, volume]);

  const setPlaybackRate = useCallback((rate) => {
    const audio = audioRef.current;
    setPlaybackRateState(rate);
    if (audio) {
      audio.playbackRate = rate;
    }
  }, []);

  const toggleRepeat = useCallback(() => {
    setIsRepeating((prev) => !prev);
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffled((prev) => !prev);
  }, []);

  const playNext = useCallback(() => {
    if (!playlistRef.current || playlistRef.current.length <= 1 || !currentTrackRef.current) return;
    const nextTrack = pickNextTrack();
    if (nextTrack) {
      loadAndPlayTrack(nextTrack);
    }
  }, [loadAndPlayTrack, pickNextTrack]);

  const playPrevious = useCallback(() => {
    const list = playlistRef.current;
    if (!list || list.length <= 1 || !currentTrackRef.current) return;

    if (isShuffledRef.current && playHistoryRef.current.length > 0) {
      const prevSlug = playHistoryRef.current[playHistoryRef.current.length - 1];
      playHistoryRef.current = playHistoryRef.current.slice(0, -1);
      const historyTrack = list.find((t) => t.slug === prevSlug);
      if (historyTrack) {
        loadAndPlayTrack(historyTrack, { recordHistory: false });
        return;
      }
    }

    const currentIndex = list.findIndex((t) => t.slug === currentTrackRef.current?.slug);
    const prevIndex = (currentIndex - 1 + list.length) % list.length;
    loadAndPlayTrack(list[prevIndex]);
  }, [loadAndPlayTrack]);

  const value = {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    playbackRate,
    isRepeating,
    isShuffled,
    isLoading,
    error,
    isMiniPlayerVisible,
    playlist,
    playTrack,
    pause,
    resume,
    togglePlayPause,
    stop,
    seek,
    setVolume,
    toggleMute,
    setPlaybackRate,
    toggleRepeat,
    toggleShuffle,
    playNext,
    playPrevious,
    closeMiniPlayer,
    setIsMiniPlayerVisible,
  };

  return <AudioPlayerContext.Provider value={value}>{children}</AudioPlayerContext.Provider>;
};

export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (!context) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};

export default AudioPlayerContext;

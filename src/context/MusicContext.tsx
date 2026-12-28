import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { SongConfig } from '../config/schema';
import { songs } from '../config/songs';
import { useAudio } from './AudioContext';
import { useProgress } from './ProgressContext';

export type RepeatMode = 'off' | 'all' | 'one';

export const isPlayableSong = (song: SongConfig | null | undefined): boolean => {
  const url = song?.audioUrl?.trim();
  if (!url) return false;
  return /^(https?:)?\/\//i.test(url) || url.startsWith('/');
};

interface MusicContextValue {
  tracks: SongConfig[];
  currentIndex: number | null;
  currentTrack: SongConfig | null;
  isPlaying: boolean;
  isLoading: boolean;
  error: string | null;
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: RepeatMode;
  expanded: boolean;
  volume: number;
  favouriteIds: string[];
  /** Start (or toggle) a specific track. Explicit taps also turn sound on. */
  playTrack: (index: number) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setExpanded: (open: boolean) => void;
  toggleFavourite: (songId: string) => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

const formatError = (mediaError: MediaError | null): string => {
  if (!mediaError) return 'This song could not be loaded right now.';
  if (mediaError.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
    return 'This song is not available for playback here yet.';
  }
  if (mediaError.code === MediaError.MEDIA_ERR_NETWORK) {
    return 'The song could not be loaded. Please check your connection and try again.';
  }
  return 'The song stopped unexpectedly. Tap play to try again.';
};

export function MusicProvider({ children }: { children: ReactNode }) {
  const { state, updateAudio, toggleFavouriteSong } = useProgress();
  const { prefs } = useAudio();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const indexRef = useRef<number | null>(null);
  const shuffleRef = useRef(false);
  const repeatRef = useRef<RepeatMode>('off');
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;

  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>('off');
  const [expanded, setExpanded] = useState(false);
  indexRef.current = currentIndex;
  shuffleRef.current = shuffle;
  repeatRef.current = repeat;

  const getAudio = useCallback((): HTMLAudioElement => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.preload = 'metadata';
      audio.setAttribute('playsinline', '');
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const loadTrack = useCallback(
    (index: number, autoplay: boolean) => {
      const track = songs[index];
      const audio = getAudio();
      if (!track) return;
      setError(null);
      setCurrentTime(0);
      setDuration(0);

      if (!isPlayableSong(track)) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
        setIsPlaying(false);
        setIsLoading(false);
        setError('This song is not available for playback here yet.');
        return;
      }

      const wanted = track.audioUrl!.trim();
      const absolute = new URL(wanted, window.location.href).href;
      if (audio.src !== absolute) {
        audio.src = wanted;
        audio.load();
      }
      if (autoplay) {
        setIsLoading(true);
        void audio
          .play()
          .then(() => {
            setIsLoading(false);
          })
          .catch((reason: unknown) => {
            setIsLoading(false);
            setIsPlaying(false);
            if (reason instanceof DOMException && reason.name === 'NotAllowedError') {
              setError('Tap play once more to start the song.');
            } else if (reason instanceof DOMException && reason.name === 'AbortError') {
              // A newer track took over before this one started. Nothing to report.
            } else {
              setError('This song could not be played right now.');
            }
          });
      }
    },
    [getAudio],
  );

  /** Wire audio element events once. */
  useEffect(() => {
    const audio = getAudio();
    const onTime = () => setCurrentTime(Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
    const onMeta = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
      setIsLoading(false);
    };
    const onDuration = () => {
      if (Number.isFinite(audio.duration)) setDuration(audio.duration);
    };
    const onPlay = () => {
      setIsPlaying(true);
      setError(null);
    };
    const onPause = () => setIsPlaying(false);
    const onWaiting = () => setIsLoading(true);
    const onPlaying = () => {
      setIsLoading(false);
      setIsPlaying(true);
    };
    const onCanPlay = () => setIsLoading(false);
    const onError = () => {
      if (!audio.getAttribute('src')) return;
      setIsLoading(false);
      setIsPlaying(false);
      setError(formatError(audio.error));
    };
    const onEnded = () => {
      const idx = indexRef.current;
      if (idx === null) return;
      const mode = repeatRef.current;
      if (mode === 'one') {
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
        return;
      }
      const last = idx >= songs.length - 1;
      if (mode === 'off' && !shuffleRef.current && last) {
        setIsPlaying(false);
        setCurrentTime(duration || audio.currentTime);
        return;
      }
      let nextIndex: number;
      if (shuffleRef.current && songs.length > 1) {
        do {
          nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === idx);
      } else {
        nextIndex = (idx + 1) % songs.length;
      }
      setCurrentIndex(nextIndex);
      loadTrack(nextIndex, true);
    };

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('loadedmetadata', onMeta);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('error', onError);
    audio.addEventListener('ended', onEnded);
    return () => {
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('loadedmetadata', onMeta);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('error', onError);
      audio.removeEventListener('ended', onEnded);
    };
  }, [getAudio, loadTrack, duration]);

  // Master mute and the soundtrack switch both pause the song. Volume stays in sync.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.max(0, Math.min(1, prefs.musicVolume));
    audio.muted = prefs.muted;
    if ((prefs.muted || !prefs.musicOn) && !audio.paused) {
      audio.pause();
    }
  }, [prefs.muted, prefs.musicOn, prefs.musicVolume]);

  // Stop and release the audio element when the app unmounts.
  useEffect(
    () => () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute('src');
        audio.load();
      }
      audioRef.current = null;
    },
    [],
  );

  const playTrack = useCallback(
    (index: number) => {
      const track = songs[index];
      if (!track) return;
      // An explicit tap on play is a user gesture: turn sound on and select the track.
      if (prefsRef.current.muted) updateAudio({ muted: false });
      if (!prefsRef.current.musicOn) updateAudio({ musicOn: true });

      if (indexRef.current === index && isPlayableSong(track)) {
        const audio = getAudio();
        if (audio.paused) {
          setIsLoading(true);
          void audio.play().catch((reason: unknown) => {
            setIsLoading(false);
            if (!(reason instanceof DOMException && reason.name === 'NotAllowedError')) {
              setError('This song could not be played right now.');
            }
          });
        } else {
          audio.pause();
        }
        return;
      }
      setCurrentIndex(index);
      loadTrack(index, true);
    },
    [getAudio, loadTrack, updateAudio],
  );

  const togglePlay = useCallback(() => {
    const idx = indexRef.current;
    if (idx === null) {
      playTrack(0);
      return;
    }
    playTrack(idx);
  }, [playTrack]);

  const stepTo = useCallback(
    (direction: 1 | -1) => {
      if (songs.length === 0) return;
      const idx = indexRef.current;
      if (prefsRef.current.muted) updateAudio({ muted: false });
      if (!prefsRef.current.musicOn) updateAudio({ musicOn: true });
      let nextIndex: number;
      if (shuffleRef.current && songs.length > 1 && direction === 1) {
        const current = idx ?? 0;
        do {
          nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === current);
      } else {
        nextIndex = idx === null ? 0 : (idx + direction + songs.length) % songs.length;
      }
      setCurrentIndex(nextIndex);
      loadTrack(nextIndex, true);
    },
    [loadTrack, updateAudio],
  );

  const next = useCallback(() => stepTo(1), [stepTo]);
  const previous = useCallback(() => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    stepTo(-1);
  }, [stepTo]);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration) || audio.duration <= 0) return;
    const clamped = Math.max(0, Math.min(audio.duration, seconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const setVolume = useCallback(
    (value: number) => {
      updateAudio({ musicVolume: Math.max(0, Math.min(1, value)) });
    },
    [updateAudio],
  );

  const toggleShuffle = useCallback(() => setShuffle((prev) => !prev), []);
  const cycleRepeat = useCallback(() => {
    setRepeat((prev) => (prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'));
  }, []);

  const value = useMemo<MusicContextValue>(
    () => ({
      tracks: songs,
      currentIndex,
      currentTrack: currentIndex !== null ? songs[currentIndex] ?? null : null,
      isPlaying,
      isLoading,
      error,
      currentTime,
      duration,
      shuffle,
      repeat,
      expanded,
      volume: prefs.musicVolume,
      favouriteIds: state.favouriteSongIds,
      playTrack,
      togglePlay,
      next,
      previous,
      seek,
      setVolume,
      toggleShuffle,
      cycleRepeat,
      setExpanded,
      toggleFavourite: toggleFavouriteSong,
    }),
    [
      currentIndex,
      isPlaying,
      isLoading,
      error,
      currentTime,
      duration,
      shuffle,
      repeat,
      expanded,
      prefs.musicVolume,
      state.favouriteSongIds,
      playTrack,
      togglePlay,
      next,
      previous,
      seek,
      setVolume,
      toggleShuffle,
      cycleRepeat,
      toggleFavouriteSong,
    ],
  );

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic(): MusicContextValue {
  const context = useContext(MusicContext);
  if (!context) throw new Error('useMusic must be used inside MusicProvider');
  return context;
}

export const formatMusicTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
};

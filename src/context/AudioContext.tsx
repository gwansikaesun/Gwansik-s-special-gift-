import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import type { AudioPrefs } from '../types';
import { AudioEngine, type SfxName } from '../utils/audioEngine';
import { useProgress } from './ProgressContext';

interface AudioContextValue {
  prefs: AudioPrefs;
  playSfx: (name: SfxName) => void;
}

const AudioContext = createContext<AudioContextValue | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const { state } = useProgress();
  const prefs = state.audio;
  const engineRef = useRef<AudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new AudioEngine(prefs);
  }

  // Keep the engine's copy of preferences current, even before it is unlocked.
  // Real songs are played by the soundtrack music player (one shared audio
  // element), so the procedural music-box melody is always kept off here.
  // This guarantees two music sources never play at the same time.
  useEffect(() => {
    engineRef.current?.applyPrefs({ ...prefs, musicOn: false });
  }, [prefs]);

  // Browsers need a gesture before Web Audio can start. The first tap or
  // keypress anywhere in the app unlocks the engine, which stays muted until
  // the visitor chooses otherwise.
  useEffect(() => {
    const handleGesture = () => {
      engineRef.current?.unlock();
    };
    window.addEventListener('pointerdown', handleGesture, { passive: true });
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    return () => {
      engine?.dispose();
    };
  }, []);

  const playSfx = useCallback((name: SfxName) => {
    engineRef.current?.playSfx(name);
  }, []);

  const value = useMemo<AudioContextValue>(() => ({ prefs, playSfx }), [prefs, playSfx]);

  return <AudioContext.Provider value={value}>{children}</AudioContext.Provider>;
}

export function useAudio(): AudioContextValue {
  const context = useContext(AudioContext);
  if (!context) throw new Error('useAudio must be used inside AudioProvider');
  return context;
}

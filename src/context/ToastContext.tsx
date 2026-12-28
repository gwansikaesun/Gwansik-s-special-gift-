import { AnimatePresence, motion } from 'framer-motion';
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

export type ToastTone = 'info' | 'achievement' | 'secret' | 'reward' | 'love' | 'letter' | 'warn';

interface ToastItem {
  id: number;
  message: string;
  tone: ToastTone;
}

interface ToastOptions {
  tone?: ToastTone;
  duration?: number;
}

interface ToastContextValue {
  addToast: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toneClasses: Record<ToastTone, string> = {
  info: 'border-olive/40 bg-cream text-ink',
  achievement: 'border-tangerine/60 bg-[#FFF0D8] text-ink',
  secret: 'border-rose/60 bg-[#FBE9E4] text-ink',
  reward: 'border-burnt/50 bg-[#FFEFD9] text-ink',
  love: 'border-tangerine/60 bg-[#FFF5E4] text-ink',
  letter: 'border-rose/50 bg-[#FFF2E8] text-ink',
  warn: 'border-burnt/60 bg-[#FBE6D2] text-ink',
};

const toneIcons: Record<ToastTone, string> = {
  info: '🌿',
  achievement: '🏆',
  secret: '✨',
  reward: '🎁',
  love: '🧡',
  letter: '💌',
  warn: '🍊',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());

  const addToast = useCallback((message: string, options: ToastOptions = {}) => {
    const id = nextIdRef.current;
    nextIdRef.current += 1;
    const duration = options.duration ?? 4500;
    const item: ToastItem = { id, message, tone: options.tone ?? 'info' };

    setToasts((previous) => {
      const next = [...previous, item];
      return next.slice(-3);
    });

    const timer = window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
      timersRef.current.delete(id);
    }, duration);
    timersRef.current.set(id, timer);
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-[max(4.6rem,calc(env(safe-area-inset-top)+4.3rem))] z-[90] flex flex-col items-center gap-2 px-3"
        aria-live="polite"
        aria-atomic="false"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.97 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className={`pointer-events-none flex w-full max-w-[26rem] items-start gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold leading-snug shadow-card ${toneClasses[toast.tone]}`}
            >
              <span className="mt-0.5 shrink-0 text-base" aria-hidden="true">
                {toneIcons[toast.tone]}
              </span>
              <span className="min-w-0 break-words">{toast.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside ToastProvider');
  return context;
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { krishnaMessages, hugMessages } from '../../config/messages';
import { personalConfig } from '../../config/personal';
import { useAudio } from '../../context/AudioContext';
import { Glyph, TangerineMascot } from '../illustrations/Glyphs';
import { HUG_EVENT, type HugDetail, requestHug } from '../../utils/hug';

interface HugState {
  message: string;
  key: number;
}

function shuffledIndices(length: number): number[] {
  const indices = Array.from({ length }, (_, index) => index);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

/** Persistent tangerine button + compact handwritten panel + global hug overlay.
    Sits above page content but never blocks gameplay controls while closed. */
export function FloatingKrishna() {
  const location = useLocation();
  const { playSfx } = useAudio();
  const [panelOpen, setPanelOpen] = useState(false);
  const [message, setMessage] = useState<string>(() => krishnaMessages[0] ?? 'Yen Pavii. 🤍');
  const [hug, setHug] = useState<HugState | null>(null);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const deckRef = useRef<number[]>([]);
  const lastIndexRef = useRef<number>(-1);
  const hugTimerRef = useRef<number | null>(null);

  const pickNextMessage = useCallback(() => {
    if (krishnaMessages.length === 0) return;
    if (deckRef.current.length === 0) {
      const nextDeck = shuffledIndices(krishnaMessages.length);
      if (nextDeck.length > 1 && nextDeck[0] === lastIndexRef.current) {
        [nextDeck[0], nextDeck[1]] = [nextDeck[1], nextDeck[0]];
      }
      deckRef.current = nextDeck;
    }
    const index = deckRef.current.shift();
    if (index === undefined) return;
    lastIndexRef.current = index;
    setMessage(krishnaMessages[index]);
  }, []);

  const closePanel = useCallback((restoreFocus = true) => {
    setPanelOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => triggerRef.current?.focus(), 0);
    }
  }, []);

  const handleTrigger = () => {
    if (panelOpen) {
      closePanel();
      return;
    }
    pickNextMessage();
    setPanelOpen(true);
    playSfx('soft');
  };

  // Close the compact panel on Escape or an outside tap.
  useEffect(() => {
    if (!panelOpen) return;
    const focusTimer = window.setTimeout(() => panelRef.current?.focus(), 40);
    const handlePointerDown = (event: PointerEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        closePanel(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closePanel();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [panelOpen, closePanel]);

  const closeHug = useCallback(() => {
    setHug(null);
    if (hugTimerRef.current !== null) {
      window.clearTimeout(hugTimerRef.current);
      hugTimerRef.current = null;
    }
  }, []);

  // Listen for hug requests from the panel, the signature and anywhere else.
  useEffect(() => {
    const handleHug = (event: Event) => {
      const detail = (event as CustomEvent<HugDetail>).detail;
      const fallback = hugMessages[Math.floor(Math.random() * Math.max(1, hugMessages.length))] ?? 'Oru periya hug. 🫂🤍';
      const hugMessage = detail?.message || fallback;
      setHug({ message: hugMessage, key: Date.now() });
      playSfx('hug');
      if (hugTimerRef.current !== null) window.clearTimeout(hugTimerRef.current);
      hugTimerRef.current = window.setTimeout(() => {
        setHug(null);
        hugTimerRef.current = null;
      }, 5200);
    };
    window.addEventListener(HUG_EVENT, handleHug);
    return () => {
      window.removeEventListener(HUG_EVENT, handleHug);
      if (hugTimerRef.current !== null) window.clearTimeout(hugTimerRef.current);
    };
  }, [playSfx]);

  useEffect(() => {
    if (!hug) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeHug();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hug, closeHug]);

  const hugSparks = useMemo(
    () => [
      { left: '12%', delay: '0s' },
      { left: '26%', delay: '0.7s' },
      { left: '62%', delay: '1.2s' },
      { left: '80%', delay: '0.4s' },
      { left: '48%', delay: '1.9s' },
    ],
    [],
  );

  // Full-screen games own the whole viewport; keep their controls clear.
  if (location.pathname.startsWith('/games/')) return null;

  return (
    <>
      <div
        ref={wrapperRef}
        className="fixed bottom-[max(0.9rem,env(safe-area-inset-bottom))] right-3 z-[70] flex flex-col items-end gap-3 sm:right-5"
      >
        <AnimatePresence>
          {panelOpen && (
            <motion.div
              key="krishna-panel"
              id="krishna-note-panel"
              ref={panelRef}
              role="dialog"
              aria-label={`A little note from ${personalConfig.people.hisName}`}
              tabIndex={-1}
              initial={{ opacity: 0, y: 14, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="paper-card w-[min(86vw,20.5rem)] rounded-[1.6rem] p-4 text-ink shadow-lift outline-none sm:p-5"
            >
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tangerine/25" aria-hidden="true">
                  <Glyph name="heart" className="h-5 w-5" />
                </span>
                <p className="font-hand text-xl leading-none text-burnt">
                  A little note from {personalConfig.people.hisName}
                </p>
              </div>

              <div className="mt-3 min-h-[6.2rem] rounded-2xl border border-brown/10 bg-cream/70 px-4 py-3" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={message}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2 }}
                    className="font-hand text-[1.65rem] leading-[1.2] text-ink"
                  >
                    {message}
                  </motion.p>
                </AnimatePresence>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    pickNextMessage();
                    playSfx('soft');
                  }}
                  className="col-span-2 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-tangerine px-4 py-2.5 text-sm font-extrabold text-ink shadow-soft transition hover:-translate-y-0.5 hover:bg-[#f0a64e] active:scale-[0.98]"
                >
                  <span aria-hidden="true">🔄</span> Another message
                </button>
                <button
                  type="button"
                  onClick={() => requestHug()}
                  className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-full border-2 border-rose/60 bg-[#F9E8E3] px-3 py-2 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-[#f5ddd6] active:scale-[0.98]"
                >
                  <span aria-hidden="true">🫂</span> Send me a hug
                </button>
                <button
                  type="button"
                  onClick={() => closePanel()}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-brown/20 bg-cream/80 px-3 py-2 text-sm font-extrabold text-brown transition hover:bg-cream active:scale-[0.98]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={triggerRef}
          type="button"
          onClick={handleTrigger}
          aria-expanded={panelOpen}
          aria-controls="krishna-note-panel"
          aria-label={`${personalConfig.people.hisName}? Open a little note from ${personalConfig.people.hisName}`}
          whileTap={{ scale: 0.94 }}
          className="group flex min-h-[52px] items-center gap-1.5 rounded-full border-2 border-tangerine/70 bg-cream/95 py-1 pl-1.5 pr-3.5 text-ink shadow-lift backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-burnt/70 hover:bg-cream sm:pr-4"
        >
          <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE3C0] shadow-inner">
            <span className="absolute inset-0 rounded-full bg-tangerine/25 blur-md transition group-hover:bg-tangerine/45" aria-hidden="true" />
            <TangerineMascot className="relative h-9 w-9 animate-gentle-bounce" />
          </span>
          <span className="text-sm font-extrabold tracking-tight text-brown sm:text-[15px]">{personalConfig.people.hisName}?</span>
        </motion.button>
      </div>

      {hug && (
        <motion.div
          key={hug.key}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-night/55 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeHug();
          }}
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="A warm hug for you"
            initial={{ opacity: 0, y: 24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.32, ease: [0.22, 1.2, 0.36, 1] }}
            className="paper-card relative w-full max-w-sm overflow-hidden rounded-[2rem] px-5 pb-6 pt-8 text-center shadow-lift sm:px-8"
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {hugSparks.map((spark, index) => (
                <span
                  key={index}
                  className="intro-heart is-on absolute bottom-10 font-hand text-2xl"
                  style={{ left: spark.left, animationDelay: spark.delay }}
                >
                  🤍
                </span>
              ))}
            </div>
            <div className="relative mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[#F9E3D5]">
              <span className="absolute inset-0 animate-ping rounded-full bg-rose/25" aria-hidden="true" />
              <span className="animate-gentle-bounce relative text-6xl" aria-hidden="true">
                🫂
              </span>
            </div>
            <p className="relative mt-4 font-hand text-[2rem] leading-tight text-ink sm:text-[2.2rem]">{hug.message}</p>
            <p className="relative mt-2 text-xs font-extrabold uppercase tracking-[0.18em] text-burnt">
              A warm hug from {personalConfig.people.hisName}
            </p>
            <button type="button" onClick={closeHug} autoFocus className="btn-primary relative mt-5 w-full">
              Aww, thank you 🤍
            </button>
          </motion.div>
        </motion.div>
      )}
    </>
  );
}

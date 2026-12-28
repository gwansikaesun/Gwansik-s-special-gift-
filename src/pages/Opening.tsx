import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { personalConfig } from '../config/personal';
import { loadingMessages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { useMusic } from '../context/MusicContext';
import { songs } from '../config/songs';
import { OpeningLandscape } from '../components/illustrations/OpeningLandscape';
import { Glyph } from '../components/illustrations/Glyphs';

type IntroStep = 'line1' | 'line2' | 'ready' | 'colour';

const HEART_SPARKS = [
  { left: '12%', bottom: '32%', delay: '0s', size: 'text-2xl' },
  { left: '84%', bottom: '38%', delay: '0.9s', size: 'text-xl' },
  { left: '22%', bottom: '16%', delay: '1.8s', size: 'text-lg' },
  { left: '76%', bottom: '18%', delay: '2.6s', size: 'text-2xl' },
  { left: '50%', bottom: '8%', delay: '3.3s', size: 'text-lg' },
];

export default function Opening() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const replay = searchParams.get('replay') === '1';
  const { state, markIntroComplete } = useProgress();
  const { playSfx } = useAudio();
  const music = useMusic();
  const intro = personalConfig.intro;
  const firstSong = songs[0] ?? null;
  const firstSongActive = music.currentIndex === 0;

  const [step, setStep] = useState<IntroStep>('line1');
  const [revealed, setRevealed] = useState(false);
  const timersRef = useRef<number[]>([]);

  const colour = step === 'colour';

  useEffect(() => {
    if (state.introComplete && !replay) {
      navigate('/village', { replace: true });
    }
  }, [state.introComplete, replay, navigate]);

  useEffect(() => {
    if (state.introComplete && !replay) return;
    const timers = timersRef.current;
    timers.push(window.setTimeout(() => setStep('line2'), 1850));
    timers.push(window.setTimeout(() => setStep('ready'), 3800));
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
    // The sequence starts once per visit to this screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleColour = () => {
    if (step === 'colour') return;
    setStep('colour');
    playSfx('magic');
    timersRef.current.push(
      window.setTimeout(() => {
        setRevealed(true);
        playSfx('success');
      }, 2500),
    );
  };

  const handleEnter = () => {
    playSfx('click');
    if (!state.introComplete) markIntroComplete();
    navigate('/village');
  };

  return (
    <main className="relative min-h-[100svh] w-full overflow-x-hidden bg-night text-cream">
      <div className="absolute inset-0" aria-hidden="true">
        <OpeningLandscape colour={colour} />
      </div>

      {/* Cinematic shading for text legibility */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-[1800ms] ${colour ? 'opacity-100' : 'opacity-100'}`}
        style={{
          background: colour
            ? 'radial-gradient(circle at 50% 40%, rgba(36,52,71,0.08) 0%, rgba(36,52,71,0.36) 56%, rgba(16,18,20,0.74) 100%)'
            : 'linear-gradient(to top, rgba(10,12,14,0.86) 0%, rgba(10,12,14,0.42) 42%, rgba(10,12,14,0.2) 100%)',
        }}
      />
      <div className="film-grain pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[4vh] bg-[#0b0d0f]/90" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[4vh] bg-[#0b0d0f]/90" aria-hidden="true" />

      <div className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <AnimatePresence mode="wait">
          {!colour && (
            <motion.div
              key="mono"
              className="flex w-full max-w-3xl flex-col items-center"
              exit={{ opacity: 0, y: -10, transition: { duration: 0.35 } }}
            >
              <div className="flex min-h-[8.5rem] items-center justify-center sm:min-h-[10rem]">
                <AnimatePresence mode="wait">
                  {step === 'line1' ? (
                    <motion.p
                      key="line1"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.7 }}
                      className="font-hand text-[2rem] leading-tight text-[#f7f2e8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] sm:text-5xl"
                    >
                      {intro.line1}
                    </motion.p>
                  ) : (
                    <motion.p
                      key="line2"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8 }}
                      className="max-w-2xl font-hand text-[2rem] leading-tight text-[#f7f2e8] drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] sm:text-5xl"
                    >
                      {intro.line2}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {step === 'ready' && (
                <motion.div
                  initial={{ opacity: 0, y: 16, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.6, ease: 'easeOut' }}
                  className="mt-6 flex flex-col items-center gap-3 sm:mt-8 sm:gap-4"
                >
                  <button
                    type="button"
                    onClick={handleColour}
                    className="group relative flex h-40 w-40 items-center justify-center rounded-full sm:h-48 sm:w-48"
                    aria-label={intro.tapLabel}
                  >
                    <span className="animate-soft-pulse absolute inset-3 rounded-full bg-tangerine/45 blur-2xl transition duration-300 group-hover:bg-tangerine/70" aria-hidden="true" />
                    <span className="absolute inset-5 rounded-full border border-[#ffe3b8]/50" aria-hidden="true" />
                    <span className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-[#ffe7c4]/70 bg-[#E99A40] shadow-[0_0_55px_rgba(233,154,64,0.75)] transition duration-300 group-hover:scale-105 group-active:scale-95 sm:h-32 sm:w-32">
                      <Glyph name="tangerine" className="h-24 w-24 drop-shadow sm:h-28 sm:w-28" />
                    </span>
                  </button>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.25, duration: 0.6 }}
                    className="font-hand text-2xl text-[#ffe7c2] drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] sm:text-3xl"
                  >
                    {intro.tapLabel}
                  </motion.p>
                </motion.div>
              )}
            </motion.div>
          )}

          {colour && !revealed && (
            <motion.div
              key="changing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.35 } }}
              className="flex flex-col items-center gap-4"
            >
              <motion.div
                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-cream/15 backdrop-blur-[2px]"
                aria-hidden="true"
              >
                <Glyph name="tangerine" className="h-14 w-14" />
              </motion.div>
              <p className="font-hand text-3xl text-[#fff3df] drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] sm:text-4xl" role="status">
                {loadingMessages[3] ?? loadingMessages[0]}
              </p>
            </motion.div>
          )}

          {colour && revealed && (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: 'easeOut' }}
              className="relative flex w-full max-w-3xl flex-col items-center"
            >
              {HEART_SPARKS.map((heart, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={`intro-heart is-on pointer-events-none absolute font-hand ${heart.size}`}
                  style={{ left: heart.left, bottom: heart.bottom, animationDelay: heart.delay }}
                >
                  🤍
                </span>
              ))}

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.6 }}
                className="font-hand text-[2.35rem] leading-tight text-[#fff8ea] drop-shadow-[0_3px_14px_rgba(20,16,10,0.75)] sm:text-5xl"
              >
                {intro.revealLine1}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="mt-3 max-w-2xl font-hand text-2xl leading-snug text-[#ffe3b8] drop-shadow-[0_2px_10px_rgba(20,16,10,0.8)] sm:text-[2rem]"
              >
                {intro.revealLine2}
              </motion.p>
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.6 }}
                className="mt-2 max-w-xl text-sm font-bold leading-relaxed text-[#fff5e4]/95 drop-shadow-[0_2px_8px_rgba(20,16,10,0.85)] sm:text-base"
              >
                {intro.revealLine3}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.75, duration: 0.65, ease: 'easeOut' }}
                className="mt-6 w-full max-w-xl rounded-[2rem] border border-cream/25 bg-[#1f2c3a]/55 px-5 py-6 shadow-lift backdrop-blur-[4px] sm:mt-8 sm:px-9 sm:py-7"
              >
                <p className="font-hand text-xl text-[#ffdca8]">{intro.tagline}</p>
                <h1 className="mt-1 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-[#fff8ea] drop-shadow-[0_4px_16px_rgba(0,0,0,0.5)] sm:text-6xl">
                  {intro.title}
                </h1>
                <div className="mx-auto my-4 flex items-center justify-center gap-2" aria-hidden="true">
                  <span className="h-px w-10 bg-cream/40" />
                  <Glyph name="tangerine" className="h-5 w-5" />
                  <span className="h-px w-10 bg-cream/40" />
                </div>
                <p className="font-hand text-2xl text-cream sm:text-3xl">{intro.forLine}</p>
                <p className="mt-1 text-sm font-bold text-cream/80">{intro.madeByLine}</p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.05, duration: 0.5 }}
                className="mt-6 flex flex-col items-center gap-2.5 sm:flex-row"
              >
                <button type="button" onClick={handleEnter} className="btn-primary min-h-[56px] px-8 text-lg shadow-glow">
                  {intro.enterLabel}
                </button>
                {firstSong && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      music.playTrack(0);
                    }}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-cream/40 bg-[#1f2c3a]/55 px-5 py-2.5 text-sm font-extrabold text-cream shadow-soft backdrop-blur-sm transition hover:border-cream/70 hover:bg-[#1f2c3a]/75 active:scale-[0.98]"
                    aria-label={`${firstSongActive && music.isPlaying ? 'Pause' : 'Play'} ${firstSong.title}${firstSong.special ? `, ${firstSong.special}` : ''}`}
                  >
                    <span aria-hidden="true">{firstSongActive && music.isPlaying ? '❚❚' : '♪'}</span>
                    {firstSongActive && music.isPlaying ? 'Pause our first song' : `Play our first song${firstSong.special ? ' ♪' : ''}`}
                  </button>
                )}
              </motion.div>
              {firstSong && (
                <p className="mt-2 text-[11px] font-bold text-cream/70">Optional: {firstSong.special ?? 'our first song'} — {firstSong.title}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

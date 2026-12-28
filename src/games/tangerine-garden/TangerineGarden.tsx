import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { LetterConfig } from '../../config/schema';
import { personalConfig } from '../../config/personal';
import { eggMessages, gameCopy, gardenHeartMessages } from '../../config/messages';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { useCanvasSurface } from '../../hooks/useCanvasSurface';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';
import { Glyph } from '../../components/illustrations/Glyphs';
import { ITEM_LEGEND, renderGarden } from './draw';
import {
  LEVEL_THRESHOLDS,
  PLAYER_MARGIN,
  START_LIVES,
  createRuntime,
  getMultiplier,
  levelProgress,
  resetRuntime,
  updateGarden,
  type GardenHooks,
  type GardenItemType,
  type GardenPhase,
  type GardenRuntime,
} from './engine';

interface HudState {
  score: number;
  lives: number;
  level: number;
  combo: number;
  multiplier: number;
  bonus: number;
  best: number;
  nextLevelScore: number | null;
}

interface Whisper {
  id: number;
  text: string;
  tone: 'info' | 'golden' | 'warn' | 'win';
}

interface GameResult {
  score: number;
  best: number;
  newHighScore: boolean;
  lovePointsEarned: number;
  caught: number;
  golden: number;
  hearts: number;
  rare: number;
  bestCombo: number;
  levelsCompleted: number;
  notes: string[];
  unlockedNotes: LetterConfig[];
  endMessage: string;
}

const whisperToneClasses: Record<Whisper['tone'], string> = {
  info: 'border-brown/15 bg-cream/95 text-ink',
  golden: 'border-tangerine/60 bg-[#FFF0D4] text-ink',
  warn: 'border-burnt/40 bg-[#FBE7D5] text-ink',
  win: 'border-forest/25 bg-[#EEF3E7] text-ink',
};

const LEGEND_ICONS: Record<GardenItemType, string> = {
  normal: '🍊',
  golden: '🌟',
  heart: '💗',
  rare: '✨',
  butterfly: '🦋',
  leaf: '🍃',
  rotten: '🚫',
};

export default function TangerineGarden() {
  const { state, recordGarden, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const { canvasRef, sizeRef } = useCanvasSurface();
  const garden = gameCopy.garden;
  const people = personalConfig.people;

  const rtRef = useRef<GardenRuntime>(createRuntime());
  const progressRef = useRef(state);
  progressRef.current = state;
  const bestAtStartRef = useRef(state.highScores.garden);
  const accessoryRef = useRef<string | null>(state.equippedAccessory);
  accessoryRef.current = state.equippedAccessory;

  const [phase, setPhase] = useState<GardenPhase>('ready');
  const phaseRef = useRef<GardenPhase>('ready');
  const [hud, setHud] = useState<HudState>({
    score: 0,
    lives: START_LIVES,
    level: 1,
    combo: 0,
    multiplier: 1,
    bonus: 0,
    best: state.highScores.garden,
    nextLevelScore: LEVEL_THRESHOLDS[1] ?? null,
  });
  const [whisper, setWhisper] = useState<Whisper | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const endedRef = useRef(false);
  const controlsRef = useRef<{ start: () => void; togglePause: () => void } | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const setPhaseBoth = useCallback((next: GardenPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const rt = rtRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTime = performance.now();
    let lastHudSync = 0;
    let whisperSerial = 0;
    let whisperQueue: { text: string; tone: Whisper['tone'] }[] = [];
    let whisperUntil = 0;
    let whisperShown = false;

    const pushWhisper = (text: string, tone: Whisper['tone'] = 'info') => {
      if (!text) return;
      if (!rt.notes.includes(text)) rt.notes.push(text);
      const last = whisperQueue[whisperQueue.length - 1];
      if (last && last.text === text) return;
      whisperQueue.push({ text, tone });
      if (whisperQueue.length > 10) whisperQueue.shift();
    };

    const publishHud = () => {
      setHud({
        score: rt.score,
        lives: rt.lives,
        level: rt.level,
        combo: rt.combo,
        multiplier: getMultiplier(rt.combo),
        bonus: Math.ceil(rt.bonusTime),
        best: Math.max(bestAtStartRef.current, rt.score),
        nextLevelScore: levelProgress(rt.score).next,
      });
    };

    const pumpWhispers = (nowMs: number) => {
      if (phaseRef.current !== 'running') {
        if ((phaseRef.current === 'ready' || phaseRef.current === 'over') && whisperShown) {
          whisperShown = false;
          setWhisper(null);
        }
        return;
      }
      if (whisperQueue.length > 0 && nowMs >= whisperUntil) {
        const next = whisperQueue.shift()!;
        whisperSerial += 1;
        whisperShown = true;
        setWhisper({ id: whisperSerial, text: next.text, tone: next.tone });
        whisperUntil = nowMs + 2300;
      } else if (whisperQueue.length === 0 && whisperShown && nowMs >= whisperUntil) {
        whisperShown = false;
        setWhisper(null);
      }
    };

    const endRound = () => {
      if (endedRef.current) return;
      endedRef.current = true;
      phaseRef.current = 'over';
      setPhase('over');

      const payload = {
        score: rt.score,
        caught: rt.caught,
        golden: rt.golden,
        hearts: rt.hearts,
        rare: rt.rare,
        bestCombo: rt.bestCombo,
        levelsCompleted: Math.max(0, rt.level - 1),
      };
      const summary = recordGarden(payload);
      const endMessage =
        garden.gameOverMessages[Math.floor(Math.random() * Math.max(1, garden.gameOverMessages.length))] ??
        'Semma played, yen Pavii.';

      setResult({
        ...payload,
        best: Math.max(bestAtStartRef.current, rt.score),
        newHighScore: summary.newHighScore,
        lovePointsEarned: summary.lovePointsEarned,
        unlockedNotes: summary.unlockedNotes,
        notes: [...rt.notes],
        endMessage,
      });
      setWhisper(null);
      setHud({
        score: rt.score,
        lives: rt.lives,
        level: rt.level,
        combo: rt.combo,
        multiplier: getMultiplier(rt.combo),
        bonus: 0,
        best: Math.max(bestAtStartRef.current, rt.score),
        nextLevelScore: levelProgress(rt.score).next,
      });
      if (summary.newHighScore) setBurstKey((key) => key + 1);
      playSfx(summary.newHighScore ? 'levelup' : 'soft');
    };

    const hooks: GardenHooks = {
      onCatch: (type, _points, _combo) => {
        if (type === 'normal') playSfx('catch');
        else if (type === 'golden') playSfx('golden');
        else if (type === 'heart' || type === 'rare') playSfx('heart');
        else if (type === 'butterfly') {
          playSfx('combo');
          pushWhisper('Butterfly bonus! Double points for 8 seconds. 🦋', 'golden');
        } else if (type === 'leaf') {
          playSfx('page');
        }

        if (type === 'normal' || type === 'golden' || type === 'heart' || type === 'rare') {
          if (rt.combo >= rt.comboMilestone) {
            playSfx('combo');
            pushWhisper(garden.comboMessage, 'win');
            rt.comboMilestone += 8;
          }
          if (type === 'golden') {
            pushWhisper(garden.goldenMessage, 'golden');
          } else if (type === 'heart') {
            const order = rt.heartOrder;
            const index = order.length > 0 ? order[rt.heartIndex % order.length] : 0;
            const message = gardenHeartMessages[index % Math.max(1, gardenHeartMessages.length)];
            rt.heartIndex += 1;
            if (message) pushWhisper(message, 'win');
          } else if (type === 'rare') {
            discoverEgg('rare-tangerine');
            pushWhisper(eggMessages['rare-tangerine'], 'golden');
          }
        }
        publishHud();
      },
      onRotten: () => {
        playSfx('hurt');
        pushWhisper(garden.loseMessage, 'warn');
        publishHud();
      },
      onLevelUp: () => {
        playSfx('levelup');
        pushWhisper(garden.levelMessage, 'win');
        setBurstKey((key) => key + 1);
        publishHud();
      },
      onGameOver: () => {
        endRound();
      },
    };

    const startRound = () => {
      const width = sizeRef.current.width || canvas.clientWidth || 360;
      resetRuntime(rt, width, gardenHeartMessages.length);
      endedRef.current = false;
      whisperQueue = [];
      whisperUntil = 0;
      whisperShown = false;
      setWhisper(null);
      setResult(null);
      setBurstKey(0);
      bestAtStartRef.current = progressRef.current.highScores.garden;
      setHud({
        score: 0,
        lives: START_LIVES,
        level: 1,
        combo: 0,
        multiplier: 1,
        bonus: 0,
        best: bestAtStartRef.current,
        nextLevelScore: LEVEL_THRESHOLDS[1] ?? null,
      });
      lastTime = performance.now();
      setPhaseBoth('running');
      playSfx('click');
    };

    const togglePause = () => {
      if (phaseRef.current === 'running') {
        phaseRef.current = 'paused';
        setPhase('paused');
        playSfx('soft');
      } else if (phaseRef.current === 'paused') {
        phaseRef.current = 'running';
        setPhase('running');
        lastTime = performance.now();
        playSfx('click');
      }
    };

    controlsRef.current = { start: startRound, togglePause };

    const clearKeys = () => {
      rt.keys.left = false;
      rt.keys.right = false;
    };

    const isInteractiveTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      return Boolean(target.closest('button, a, input, textarea, select, [role="dialog"]'));
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isInteractiveTarget(event.target)) return;
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        if (phaseRef.current !== 'running') return;
        event.preventDefault();
        clearKeys();
        rt.keys.left = true;
        rt.player.targetX = null;
        return;
      }
      if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        if (phaseRef.current !== 'running') return;
        event.preventDefault();
        clearKeys();
        rt.keys.right = true;
        rt.player.targetX = null;
        return;
      }
      if (key === 'p' || key === 'P' || key === 'Escape') {
        if (phaseRef.current === 'running' || phaseRef.current === 'paused') {
          event.preventDefault();
          togglePause();
        }
      }
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key;
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') rt.keys.left = false;
      if (key === 'ArrowRight' || key === 'd' || key === 'D') rt.keys.right = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden && phaseRef.current === 'running') {
        phaseRef.current = 'paused';
        setPhase('paused');
        clearKeys();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const { width: W, height: H, dpr } = sizeRef.current;
      if (W < 2 || H < 2) return;

      if (phaseRef.current === 'running') {
        updateGarden(rt, dt, W, H, hooks);
      } else {
        rt.time += dt;
        if (phaseRef.current === 'ready') rt.player.x = W / 2;
      }

      pumpWhispers(now);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderGarden(ctx, rt, W, H, progressRef.current.season, accessoryRef.current, phaseRef.current);

      if (phaseRef.current === 'running' && now - lastHudSync > 90) {
        lastHudSync = now;
        publishHud();
      }
    };

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      controlsRef.current = null;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      pointerIdRef.current = null;
    };
  }, [canvasRef, discoverEgg, garden, playSfx, recordGarden, setPhaseBoth, sizeRef]);

  // Pointer controls for mouse, pen and touch dragging.
  const updatePointerTarget = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0) return;
    const W = sizeRef.current.width || rect.width;
    const rt = rtRef.current;
    const pointerX = ((event.clientX - rect.left) / rect.width) * W;
    const maxX = Math.max(PLAYER_MARGIN + 1, W - PLAYER_MARGIN);
    rt.player.targetX = Math.max(PLAYER_MARGIN, Math.min(maxX, pointerX));
    rt.keys.left = false;
    rt.keys.right = false;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerIdRef.current = event.pointerId;
    if (event.pointerType !== 'mouse') {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Some older browsers do not allow capture; dragging still works inside the canvas.
      }
      event.preventDefault();
    }
    updatePointerTarget(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    if (event.pointerType === 'mouse' || pointerIdRef.current === event.pointerId) {
      updatePointerTarget(event);
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (pointerIdRef.current === event.pointerId) pointerIdRef.current = null;
  };

  const start = () => controlsRef.current?.start();
  const togglePause = () => controlsRef.current?.togglePause();
  const active = phase !== 'ready';

  /* Lock page scrolling only while a round is active. */
  useEffect(() => {
    if (!active) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);

  return (
    <div>
      <div className={active ? 'fixed inset-0 z-[80] flex flex-col bg-[#2e2015]' : 'game-shell'}>
        <div
          className={
            active
              ? 'relative min-h-0 w-full flex-1 overflow-hidden'
              : 'relative h-[clamp(350px,60dvh,620px)] w-full sm:h-[clamp(460px,64dvh,640px)]'
          }
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full touch-none select-none"
            aria-label="Tangerine Garden game. Move Pavii's basket with the left and right arrow keys, A and D, the mouse, or by dragging on the screen."
            aria-describedby="garden-controls"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onLostPointerCapture={handlePointerEnd}
            onContextMenu={(event) => event.preventDefault()}
          />

          <ConfettiBurst burstKey={burstKey} className="z-20" />

          {/* HUD */}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-1.5 p-2.5 sm:p-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {phase === 'running' && (
                  <Link
                    to="/village"
                    className="pointer-events-auto inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-xs font-extrabold text-brown shadow-soft transition active:scale-95"
                    aria-label="Exit game and return to the village"
                  >
                    ← <span className="hidden min-[380px]:inline">Exit</span>
                  </Link>
                )}
                <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-3 py-1.5 text-sm font-extrabold text-ink shadow-soft">
                  <span aria-hidden="true">🍊</span> {hud.score}
                </span>
                <span className="rounded-full border border-brown/15 bg-cream/90 px-2.5 py-1.5 text-xs font-extrabold text-brown shadow-soft">
                  Level {hud.level}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-0.5 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1.5 text-sm shadow-soft"
                  aria-label={`${hud.lives} ${hud.lives === 1 ? 'life' : 'lives'} left`}
                >
                  {[0, 1, 2].map((heart) => (
                    <span key={heart} className={heart < hud.lives ? '' : 'opacity-25 grayscale'} aria-hidden="true">
                      ❤️
                    </span>
                  ))}
                </span>
                {(phase === 'running' || phase === 'paused') && (
                  <button
                    type="button"
                    onClick={togglePause}
                    className="pointer-events-auto inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-3 text-sm font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95"
                    aria-label={phase === 'paused' ? 'Resume game' : 'Pause game (P)'}
                  >
                    {phase === 'paused' ? '▶' : '❚❚'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold sm:text-xs">
              <span className="rounded-full bg-cream/80 px-2.5 py-1 text-brown">Best {hud.best}</span>
              {hud.combo > 1 && (
                <span className="rounded-full bg-[#FCE7CA] px-2.5 py-1 text-ink">
                  Combo {hud.combo} · x{hud.multiplier}
                </span>
              )}
              {hud.bonus > 0 && (
                <span className="rounded-full bg-[#FFF0C9] px-2.5 py-1 text-burnt shadow-soft">🦋 Double points · {hud.bonus}s</span>
              )}
              {hud.nextLevelScore !== null && (
                <span className="hidden rounded-full bg-cream/70 px-2.5 py-1 text-brown/80 sm:inline">
                  Next level at {hud.nextLevelScore}
                </span>
              )}
            </div>

            <div className="flex min-h-[0px] justify-center">
              <AnimatePresence mode="wait">
                {whisper && (phase === 'running' || phase === 'paused') && (
                  <motion.div
                    key={whisper.id}
                    initial={{ opacity: 0, y: -8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.22 }}
                    className={`mt-1 max-w-[94%] rounded-2xl border-2 px-4 py-2 text-center text-[13px] font-extrabold leading-snug shadow-card backdrop-blur-sm sm:text-sm ${whisperToneClasses[whisper.tone]}`}
                    role="status"
                    aria-live="polite"
                  >
                    {whisper.text}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Ready / Start */}
          {phase === 'ready' && (
            <div className="absolute inset-0 z-30 overflow-y-auto overscroll-contain bg-[#2e2015]/35 p-3 backdrop-blur-[2px] [touch-action:pan-y]">
              <div className="flex min-h-full items-center justify-center py-1">
                <div className="paper-card w-full max-w-sm rounded-[1.6rem] p-4 text-center shadow-lift sm:p-5">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-brown/15 bg-[#FCE3C0]" aria-hidden="true">
                    <Glyph name="garden" className="h-9 w-9" />
                  </div>
                  <h2 className="mt-2 font-display text-[1.55rem] font-extrabold leading-tight sm:text-2xl">
                    Basket ready, yen {people.nicknames.pavii}?
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">
                    Catch ripe tangerines for {people.hisRole}, dodge the rotten ones, and keep your three hearts safe.
                  </p>

                  <div className="mt-3 flex flex-wrap justify-center gap-1.5 text-[11px] font-extrabold text-brown">
                    <span className="chip px-2.5 py-1">🍊 +10</span>
                    <span className="chip px-2.5 py-1">🌟 +50</span>
                    <span className="chip px-2.5 py-1">💗 sweet note</span>
                    <span className="chip px-2.5 py-1">✨ rare letter</span>
                    <span className="chip px-2.5 py-1">🦋 x2 boost</span>
                    <span className="chip border-burnt/30 bg-[#FBE7D5] px-2.5 py-1">🚫 rotten = -1 life</span>
                  </div>

                  <p className="mt-2.5 text-[11px] font-bold leading-relaxed text-brown/85">
                    Move with ← → or A / D, move your mouse, or drag anywhere in the garden. P pauses.
                  </p>

                  <button type="button" onClick={start} className="btn-primary mt-3.5 w-full" autoFocus>
                    Start picking 🍊
                  </button>
                  {hud.best > 0 && (
                    <p className="mt-2 text-[11px] font-extrabold text-brown/80">Personal best: {hud.best}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Paused */}
          {phase === 'paused' && (
            <div className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#2e2015]/40 p-3 backdrop-blur-[2px] [touch-action:pan-y]">
              <div className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream" aria-hidden="true">
                  <Glyph name="tangerine" className="h-9 w-9" />
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold">Paused for a moment</h2>
                <p className="mt-1 text-sm font-semibold text-brown">No rush. The tangerines will wait for you.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                    Resume playing
                  </button>
                  <button type="button" onClick={start} className="btn-secondary w-full">
                    Restart round
                  </button>
                  <Link to="/village" className="btn-ghost w-full">
                    Exit to the village
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Game over */}
          {phase === 'over' && result && (
            <div className="absolute inset-0 z-30 overflow-y-auto overscroll-contain bg-[#2e2015]/50 p-3 backdrop-blur-[2px] [touch-action:pan-y]">
              <div className="flex min-h-full items-center justify-center py-1">
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="paper-card relative w-full max-w-md rounded-[1.6rem] p-4 text-center shadow-lift sm:p-5"
                >
                  <p className="font-hand text-2xl leading-none text-burnt">
                    {result.newHighScore ? 'New personal best!' : 'Round complete'}
                  </p>
                  <h2 className="mt-1 font-display text-[1.65rem] font-extrabold leading-tight sm:text-2xl">
                    {result.newHighScore
                      ? `Semma proud of you, yen ${people.nicknames.pavii}!`
                      : `Beautiful picking, yen ${people.nicknames.pavii}.`}
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">{result.endMessage}</p>

                  <div className="mt-3 flex items-end justify-center gap-2">
                    <span className="font-display text-5xl font-extrabold leading-none text-ink sm:text-6xl">{result.score}</span>
                    <span className="pb-1 text-xs font-extrabold uppercase tracking-wider text-brown">points</span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px] font-extrabold text-brown">
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Best {result.best}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Caught {result.caught}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Combo {result.bestCombo}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Golden {result.golden}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Hearts {result.hearts}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Rare {result.rare}</span>
                  </div>

                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-sm font-extrabold text-ink">
                    <Glyph name="heart" className="h-4 w-4" /> +{result.lovePointsEarned} Love Points
                  </p>

                  {result.unlockedNotes.length > 0 && (
                    <div className="mt-3 rounded-2xl border border-tangerine/40 bg-[#FFF2DA] p-3 text-left">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-burnt">Collectible letter unlocked</p>
                      {result.unlockedNotes.map((note) => (
                        <p key={note.id} className="mt-1 text-sm font-extrabold text-ink">
                          🍊 {note.title} <span className="font-semibold text-brown">— read it in Letters from {people.hisRole}.</span>
                        </p>
                      ))}
                    </div>
                  )}

                  {result.notes.length > 0 && (
                    <div className="mt-3 rounded-2xl border border-brown/15 bg-cream/70 p-3 text-left">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-brown">Little notes from this round</p>
                      <ul className="mt-1.5 space-y-1.5">
                        {result.notes.map((note, index) => (
                          <li key={`${note}-${index}`} className="flex items-start gap-1.5 text-xs font-bold leading-snug text-ink">
                            <span className="text-tangerine" aria-hidden="true">•</span>
                            <span>{note}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-4 flex flex-col gap-2">
                    <button type="button" onClick={start} className="btn-primary w-full" autoFocus>
                      Play again 🍊
                    </button>
                    <Link to="/village" className="btn-secondary w-full">
                      Back to our village
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Legend + controls */}
      <div className="mt-4 grid gap-3 sm:grid-cols-[1.35fr_0.65fr]">
        <section className="paper-card rounded-[1.5rem] p-4" aria-label="What falls in the garden">
          <h2 className="font-display text-lg font-extrabold">What falls from the trees</h2>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs font-bold text-brown sm:grid-cols-3">
            {ITEM_LEGEND.map((item) => (
              <li key={item.type} className="flex items-center gap-1.5">
                <span aria-hidden="true">{LEGEND_ICONS[item.type]}</span>
                <span className="text-ink">{item.label}</span>
                <span className="text-brown/80">· {item.note}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="paper-card rounded-[1.5rem] p-4" aria-label="Controls">
          <h2 className="font-display text-lg font-extrabold">How to move</h2>
          <ul id="garden-controls" className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
            <li><span className="text-ink">Keyboard:</span> ← → or A / D. P or Esc pauses.</li>
            <li><span className="text-ink">Mouse:</span> move over the garden to guide the basket.</li>
            <li><span className="text-ink">Touch:</span> drag left or right anywhere in the garden.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

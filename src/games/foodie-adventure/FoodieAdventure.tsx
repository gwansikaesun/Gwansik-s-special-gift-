import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { FoodId } from '../../types';
import { personalConfig } from '../../config/personal';
import { gameCopy } from '../../config/messages';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { useCanvasSurface } from '../../hooks/useCanvasSurface';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';
import { Glyph } from '../../components/illustrations/Glyphs';
import { FoodArt } from '../../components/illustrations/FoodArt';
import { FOOD_IDS_LIST, FOOD_LABELS, loadFoodSprites } from './foodSprites';
import { renderFoodie, type FoodieSprites } from './draw';
import {
  COMBO_WINDOW_SECONDS,
  FOODIE_LANES,
  SCENE_NAMES,
  createFoodieRuntime,
  getFoodieMultiplier,
  resetFoodieRuntime,
  updateFoodie,
  type FoodieCollectKind,
  type FoodieHooks,
  type FoodiePhase,
  type FoodieRuntime,
} from './engine';

interface HudState {
  score: number;
  best: number;
  lives: number;
  combo: number;
  multiplier: number;
  love: number;
  slow: number;
  magnet: number;
  relaxed: boolean;
  scene: number;
}

interface Whisper {
  id: number;
  text: string;
  tone: 'info' | 'golden' | 'warn' | 'win' | 'love';
}

interface GameResult {
  score: number;
  best: number;
  newHighScore: boolean;
  lovePointsEarned: number;
  foods: number;
  maxCombo: number;
  krishnaLove: number;
  relaxed: boolean;
  newFoods: FoodId[];
  notes: string[];
  endMessage: string;
}

type Mode = 'classic' | 'relaxed';

const whisperToneClasses: Record<Whisper['tone'], string> = {
  info: 'border-brown/15 bg-cream/95 text-ink',
  golden: 'border-tangerine/60 bg-[#FFF0D4] text-ink',
  warn: 'border-burnt/40 bg-[#FBE7D5] text-ink',
  win: 'border-forest/25 bg-[#EEF3E7] text-ink',
  love: 'border-rose/70 bg-[#FBEAE8] text-ink',
};

const initialHud = (best: number): HudState => ({
  score: 0,
  best,
  lives: 3,
  combo: 0,
  multiplier: 1,
  love: 0,
  slow: 0,
  magnet: 0,
  relaxed: false,
  scene: 0,
});

export default function FoodieAdventure() {
  const { state, recordFoodie } = useProgress();
  const { playSfx } = useAudio();
  const { canvasRef, sizeRef } = useCanvasSurface();
  const foodie = gameCopy.foodie;
  const people = personalConfig.people;

  const rtRef = useRef<FoodieRuntime>(createFoodieRuntime());
  const spritesRef = useRef<FoodieSprites>({});
  const progressRef = useRef(state);
  progressRef.current = state;
  const bestAtStartRef = useRef(state.highScores.foodie);
  const accessoryRef = useRef<string | null>(state.equippedAccessory);
  accessoryRef.current = state.equippedAccessory;

  const [mode, setMode] = useState<Mode>('classic');
  const modeRef = useRef<Mode>('classic');
  const [phase, setPhase] = useState<FoodiePhase>('ready');
  const phaseRef = useRef<FoodiePhase>('ready');
  const [hud, setHud] = useState<HudState>(() => initialHud(state.highScores.foodie));
  const [whisper, setWhisper] = useState<Whisper | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const endedRef = useRef(false);
  const controlsRef = useRef<{
    start: (relaxed: boolean) => void;
    togglePause: () => void;
    finish: () => void;
    resetReady: () => void;
    move: (direction: -1 | 1) => void;
  } | null>(null);
  const swipeRef = useRef<{ pointerId: number; startX: number; startY: number; startTime: number; moved: boolean } | null>(null);

  const setPhaseBoth = useCallback((next: FoodiePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  // Load original food sprites once; the canvas shows a simple fallback until they arrive.
  useEffect(() => {
    let cancelled = false;
    void loadFoodSprites().then((sprites) => {
      if (!cancelled) spritesRef.current = sprites;
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const moveLane = useCallback(
    (direction: -1 | 1) => {
      if (phaseRef.current !== 'running') return;
      const rt = rtRef.current;
      const next = Math.max(0, Math.min(FOODIE_LANES - 1, rt.player.targetLane + direction));
      if (next !== rt.player.targetLane) {
        rt.player.targetLane = next;
      }
    },
    [],
  );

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
    let krishnaMessageIndex = 0;
    let comboMessageIndex = 0;

    const pushWhisper = (text: string, tone: Whisper['tone'] = 'info') => {
      if (!text) return;
      if (!rt.notes.includes(text)) rt.notes.push(text);
      const last = whisperQueue[whisperQueue.length - 1];
      if (last && last.text === text) return;
      whisperQueue.push({ text, tone });
      if (whisperQueue.length > 12) whisperQueue.shift();
    };

    const publishHud = () => {
      setHud({
        score: rt.score,
        best: Math.max(bestAtStartRef.current, rt.score),
        lives: rt.lives,
        combo: rt.combo,
        multiplier: getFoodieMultiplier(rt.combo),
        love: Math.ceil(rt.loveTime),
        slow: Math.ceil(rt.slowTime),
        magnet: Math.ceil(rt.magnetTime),
        relaxed: rt.relaxed,
        scene: rt.sceneIndex,
      });
    };

    const pumpWhispers = (nowMs: number) => {
      if (phaseRef.current !== 'running' && phaseRef.current !== 'paused') {
        if (whisperShown) {
          whisperShown = false;
          setWhisper(null);
        }
        return;
      }
      if (phaseRef.current === 'paused') return;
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

      const previousCounts = progressRef.current.stats.foodie.foodCounts;
      const newFoods = (Object.keys(rt.foodCounts) as FoodId[]).filter(
        (foodId) => (rt.foodCounts[foodId] ?? 0) > 0 && (previousCounts[foodId] ?? 0) === 0,
      );

      const payload = {
        score: rt.score,
        foods: rt.foods,
        maxCombo: rt.maxCombo,
        krishnaLove: rt.krishnaLove,
        relaxed: rt.relaxed,
        foodCounts: { ...rt.foodCounts },
      };
      const summary = recordFoodie(payload);
      const endMessage =
        foodie.gameOverMessages[Math.floor(Math.random() * Math.max(1, foodie.gameOverMessages.length))] ??
        'Semma played, yen foodie madam. 🤍';

      setResult({
        ...payload,
        best: summary.newHighScore ? rt.score : bestAtStartRef.current,
        newHighScore: summary.newHighScore,
        lovePointsEarned: summary.lovePointsEarned,
        newFoods,
        notes: [...rt.notes],
        endMessage,
      });
      setWhisper(null);
      whisperQueue = [];
      setHud({
        score: rt.score,
        best: Math.max(bestAtStartRef.current, rt.score),
        lives: rt.lives,
        combo: rt.combo,
        multiplier: getFoodieMultiplier(rt.combo),
        love: 0,
        slow: 0,
        magnet: 0,
        relaxed: rt.relaxed,
        scene: rt.sceneIndex,
      });
      if (summary.newHighScore) setBurstKey((key) => key + 1);
      playSfx(summary.newHighScore ? 'levelup' : 'soft');
    };

    const hooks: FoodieHooks = {
      onCollect: (kind: FoodieCollectKind, _points: number, _combo: number, foodId?: FoodId) => {
        if (kind === 'food') {
          playSfx(rt.loveTime > 0 ? 'golden' : 'catch');
          if (foodId) {
            const wasOwnedBefore = (progressRef.current.stats.foodie.foodCounts[foodId] ?? 0) > 0;
            if (!wasOwnedBefore && rt.foodCounts[foodId] === 1) {
              pushWhisper(`New foodie find: ${FOOD_LABELS[foodId]}! It is on your shelf now.`, 'golden');
            }
          }
          if (rt.combo >= rt.comboMilestone) {
            playSfx('combo');
            const messages = foodie.comboMessages;
            if (messages.length > 0) {
              pushWhisper(messages[comboMessageIndex % messages.length], 'win');
            }
            comboMessageIndex += 1;
            rt.comboMilestone += 10;
          }
        } else if (kind === 'krishna') {
          playSfx('heart');
          const messages = foodie.krishnaLoveMessages;
          if (messages.length > 0) {
            pushWhisper(messages[krishnaMessageIndex % messages.length], 'love');
          }
          krishnaMessageIndex += 1;
        } else if (kind === 'chill') {
          playSfx('soft');
          pushWhisper('Chill mode on! Everything slows down for a few seconds. 🍦', 'info');
        } else if (kind === 'magnet') {
          playSfx('golden');
          pushWhisper('Foodie magnet on! Snacks will fly straight to you. 🧲', 'golden');
        }
        publishHud();
      },
      onHit: (outcome, kind) => {
        if (outcome === 'shield') {
          playSfx('magic');
          pushWhisper("Krishna's love is protecting you right now. 🤍", 'love');
        } else if (outcome === 'relaxed') {
          playSfx('soft');
          pushWhisper(
            kind === 'puddle'
              ? 'Oops, a little puddle. No rush, keep going at your pace. 🤍'
              : 'Oops, a little crate. No hurry, yen Pavii. 🤍',
            'info',
          );
        } else {
          playSfx('hurt');
          if (rt.lives > 0) {
            pushWhisper(
              rt.lives === 1
                ? 'One heart left, yen Pavii. Konjam careful ah, naan paathukuren. 🤍'
                : 'Aiyo, careful ah yen kothamallii. 🤍',
              'warn',
            );
          }
        }
        publishHud();
      },
      onGameOver: () => {
        endRound();
      },
      onSceneChange: (sceneIndex) => {
        if (sceneIndex === 0) return;
        pushWhisper(`Next stop: ${SCENE_NAMES[sceneIndex]}!`, 'info');
      },
    };

    const startRound = (relaxed: boolean) => {
      resetFoodieRuntime(rt, relaxed);
      endedRef.current = false;
      whisperQueue = [];
      whisperUntil = 0;
      whisperShown = false;
      krishnaMessageIndex = 0;
      comboMessageIndex = 0;
      setWhisper(null);
      setResult(null);
      setBurstKey(0);
      bestAtStartRef.current = relaxed ? progressRef.current.highScores.foodieRelaxed : progressRef.current.highScores.foodie;
      modeRef.current = relaxed ? 'relaxed' : 'classic';
      setMode(relaxed ? 'relaxed' : 'classic');
      setHud(initialHud(bestAtStartRef.current));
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

    const finish = () => {
      if (phaseRef.current !== 'running' && phaseRef.current !== 'paused') return;
      endRound();
    };

    const resetReady = () => {
      endedRef.current = false;
      whisperQueue = [];
      whisperUntil = 0;
      whisperShown = false;
      resetFoodieRuntime(rt, false);
      setWhisper(null);
      setResult(null);
      setBurstKey(0);
      setHud(initialHud(progressRef.current.highScores.foodie));
      setPhaseBoth('ready');
      playSfx('click');
    };

    controlsRef.current = { start: startRound, togglePause, finish, resetReady, move: moveLane };

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target.closest('input, textarea, select, [contenteditable="true"]')) return;
        const interactive = target.closest('button, a, [role="dialog"]');
        // Keyboard arrows steer the runner even while a game button has focus,
        // unless focus is on something outside the game shell (for example Krishna's panel).
        if (interactive && !target.closest('.game-shell')) return;
      }
      const key = event.key;
      const isLeft = key === 'ArrowLeft' || key === 'a' || key === 'A';
      const isRight = key === 'ArrowRight' || key === 'd' || key === 'D';
      if (isLeft || isRight) {
        if (phaseRef.current !== 'running') return;
        event.preventDefault();
        moveLane(isLeft ? -1 : 1);
        return;
      }
      if (key === 'p' || key === 'P' || key === 'Escape') {
        if (phaseRef.current !== 'running' && phaseRef.current !== 'paused') return;
        if (target instanceof HTMLElement && target.closest('button, a, input, textarea, select')) {
          if (key !== 'Escape') return;
        }
        event.preventDefault();
        togglePause();
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden && phaseRef.current === 'running') {
        phaseRef.current = 'paused';
        setPhase('paused');
        swipeRef.current = null;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const { width: W, height: H, dpr } = sizeRef.current;
      if (W < 2 || H < 2) return;

      if (phaseRef.current === 'running') {
        updateFoodie(rt, dt, W, H, hooks);
      } else if (phaseRef.current !== 'paused') {
        rt.time += dt;
      }

      pumpWhispers(now);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFoodie(ctx, rt, W, H, spritesRef.current, accessoryRef.current);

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
      document.removeEventListener('visibilitychange', onVisibilityChange);
      swipeRef.current = null;
    };
  }, [canvasRef, foodie, moveLane, playSfx, recordFoodie, setPhaseBoth, sizeRef]);

  // Swipe or drag horizontally on the canvas to change lanes.
  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    swipeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      moved: false,
    };
    if (event.pointerType !== 'mouse') {
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Capture is a nice-to-have; swiping inside the canvas still works.
      }
      event.preventDefault();
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (phaseRef.current !== 'running') return;
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    const threshold = 16;
    if (Math.abs(dx) >= threshold && Math.abs(dx) > Math.abs(dy) * 0.95) {
      controlsRef.current?.move(dx > 0 ? 1 : -1);
      swipe.moved = true;
      // Allow another swipe inside the same drag if the finger keeps moving.
      swipe.startX = event.clientX;
      swipe.startY = event.clientY;
      swipe.startTime = performance.now();
    }
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    swipeRef.current = null;
    // A quick tap on the left or right half also changes lanes (great for thumbs).
    if (phaseRef.current === 'running' && !swipe.moved && performance.now() - swipe.startTime < 320) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width > 0) {
        const tapX = event.clientX - rect.left;
        controlsRef.current?.move(tapX < rect.width / 2 ? -1 : 1);
      }
    }
  };

  const start = (relaxed: boolean) => controlsRef.current?.start(relaxed);
  const togglePause = () => controlsRef.current?.togglePause();
  const finish = () => controlsRef.current?.finish();
  const resetReady = () => controlsRef.current?.resetReady();
  const move = (direction: -1 | 1) => controlsRef.current?.move(direction);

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

  const selectedBest = mode === 'relaxed' ? state.highScores.foodieRelaxed : state.highScores.foodie;
  const ownedCounts = state.stats.foodie.foodCounts;
  const ownedFoods = FOOD_IDS_LIST.filter((foodId) => (ownedCounts[foodId] ?? 0) > 0).length;

  return (
    <div>
      <div className={active ? 'fixed inset-0 z-[80] flex flex-col bg-[#2e2015]' : 'game-shell'}>
        <div
          className={
            active
              ? 'relative min-h-0 w-full flex-1 overflow-hidden'
              : 'relative h-[clamp(390px,63dvh,640px)] w-full sm:h-[clamp(470px,66dvh,660px)]'
          }
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full touch-none select-none"
            aria-label={`Foodie Adventure game. Pavii runs in three lanes. Move with the left and right arrow keys, A and D, swipe on the screen, or use the left and right buttons below the game.`}
            aria-describedby="foodie-controls"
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
                  <Glyph name="food" className="h-4 w-4" /> {hud.score}
                </span>
                <span className="rounded-full border border-brown/15 bg-cream/90 px-2.5 py-1.5 text-xs font-extrabold text-brown shadow-soft">
                  Best {hud.best}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {hud.relaxed ? (
                  <span className="inline-flex items-center rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1.5 text-[11px] font-extrabold text-brown shadow-soft">
                    Relaxed · no lives
                  </span>
                ) : (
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
                )}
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
              <span className="rounded-full bg-cream/80 px-2.5 py-1 text-brown">{SCENE_NAMES[hud.scene]}</span>
              {hud.combo > 1 && (
                <span className="rounded-full bg-[#FCE7CA] px-2.5 py-1 text-ink">
                  Combo {hud.combo} · x{hud.multiplier} points
                </span>
              )}
              {hud.love > 0 && (
                <span className="rounded-full bg-[#FBEAE8] px-2.5 py-1 text-[#A9554D] shadow-soft">
                  💗 Krishna&apos;s Love · {hud.love}s
                </span>
              )}
              {hud.slow > 0 && (
                <span className="rounded-full bg-[#E6F1F6] px-2.5 py-1 text-[#467389] shadow-soft">
                  🍦 Chill · {hud.slow}s
                </span>
              )}
              {hud.magnet > 0 && (
                <span className="rounded-full bg-[#FFF0C9] px-2.5 py-1 text-burnt shadow-soft">
                  🧲 Magnet · {hud.magnet}s
                </span>
              )}
              {hud.relaxed && phase === 'running' && (
                <button
                  type="button"
                  onClick={finish}
                  className="pointer-events-auto min-h-[32px] rounded-full border border-brown/20 bg-cream/95 px-3 py-1 text-[11px] font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95"
                >
                  Finish round
                </button>
              )}
            </div>

            <div className="flex min-h-[0px] justify-center">
              <AnimatePresence mode="wait">
                {whisper && phase === 'running' && (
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
                    <Glyph name="food" className="h-9 w-9" />
                  </div>
                  <p className="mt-1.5 font-hand text-2xl leading-none text-burnt">{foodie.startMessages[0]}</p>
                  <h2 className="mt-1 font-display text-[1.5rem] font-extrabold leading-tight sm:text-2xl">
                    Ready to run, yen {people.nicknames.pavii}?
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">
                    Three lanes, twelve cute snacks, and Krishna&apos;s Love waiting somewhere in between. Dodge the
                    puddles and crates, and collect everything tasty.
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose a game mode">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'classic'}
                      onClick={() => setMode('classic')}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'classic'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Classic</span>
                      <span className="block text-[11px] font-bold opacity-80">3 lives · faster</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'relaxed'}
                      onClick={() => setMode('relaxed')}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'relaxed'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Relaxed</span>
                      <span className="block text-[11px] font-bold opacity-80">No lives · slower</span>
                    </button>
                  </div>

                  <p className="mt-2.5 text-[11px] font-bold leading-relaxed text-brown/85">
                    Swipe left or right on the lanes, use ← → or A / D, or tap the arrow buttons below. P pauses.
                  </p>

                  <button type="button" onClick={() => start(mode === 'relaxed')} className="btn-primary mt-3 w-full" autoFocus>
                    Start the snack run
                  </button>
                  {selectedBest > 0 && (
                    <p className="mt-2 text-[11px] font-extrabold text-brown/80">
                      {mode === 'relaxed' ? 'Relaxed best' : 'Personal best'}: {selectedBest}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Paused */}
          {phase === 'paused' && (
            <div
              className="absolute inset-0 z-30 flex items-center justify-center overflow-y-auto bg-[#2e2015]/40 p-3 backdrop-blur-[2px] [touch-action:pan-y]"
              role="dialog"
              aria-modal="true"
              aria-label="Game paused"
            >
              <div className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream" aria-hidden="true">
                  <Glyph name="tangerine" className="h-9 w-9" />
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold">Snack break?</h2>
                <p className="mt-1 text-sm font-semibold text-brown">No rush. The snacks will wait for you.</p>
                <div className="mt-4 flex flex-col gap-2">
                  <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                    Resume running
                  </button>
                  <button type="button" onClick={() => start(modeRef.current === 'relaxed')} className="btn-secondary w-full">
                    Restart round
                  </button>
                  {modeRef.current === 'relaxed' ? (
                    <button type="button" onClick={finish} className="btn-secondary w-full">
                      Finish round &amp; see results
                    </button>
                  ) : null}
                  <button type="button" onClick={resetReady} className="min-h-[44px] rounded-full px-4 py-2 text-xs font-extrabold text-brown underline decoration-brown/40 underline-offset-4 transition hover:text-ink">
                    Change mode
                  </button>
                  <Link to="/village" className="btn-ghost w-full" onClick={() => playSfx('click')}>
                    Exit to the village
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Round result */}
          {phase === 'over' && result && (
            <div
              className="absolute inset-0 z-30 overflow-y-auto overscroll-contain bg-[#2e2015]/50 p-3 backdrop-blur-[2px] [touch-action:pan-y]"
              role="dialog"
              aria-modal="true"
              aria-label="Round results"
            >
              <div className="flex min-h-full items-center justify-center py-1">
                <motion.div
                  initial={{ opacity: 0, y: 14, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="paper-card relative w-full max-w-md rounded-[1.6rem] p-4 text-center shadow-lift sm:p-5"
                >
                  <p className="font-hand text-2xl leading-none text-burnt">
                    {result.newHighScore
                      ? 'New personal best!'
                      : result.relaxed
                        ? 'Relaxed round complete'
                        : 'Round complete'}
                  </p>
                  <h2 className="mt-1 font-display text-[1.65rem] font-extrabold leading-tight sm:text-2xl">
                    {result.newHighScore
                      ? `Semma speed, yen ${people.nicknames.pavii}!`
                      : result.relaxed
                        ? 'That was a cozy little run.'
                        : `Sweet run, yen ${people.nicknames.pavii}!`}
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">{result.endMessage}</p>

                  <div className="mt-3 flex items-end justify-center gap-2">
                    <span className="font-display text-5xl font-extrabold leading-none text-ink sm:text-6xl">{result.score}</span>
                    <span className="pb-1 text-xs font-extrabold uppercase tracking-wider text-brown">points</span>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px] font-extrabold text-brown">
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">
                      {result.relaxed ? 'Relaxed best' : 'Best'} {result.best}
                    </span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Foods {result.foods}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Combo {result.maxCombo}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Krishna&apos;s Love {result.krishnaLove}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">
                      {result.relaxed ? 'Relaxed mode' : 'Classic mode'}
                    </span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">LP +{result.lovePointsEarned}</span>
                  </div>

                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-sm font-extrabold text-ink">
                    <Glyph name="heart" className="h-4 w-4" /> +{result.lovePointsEarned} Love Points
                  </p>

                  {result.newFoods.length > 0 && (
                    <div className="mt-3 rounded-2xl border border-tangerine/40 bg-[#FFF2DA] p-3">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-burnt">New in your foodie collection</p>
                      <div className="mt-2 flex flex-wrap justify-center gap-2">
                        {result.newFoods.map((foodId) => (
                          <span key={foodId} className="inline-flex items-center gap-1 rounded-full bg-cream/90 py-1 pl-1.5 pr-2.5 text-xs font-extrabold text-ink">
                            <FoodArt id={foodId} className="h-7 w-7" />
                            {FOOD_LABELS[foodId]}
                          </span>
                        ))}
                      </div>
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
                    <button type="button" onClick={() => start(result.relaxed)} className="btn-primary w-full" autoFocus>
                      Play again
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={resetReady} className="btn-secondary w-full px-3">
                        Change mode
                      </button>
                      <Link to="/village" className="btn-secondary w-full px-3">
                        Back to our village
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Touch / click lane buttons */}
      <div className="mt-3 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => move(-1)}
          disabled={phase !== 'running'}
          className="btn-secondary min-h-[48px] flex-1 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45 sm:max-w-[180px]"
          aria-label="Move one lane left"
        >
          ◀ Left lane
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          disabled={phase !== 'running'}
          className="btn-secondary min-h-[48px] flex-1 px-4 text-sm disabled:cursor-not-allowed disabled:opacity-45 sm:max-w-[180px]"
          aria-label="Move one lane right"
        >
          Right lane ▶
        </button>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[1.35fr_0.65fr]">
        <section className="paper-card rounded-[1.5rem] p-4" aria-label="Pavii's foodie collection">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <h2 className="font-display text-lg font-extrabold">Pavii&apos;s foodie collection</h2>
            <span className="text-[11px] font-extrabold text-brown/85">
              {ownedFoods} of {FOOD_IDS_LIST.length} found
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
            Collect a snack in the game and it stays on your shelf. Your collection is saved automatically.
          </p>
          <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {FOOD_IDS_LIST.map((foodId) => {
              const count = ownedCounts[foodId] ?? 0;
              const owned = count > 0;
              return (
                <li
                  key={foodId}
                  className={`relative flex flex-col items-center rounded-2xl border px-2 pb-2 pt-2.5 text-center ${
                    owned ? 'border-tangerine/35 bg-[#FFF6E7]' : 'border-brown/10 bg-cream/50'
                  }`}
                  title={owned ? `${FOOD_LABELS[foodId]} — collected ${count} ${count === 1 ? 'time' : 'times'}` : `${FOOD_LABELS[foodId]} — not found yet`}
                >
                  <FoodArt
                    id={foodId}
                    className={`h-12 w-12 ${owned ? '' : 'opacity-40 grayscale'}`}
                    title={owned ? FOOD_LABELS[foodId] : undefined}
                  />
                  <span className={`mt-1 text-[11px] font-extrabold leading-tight ${owned ? 'text-ink' : 'text-brown/65'}`}>
                    {FOOD_LABELS[foodId]}
                  </span>
                  <span className="mt-0.5 text-[10px] font-bold text-brown/75">
                    {owned ? `× ${count}` : 'Not found yet'}
                  </span>
                  {!owned && (
                    <span className="absolute right-1.5 top-1.5 text-[11px] font-extrabold text-brown/40" aria-hidden="true">
                      ?
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="paper-card rounded-[1.5rem] p-4" aria-label="Foodie Adventure controls and power-ups">
          <h2 className="font-display text-lg font-extrabold">How to run</h2>
          <ul id="foodie-controls" className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
            <li><span className="text-ink">Keyboard:</span> ← → or A / D to switch lanes. P or Esc pauses.</li>
            <li><span className="text-ink">Touch:</span> swipe left or right on the lanes, or tap the lane buttons above this card.</li>
            <li><span className="text-ink">Mouse:</span> drag left or right across the lanes.</li>
          </ul>
          <h3 className="mt-3 font-display text-base font-extrabold">On the road</h3>
          <ul className="mt-1.5 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
            <li><span className="text-ink">💗 Krishna&apos;s Love:</span> double points and a love shield for {Math.round(10)}s.</li>
            <li><span className="text-ink">🍦 Chill cone:</span> slows the road for a few seconds.</li>
            <li><span className="text-ink">🧲 Foodie magnet:</span> nearby snacks fly toward Pavii.</li>
            <li><span className="text-ink">💧 Puddle or 📦 crate:</span> costs a heart in Classic; just a tiny bump in Relaxed.</li>
            <li><span className="text-ink">Combo:</span> keep collecting within {COMBO_WINDOW_SECONDS}s of each other for up to ×5 points.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { AddIn, CupId, DrinkId, EggId } from '../../types';
import { personalConfig } from '../../config/personal';
import { eggMessages, gameCopy } from '../../config/messages';
import { challengeProgress, getDailyChallenges } from '../../config/cafeChallenges';
import { formatClock, toDateKey } from '../../utils/date';
import { freshDailyCafe } from '../../utils/progress';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';
import { Glyph } from '../../components/illustrations/Glyphs';
import { CafeScene } from './CafeScene';
import { BiscuitArt, CafeAvatar, CupArt, type AvatarMood } from './CafeArt';
import {
  ADDIN_EMOJI,
  ADDIN_LABELS,
  ADDIN_ORDER,
  CAFE_DECOR,
  CUP_OPTIONS,
  DRINK_LABELS,
  KRISHNA_BONUS,
  SHIFT_SECONDS,
  addInListText,
  allowedAddIns,
  createCafeOrder,
  cupLabel,
  emptyPrepared,
  emptyShiftStats,
  evaluateOrder,
  isPreparedReadyToServe,
  pickRemark,
  qualityLabel,
  snacksListText,
  sortAddIns,
  type CafeMode,
  type CafeOrder,
  type CafePhase,
  type OrderQuality,
  type PreparedOrder,
  type ShiftStats,
  type ShiftSummary,
} from './logic';

interface FeedbackState {
  order: CafeOrder;
  quality: OrderQuality;
  satisfaction: number;
  earned: number;
  completedChallenges: { id: string; label: string; reward: number; icon: string }[];
  remark: string;
  mood: AvatarMood;
}

interface EggNote {
  eggId: EggId;
  text: string;
  isNew: boolean;
}

const AUTO_NEXT_MS = 3400;
const POUR_MS = 1150;

const QUALITY_BADGE: Record<OrderQuality, string> = {
  perfect: 'bg-[#DCEBCB] text-forest',
  partial: 'bg-[#FCE7CA] text-burnt',
  wrong: 'bg-[#F6DCD7] text-[#8F4438]',
};

export default function RoyalCafe() {
  const { state, recordCafeOrder, recordCafeShift, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const cafe = gameCopy.cafe;
  const people = personalConfig.people;

  const today = toDateKey();
  const dailyChallenges = useMemo(() => getDailyChallenges(today), [today]);
  const daily = state.stats.cafe.daily.date === today ? state.stats.cafe.daily : freshDailyCafe(today);
  const unlockedDecor = CAFE_DECOR.filter((item) => state.lovePoints >= item.unlockLp).map((item) => item.id);

  const progressRef = useRef(state);
  progressRef.current = state;

  const [phase, setPhase] = useState<CafePhase>('ready');
  const phaseRef = useRef<CafePhase>('ready');
  const [mode, setMode] = useState<CafeMode>('timed');
  const modeRef = useRef<CafeMode>('timed');
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [timeLeft, setTimeLeft] = useState(SHIFT_SECONDS);
  const [order, setOrder] = useState<CafeOrder | null>(null);
  const [prepared, setPrepared] = useState<PreparedOrder>(emptyPrepared);
  const preparedRef = useRef<PreparedOrder>(prepared);
  preparedRef.current = prepared;
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const feedbackRef = useRef<FeedbackState | null>(null);
  feedbackRef.current = feedback;
  const [shift, setShift] = useState<ShiftStats>(emptyShiftStats);
  const shiftRef = useRef<ShiftStats>(shift);
  shiftRef.current = shift;
  const [summary, setSummary] = useState<ShiftSummary | null>(null);
  const [usualSpotOpen, setUsualSpotOpen] = useState(false);
  const usualSpotOpenRef = useRef(false);
  usualSpotOpenRef.current = usualSpotOpen;
  const [eggNote, setEggNote] = useState<EggNote | null>(null);
  const [cupTaps, setCupTaps] = useState<string[]>([]);
  const [burstKey, setBurstKey] = useState(0);

  const baselineOrdersRef = useRef(0);
  const lastCustomerRef = useRef<string | null>(null);
  const krishnaIndexRef = useRef(0);
  const lastRemarkRef = useRef<string | undefined>(undefined);
  const pourTimerRef = useRef<number | null>(null);
  const autoNextRef = useRef<number | null>(null);
  const endShiftRef = useRef<() => void>(() => undefined);

  phaseRef.current = phase;
  pausedRef.current = paused;

  const applyMode = (next: CafeMode) => {
    modeRef.current = next;
    setMode(next);
  };

  const clearPourTimer = () => {
    if (pourTimerRef.current !== null) {
      window.clearTimeout(pourTimerRef.current);
      pourTimerRef.current = null;
    }
    setPrepared((prev) => (prev.pouring ? { ...prev, pouring: false } : prev));
  };

  const cancelAutoNext = () => {
    if (autoNextRef.current !== null) {
      window.clearTimeout(autoNextRef.current);
      autoNextRef.current = null;
    }
  };

  const commitShift = (next: ShiftStats) => {
    shiftRef.current = next;
    setShift(next);
  };

  const openNextOrder = () => {
    const built = createCafeOrder({
      shiftIndex: shiftRef.current.orders,
      totalOrdersBeforeShift: baselineOrdersRef.current,
      lastCustomerId: lastCustomerRef.current,
      krishnaOrderIndex: krishnaIndexRef.current,
      krishnaOrders: cafe.krishnaOrders,
    });
    krishnaIndexRef.current = built.krishnaOrderIndex;
    lastCustomerRef.current = built.order.customer.id;
    const fresh = emptyPrepared();
    preparedRef.current = fresh;
    setPrepared(fresh);
    setOrder(built.order);
  };

  const startShift = (selectedMode: CafeMode) => {
    clearPourTimer();
    cancelAutoNext();
    applyMode(selectedMode);
    phaseRef.current = 'playing';
    setPhase('playing');
    setPaused(false);
    setUsualSpotOpen(false);
    setEggNote(null);
    setCupTaps([]);
    setBurstKey(0);
    setFeedback(null);
    feedbackRef.current = null;
    setSummary(null);
    setTimeLeft(SHIFT_SECONDS);
    baselineOrdersRef.current = progressRef.current.stats.cafe.ordersServed;
    krishnaIndexRef.current = 0;
    lastCustomerRef.current = null;
    lastRemarkRef.current = undefined;
    const zero = emptyShiftStats();
    shiftRef.current = zero;
    setShift(zero);
    setOrder(null);
    const fresh = emptyPrepared();
    preparedRef.current = fresh;
    setPrepared(fresh);
    openNextOrder();
    playSfx('click');
  };

  const goReady = () => {
    clearPourTimer();
    cancelAutoNext();
    phaseRef.current = 'ready';
    setPhase('ready');
    setPaused(false);
    setUsualSpotOpen(false);
    setEggNote(null);
    setCupTaps([]);
    setBurstKey(0);
    setFeedback(null);
    feedbackRef.current = null;
    setSummary(null);
    setTimeLeft(SHIFT_SECONDS);
    const zero = emptyShiftStats();
    shiftRef.current = zero;
    setShift(zero);
    setOrder(null);
    const fresh = emptyPrepared();
    preparedRef.current = fresh;
    setPrepared(fresh);
    playSfx('click');
  };

  const advanceToNextCustomer = () => {
    if (phaseRef.current !== 'playing' || !feedbackRef.current) return;
    cancelAutoNext();
    setFeedback(null);
    feedbackRef.current = null;
    setBurstKey(0);
    playSfx('click');
    openNextOrder();
  };

  const endShift = () => {
    if (phaseRef.current !== 'playing') return;
    clearPourTimer();
    cancelAutoNext();
    phaseRef.current = 'summary';
    setPhase('summary');
    setPaused(false);
    setUsualSpotOpen(false);
    setEggNote(null);
    const stats = shiftRef.current;
    const bestResult = recordCafeShift({ lovePointsEarned: stats.lp, ordersServed: stats.orders });
    const messages = cafe.endMessages;
    const endMessage =
      messages.length > 0 ? messages[Math.floor(Math.random() * messages.length)] : 'Semma work, yen foodie madam. 🤍';
    setSummary({
      mode: modeRef.current,
      orders: stats.orders,
      perfect: stats.perfect,
      krishna: stats.krishna,
      lp: stats.lp,
      challenges: stats.challenges,
      newBest: bestResult.newBest,
      best: bestResult.best,
      endMessage,
    });
    setFeedback(null);
    feedbackRef.current = null;
    playSfx(stats.orders > 0 ? 'success' : 'soft');
  };
  endShiftRef.current = endShift;

  const togglePause = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    if (feedbackRef.current || preparedRef.current.pouring || usualSpotOpenRef.current) return;
    setPaused((prev) => !prev);
    playSfx('soft');
  }, [playSfx]);

  /* Shift countdown: pauses during feedback, pouring and pop-ups. */
  useEffect(() => {
    if (
      phase !== 'playing' ||
      mode !== 'timed' ||
      paused ||
      feedback !== null ||
      usualSpotOpen ||
      eggNote !== null ||
      prepared.pouring
    ) {
      return;
    }
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.8, Math.max(0, (now - last) / 1000));
      last = now;
      setTimeLeft((prev) => Math.max(0, prev - dt));
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, mode, paused, feedback, usualSpotOpen, eggNote, prepared.pouring]);

  useEffect(() => {
    if (phase === 'playing' && mode === 'timed' && timeLeft <= 0) {
      endShiftRef.current();
    }
  }, [phase, mode, timeLeft]);

  /* Lock page scrolling only during active gameplay. */
  useEffect(() => {
    if (phase !== 'playing') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  /* Keyboard: P pauses, Esc closes pop-ups or resumes. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;

      if (event.key === 'Escape') {
        if (usualSpotOpenRef.current) {
          usualSpotOpenRef.current = false;
          setUsualSpotOpen(false);
          playSfx('click');
          return;
        }
        if (pausedRef.current) {
          setPaused(false);
          playSfx('click');
        }
        return;
      }
      if (event.key === 'p' || event.key === 'P') {
        if (target instanceof HTMLElement && target.closest('[role="dialog"]')) return;
        togglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [playSfx, togglePause]);

  /* Pause when the tab is hidden. */
  useEffect(() => {
    const onVisibility = () => {
      if (
        document.hidden &&
        phaseRef.current === 'playing' &&
        !pausedRef.current &&
        !feedbackRef.current &&
        !preparedRef.current.pouring &&
        !usualSpotOpenRef.current
      ) {
        setPaused(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  /* Clean up timers on leave. */
  useEffect(
    () => () => {
      if (pourTimerRef.current !== null) window.clearTimeout(pourTimerRef.current);
      if (autoNextRef.current !== null) window.clearTimeout(autoNextRef.current);
    },
    [],
  );

  /* Café interactions */
  const openUsualSpot = () => {
    cancelAutoNext();
    usualSpotOpenRef.current = true;
    setUsualSpotOpen(true);
    playSfx('page');
  };

  const closeUsualSpot = () => {
    usualSpotOpenRef.current = false;
    setUsualSpotOpen(false);
    playSfx('click');
  };

  const handleTapCup = (cupId: string) => {
    if (cupTaps.includes(cupId)) return;
    const next = [...cupTaps, cupId];
    if (next.length >= 2) {
      setCupTaps([]);
      cancelAutoNext();
      const isNew = discoverEgg('coffee-cups');
      setEggNote({ eggId: 'coffee-cups', text: eggMessages['coffee-cups'], isNew });
      playSfx(isNew ? 'magic' : 'heart');
    } else {
      setCupTaps(next);
      playSfx('click');
    }
  };

  const handleTapSamosa = () => {
    cancelAutoNext();
    const isNew = discoverEgg('cafe-samosa');
    setEggNote({ eggId: 'cafe-samosa', text: eggMessages['cafe-samosa'], isNew });
    playSfx(isNew ? 'magic' : 'page');
  };

  const chooseCup = (cup: CupId) => {
    if (prepared.poured || prepared.pouring || feedback) return;
    if (prepared.cup === cup) return;
    setPrepared((prev) => ({ ...prev, cup }));
    playSfx('click');
  };

  const chooseDrink = (drink: DrinkId) => {
    if (prepared.poured || prepared.pouring || feedback) return;
    if (prepared.drink === drink) return;
    const allowed = allowedAddIns(drink);
    setPrepared((prev) => ({
      ...prev,
      drink,
      ingredients: sortAddIns(prev.ingredients.filter((item) => allowed.includes(item))),
    }));
    playSfx('click');
  };

  const toggleAddIn = (addIn: AddIn) => {
    if (prepared.poured || prepared.pouring || feedback || !prepared.drink) return;
    if (!allowedAddIns(prepared.drink).includes(addIn)) return;
    setPrepared((prev) => {
      const has = prev.ingredients.includes(addIn);
      return {
        ...prev,
        ingredients: sortAddIns(has ? prev.ingredients.filter((item) => item !== addIn) : [...prev.ingredients, addIn]),
      };
    });
    playSfx('click');
  };

  const startPour = () => {
    if (!prepared.cup || !prepared.drink || prepared.poured || prepared.pouring || feedback) return;
    if (pourTimerRef.current !== null) window.clearTimeout(pourTimerRef.current);
    setPrepared((prev) => ({ ...prev, pouring: true }));
    playSfx('pour');
    pourTimerRef.current = window.setTimeout(() => {
      pourTimerRef.current = null;
      setPrepared((prev) => (prev.pouring ? { ...prev, pouring: false, poured: true } : prev));
      playSfx('soft');
    }, POUR_MS);
  };

  const resetCup = () => {
    if (prepared.pouring || feedback) return;
    setPrepared((prev) => ({ ...emptyPrepared(), snacks: { ...prev.snacks } }));
    playSfx('page');
  };

  const changeSnack = (kind: 'samosa' | 'biscuit', delta: number) => {
    if (feedback) return;
    const current = prepared.snacks[kind];
    const next = Math.max(0, Math.min(3, current + delta));
    if (next === current) return;
    setPrepared((prev) => ({ ...prev, snacks: { ...prev.snacks, [kind]: next } }));
    playSfx('click');
  };

  const serveOrder = () => {
    if (phaseRef.current !== 'playing' || pausedRef.current || feedbackRef.current || !order) return;
    const p = preparedRef.current;
    if (!isPreparedReadyToServe(p) || !p.cup || !p.drink) return;

    const evaluation = evaluateOrder(order, p);
    const remark = pickRemark(order, evaluation.quality, cafe, lastRemarkRef.current);
    lastRemarkRef.current = remark;

    const result = recordCafeOrder({
      drink: p.drink,
      ingredients: sortAddIns(p.ingredients),
      snacks: { ...p.snacks },
      isKrishna: order.isKrishna,
      perfect: evaluation.perfect,
      partial: evaluation.partial,
      satisfaction: evaluation.satisfaction,
      baseLovePoints: evaluation.baseLovePoints,
    });

    const current = shiftRef.current;
    commitShift({
      orders: current.orders + 1,
      perfect: current.perfect + (evaluation.perfect ? 1 : 0),
      krishna: current.krishna + (order.isKrishna ? 1 : 0),
      lp: current.lp + result.lovePointsEarned,
      challenges: [...current.challenges, ...result.completedChallenges.map((challenge) => challenge.id)],
    });

    const mood: AvatarMood = order.isKrishna
      ? evaluation.perfect
        ? 'happy'
        : 'idle'
      : evaluation.quality === 'perfect'
        ? 'happy'
        : evaluation.quality === 'partial'
          ? 'neutral'
          : 'sad';

    const fb: FeedbackState = {
      order,
      quality: evaluation.quality,
      satisfaction: evaluation.satisfaction,
      earned: result.lovePointsEarned,
      completedChallenges: result.completedChallenges.map((challenge) => ({
        id: challenge.id,
        label: challenge.label,
        reward: challenge.reward,
        icon: challenge.icon,
      })),
      remark,
      mood,
    };
    feedbackRef.current = fb;
    setFeedback(fb);
    if (evaluation.perfect) setBurstKey((key) => key + 1);

    if (evaluation.perfect) playSfx('success');
    else if (order.isKrishna) playSfx('heart');
    else playSfx('serve');

    // Both modes move on to the next customer automatically.
    cancelAutoNext();
    autoNextRef.current = window.setTimeout(() => {
      autoNextRef.current = null;
      if (phaseRef.current === 'playing' && !pausedRef.current && feedbackRef.current && !usualSpotOpenRef.current) {
        setFeedback(null);
        feedbackRef.current = null;
        setBurstKey(0);
        openNextOrder();
      }
    }, AUTO_NEXT_MS);
  };

  /* Derived display values */
  const isLocked = prepared.poured || prepared.pouring;
  const addInsAllowed = allowedAddIns(prepared.drink);
  const readyToServe = isPreparedReadyToServe(prepared);
  const canPour = Boolean(prepared.cup && prepared.drink && !prepared.poured && !prepared.pouring && !feedback);
  const traySnacks = snacksListText(prepared.snacks);
  const traySummary = `Cup: ${prepared.cup ? cupLabel(prepared.cup) : '—'} · Drink: ${
    prepared.drink ? `${DRINK_LABELS[prepared.drink]}${prepared.poured ? ' (poured)' : ''}` : '—'
  } · Add-ins: ${prepared.ingredients.length > 0 ? addInListText(prepared.ingredients) : 'none'} · Snacks: ${traySnacks}`;

  let serveHelper = 'Everything is poured and ready. Serve it warm, with love. 🤍';
  if (!prepared.cup && !prepared.drink) serveHelper = 'Choose a cup and a drink to begin.';
  else if (!prepared.cup) serveHelper = 'Pick a cup for the drink.';
  else if (!prepared.drink) serveHelper = 'Choose coffee or tea.';
  else if (prepared.pouring) serveHelper = 'Pouring...';
  else if (!prepared.poured) serveHelper = 'Pour the drink when you are ready.';
  else if (!readyToServe) serveHelper = 'Your drink is almost ready.';

  const optionClass = (selected: boolean, disabled = false): string =>
    `flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-[11px] font-extrabold leading-tight transition ${
      selected
        ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft'
        : 'border-brown/15 bg-[#FFFDF7] text-brown hover:border-tangerine/60'
    } ${disabled ? 'cursor-not-allowed opacity-45 hover:border-brown/15' : 'active:scale-95'}`;

  const addInChipClass = (selected: boolean, disabled: boolean): string =>
    `flex min-h-[42px] items-center justify-center gap-1 rounded-xl border-2 px-1.5 py-1 text-[11px] font-extrabold leading-none transition ${
      selected
        ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft'
        : 'border-brown/15 bg-[#FFFDF7] text-brown hover:border-tangerine/60'
    } ${disabled ? 'cursor-not-allowed opacity-40 hover:border-brown/15' : 'active:scale-95'}`;

  const pourStatus = prepared.poured
    ? `${prepared.drink ? DRINK_LABELS[prepared.drink] : 'Drink'} is poured and warm.`
    : prepared.pouring
      ? 'Pouring...'
      : prepared.cup && prepared.drink
        ? `Ready to pour your ${DRINK_LABELS[prepared.drink].toLowerCase()}.`
        : 'Pick a cup and a drink, then pour here.';

  const orderTag = order?.isKrishna ? `your ${people.hisRole}, at the usual spot` : order?.customer.tag ?? '';
  const satisfactionHearts = feedback ? Math.round(feedback.satisfaction / 20) : 0;
  const playing = phase === 'playing';

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        {/* ───────────── Café frame ───────────── */}
        <div className="relative min-w-0 overflow-hidden rounded-[1.75rem] border-2 border-brown/20 bg-[#F9E7CD] shadow-lift">
          {/* Café header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brown/15 bg-[#FFF8EC] px-3 py-2.5 sm:px-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-brown/15 bg-[#FCE3C0]" aria-hidden="true">
                <Glyph name="coffee" className="h-7 w-7" />
              </span>
              <div>
                <p className="font-display text-base font-extrabold leading-none">Our Royal Café</p>
                <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wider text-brown/70">
                  a cozy fictional corner
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-xs font-extrabold text-brown shadow-soft">
              <Glyph name="heart" className="h-4 w-4" /> {state.lovePoints} Love Points
            </span>
          </div>

          {/* Café scene + ready screen (only outside active gameplay) */}
          {!playing && (
            <>
              <CafeScene
                unlockedDecor={unlockedDecor}
                cupTaps={cupTaps}
                onTapCup={handleTapCup}
                onTapSamosa={handleTapSamosa}
                onTapUsualSpot={openUsualSpot}
                usualSpotLabel={cafe.usualSpotLabel}
              />

              {/* Little secret note (Easter eggs) */}
              <AnimatePresence>
                {eggNote && (
                  <motion.div
                    key="egg-note"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden border-b border-tangerine/30 bg-[#FFF2DA]"
                  >
                    <div className="flex items-start gap-2 px-3 py-2.5 sm:px-4">
                      <span className="mt-0.5 text-base" aria-hidden="true">
                        ✨
                      </span>
                      <p className="flex-1 font-hand text-xl leading-snug text-ink" role="status">
                        {eggNote.text}
                        {eggNote.isNew && (
                          <span className="ml-2 align-middle font-sans text-[10px] font-extrabold uppercase tracking-wider text-burnt">
                            +5 Love Points
                          </span>
                        )}
                      </p>
                      <button
                        type="button"
                        onClick={() => setEggNote(null)}
                        className="btn-ghost min-h-[40px] shrink-0 px-2.5 py-1 text-xs"
                        aria-label="Close little secret message"
                      >
                        Close
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}

          <div className="bg-[#FFF8EC]">
            {/* ───────────── Ready to start ───────────── */}
            {phase === 'ready' && (
              <div className="p-3 sm:p-4">
                <div className="paper-card rounded-[1.5rem] p-4 sm:p-5">
                  <p className="font-hand text-2xl leading-none text-burnt">Your apron is waiting, madam. 🤍</p>
                  <h2 className="mt-1 font-display text-[1.6rem] font-extrabold leading-tight sm:text-2xl">
                    Ready for a shift, yen {people.nicknames.pavii}?
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">
                    Take orders from our cute fictional regulars, make their drink just right, plate the snacks, and
                    serve it with love. {people.hisName} may stop by for his usual.
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose a shift mode">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'timed'}
                      onClick={() => applyMode('timed')}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'timed'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Timed shift</span>
                      <span className="block text-[11px] font-bold opacity-80">3 minutes · timer pauses while you read</span>
                    </button>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={mode === 'relaxed'}
                      onClick={() => applyMode('relaxed')}
                      className={`rounded-2xl border-2 px-3 py-2 text-left transition active:scale-[0.98] ${
                        mode === 'relaxed'
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block text-sm font-extrabold">Relaxed shift</span>
                      <span className="block text-[11px] font-bold opacity-80">No timer · finish whenever you like</span>
                    </button>
                  </div>

                  <ol className="mt-3 grid grid-cols-3 gap-1.5 text-[11px] font-extrabold text-brown">
                    {['Pick cup & drink', 'Add add-ins', 'Pour', 'Add snacks', 'Serve', 'Next customer'].map((step, index) => (
                      <li key={step} className="flex items-center gap-1.5 rounded-xl border border-brown/10 bg-cream/60 px-2 py-1.5">
                        <span
                          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-tangerine text-[11px] font-extrabold text-ink"
                          aria-hidden="true"
                        >
                          {index + 1}
                        </span>
                        <span className="text-ink">{step}</span>
                      </li>
                    ))}
                  </ol>

                  <button type="button" onClick={() => startShift(mode)} className="btn-primary mt-3.5 w-full" autoFocus>
                    Start my shift ☕
                  </button>
                  {state.highScores.cafe > 0 && (
                    <p className="mt-2 text-[11px] font-extrabold text-brown/80">
                      Best shift: {state.highScores.cafe} Love Points
                    </p>
                  )}
                  <p className="mt-2 text-[11px] font-semibold leading-relaxed text-brown/75">
                    Everything you need for each order fits on one screen. A couple of little things in the café above can be tapped too.
                  </p>
                </div>
              </div>
            )}

            {/* ───────────── Shift summary (outside gameplay) ───────────── */}
            {phase === 'summary' && summary && (
              <div className="p-3 sm:p-4">
                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="paper-card rounded-[1.5rem] p-4 text-center sm:p-5"
                  role="region"
                  aria-label="Shift summary"
                >
                  <p className="font-hand text-2xl leading-none text-burnt">
                    {summary.newBest ? 'New best shift!' : summary.orders === 0 ? 'A quiet little shift' : 'Shift complete'}
                  </p>
                  <h2 className="mt-1 font-display text-[1.6rem] font-extrabold leading-tight sm:text-2xl">
                    {summary.orders > 0
                      ? `Semma work, yen ${people.nicknames.pavii}!`
                      : `The café is ready when you are, yen ${people.nicknames.pavii}.`}
                  </h2>
                  <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown sm:text-sm">{summary.endMessage}</p>

                  <div className="mt-3 flex items-end justify-center gap-2">
                    <span className="font-display text-5xl font-extrabold leading-none text-ink sm:text-6xl">{summary.lp}</span>
                    <span className="pb-1 text-xs font-extrabold uppercase tracking-wider text-brown">Love Points this shift</span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-1.5 text-[11px] font-extrabold text-brown sm:grid-cols-4">
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Orders {summary.orders}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Perfect {summary.perfect}</span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">
                      {people.hisName} served {summary.krishna}
                    </span>
                    <span className="rounded-xl border border-brown/15 bg-cream/80 px-2 py-1.5">Best shift {summary.best} LP</span>
                  </div>

                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-sm font-extrabold text-ink">
                    <Glyph name="heart" className="h-4 w-4" /> +{summary.lp} Love Points
                    <span className="text-[11px] font-bold text-brown">· {summary.mode === 'timed' ? 'Timed shift' : 'Relaxed shift'}</span>
                  </p>

                  {summary.challenges.length > 0 && (
                    <p className="mt-2 text-[11px] font-extrabold text-brown">
                      {summary.challenges.length} daily {summary.challenges.length === 1 ? 'challenge' : 'challenges'} completed this shift.
                    </p>
                  )}

                  <div className="mt-4 flex flex-col gap-2">
                    <button type="button" onClick={() => startShift(summary.mode)} className="btn-primary w-full" autoFocus>
                      Start another shift ☕
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" onClick={goReady} className="btn-secondary w-full px-3">
                        Change mode
                      </button>
                      <Link to="/village" className="btn-secondary w-full px-3">
                        Back to our village
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </div>
            )}
          </div>
        </div>

        {/* ───────────── Sidebar: daily challenges, makeover and tips (outside gameplay) ───────────── */}
        <aside className="min-w-0 space-y-3" aria-label="Café side notes">
          <section className="paper-card rounded-[1.5rem] p-4" aria-labelledby="cafe-daily-title">
            <h2 id="cafe-daily-title" className="font-display text-lg font-extrabold">
              Today&apos;s little challenges
            </h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
              Fresh every day. Orders served today: {daily.orders}.
            </p>
            <ul className="mt-2.5 space-y-2.5">
              {dailyChallenges.map((challenge) => {
                const progress = challengeProgress(challenge, daily);
                const done = daily.completed.includes(challenge.id) || progress >= challenge.target;
                const percent = Math.round((progress / challenge.target) * 100);
                return (
                  <li key={challenge.id}>
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-ink">
                      <span className="flex min-w-0 items-center gap-1.5">
                        <span aria-hidden="true">{challenge.icon}</span>
                        <span className="leading-tight">{challenge.label}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${done ? 'bg-[#DCEBCB] text-forest' : 'bg-cream text-burnt'}`}>
                        {done ? 'Done ✓' : `+${challenge.reward} LP`}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[10px] font-bold text-brown/75">{challenge.blurb}</p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div
                        className="h-2 flex-1 overflow-hidden rounded-full bg-brown/10"
                        role="progressbar"
                        aria-label={`${challenge.label}: ${progress} of ${challenge.target}`}
                        aria-valuemin={0}
                        aria-valuemax={challenge.target}
                        aria-valuenow={progress}
                      >
                        <div
                          className={`h-full rounded-full transition-[width] duration-500 ${done ? 'bg-olive' : 'bg-tangerine'}`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-[10px] font-extrabold text-brown">
                        {progress}/{challenge.target}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 text-[11px] font-semibold leading-snug text-brown/80">
              Challenges count what you make today, in any mode. Finished ones stay finished.
            </p>
          </section>

          <details className="paper-card rounded-[1.5rem] p-4" aria-labelledby="cafe-makeover-title">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
              <h2 id="cafe-makeover-title" className="font-display text-lg font-extrabold">
                Café makeover
              </h2>
              <span className="text-xs font-extrabold text-burnt">{unlockedDecor.length}/{CAFE_DECOR.length} ✨</span>
            </summary>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
              Little touches that quietly appear in the café as your Love Points grow.
            </p>
            <ul className="mt-2.5 space-y-1.5">
              {CAFE_DECOR.map((item) => {
                const unlocked = state.lovePoints >= item.unlockLp;
                return (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border px-2.5 py-2 ${
                      unlocked ? 'border-tangerine/40 bg-[#FFF2DA]' : 'border-brown/10 bg-cream/50'
                    }`}
                  >
                    <span className="flex min-w-0 items-start gap-1.5">
                      <span className="text-base leading-none" aria-hidden="true">
                        {item.icon}
                      </span>
                      <span className="min-w-0">
                        <span className={`block text-xs font-extrabold leading-tight ${unlocked ? 'text-ink' : 'text-brown/80'}`}>
                          {item.title}
                        </span>
                        <span className="block text-[10px] font-semibold leading-snug text-brown/75">{item.blurb}</span>
                      </span>
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        unlocked ? 'bg-tangerine/30 text-ink' : 'bg-brown/10 text-brown'
                      }`}
                    >
                      {unlocked ? 'In the café' : `${item.unlockLp} LP`}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-2.5 text-[11px] font-semibold leading-snug text-brown/80">
              Love Points come from every order. Nothing here costs money.
            </p>
          </details>

          <details className="paper-card rounded-[1.5rem] p-4" aria-labelledby="cafe-tips-title">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2">
              <h2 id="cafe-tips-title" className="font-display text-lg font-extrabold">
                How to make it just right
              </h2>
              <span className="text-xs font-extrabold text-burnt">Tips</span>
            </summary>
            <ul className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
              <li><span className="text-ink">Perfect order:</span> exact cup, drink, add-ins and snacks — +20 LP (+10 {people.hisName} bonus).</li>
              <li><span className="text-ink">Almost right:</span> right drink, something small different — +10 LP.</li>
              <li><span className="text-ink">Wrong order:</span> different drink — +5 LP, and the customer still leaves kindly.</li>
              <li><span className="text-ink">P</span> pauses the shift. <span className="text-ink">Esc</span> closes a pop-up or resumes.</li>
              <li>Coffee takes milk and sugar. Tea can also take cardamom and ginger.</li>
            </ul>
          </details>
        </aside>
      </div>

      {/* ───────────── Active gameplay: fixed, single-screen café stage ───────────── */}
      {playing && order && (
        <div
          className="fixed inset-0 z-[80] flex flex-col bg-[#F9E7CD]"
          role="region"
          aria-label="Royal Café gameplay"
        >
          {/* Compact HUD */}
          <div className="safe-top flex shrink-0 items-center justify-between gap-1.5 border-b border-brown/15 bg-[#FFF8EC] px-2 pb-2">
            <button
              type="button"
              onClick={goReady}
              className="inline-flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 text-xs font-extrabold text-brown shadow-soft transition active:scale-95"
              aria-label="Exit shift and return to the café"
            >
              ← <span className="hidden min-[380px]:inline">Exit</span>
            </button>
            <div className="flex min-w-0 items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-soft whitespace-nowrap">
                Orders {shift.orders}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-[11px] font-extrabold text-brown shadow-soft whitespace-nowrap">
                +{shift.lp} LP
              </span>
              {mode === 'timed' ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-extrabold shadow-soft whitespace-nowrap ${
                    timeLeft <= 20
                      ? 'border-[#C45B4A]/50 bg-[#FBE4DF] text-[#964538]'
                      : 'border-brown/15 bg-cream/95 text-ink'
                  }`}
                  aria-label={`Time left: ${formatClock(Math.ceil(timeLeft))}`}
                >
                  ⏱ {formatClock(Math.ceil(timeLeft))}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-[11px] font-extrabold text-brown shadow-soft whitespace-nowrap">
                  🌿 Relaxed
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={togglePause}
              disabled={feedback !== null || prepared.pouring}
              className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-sm font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
              aria-label={paused ? 'Resume shift' : 'Pause shift (P)'}
            >
              {paused ? '▶' : '❚❚'}
            </button>
          </div>

          <ConfettiBurst burstKey={burstKey} className="z-30" />

          {/* Single-screen play area */}
          <div className="relative flex min-h-0 flex-1 flex-col">
            <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col gap-1.5 overflow-y-auto overscroll-contain p-2 sm:gap-2 sm:p-3">
              {/* Current customer + spoken order (always visible) */}
              <motion.section
                key={order.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="paper-card flex shrink-0 items-start gap-2 rounded-2xl p-2 sm:gap-2.5"
                aria-label="Current customer and order"
              >
                <div
                  className={`relative shrink-0 rounded-xl border-2 p-0.5 ${
                    order.isKrishna ? 'border-tangerine bg-[#FFF0D4]' : 'border-brown/15 bg-cream/70'
                  }`}
                >
                  <CafeAvatar
                    kind={order.customer.avatar}
                    mood={feedback ? feedback.mood : 'idle'}
                    className="h-11 w-11 sm:h-12 sm:w-12"
                  />
                  {order.isKrishna && (
                    <span className="absolute -right-2 -top-2 rounded-full bg-tangerine px-1.5 py-0.5 text-[8px] font-extrabold text-ink shadow-soft">
                      {people.hisRole}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h3 className="font-display text-[15px] font-extrabold leading-tight">{order.customer.name}</h3>
                    <span className="text-[10px] font-bold leading-tight text-brown/80">{orderTag}</span>
                  </div>
                  <p
                    className={`mt-1 rounded-xl rounded-tl-sm border px-2.5 py-1.5 text-[12px] font-bold leading-snug text-ink sm:text-[13px] ${
                      feedback && feedback.quality === 'perfect' ? 'border-forest/25 bg-[#EEF3E7]' : 'border-brown/15 bg-cream/80'
                    }`}
                  >
                    <span className="text-brown/60" aria-hidden="true">“</span>
                    {feedback ? feedback.remark : order.line}
                    <span className="text-brown/60" aria-hidden="true">”</span>
                  </p>
                </div>
              </motion.section>

              {!feedback && (
                <>
                  {/* Order slip — stays visible during all preparation */}
                  <div className="shrink-0 rounded-2xl border border-dashed border-brown/25 bg-[#FFFDF7] px-2 py-1.5" aria-label="Order slip">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-burnt">Order slip · #{shift.orders + 1}</p>
                      <p className="truncate text-[10px] font-bold text-brown/65" role="status" aria-live="polite">
                        {serveHelper}
                      </p>
                    </div>
                    <dl className="mt-1 grid grid-cols-4 gap-1.5">
                      {[
                        { label: 'Cup', value: cupLabel(order.cup) },
                        { label: 'Drink', value: DRINK_LABELS[order.drink] },
                        { label: 'Add-ins', value: addInListText(order.ingredients) },
                        { label: 'Snacks', value: snacksListText(order.snacks) },
                      ].map((item) => (
                        <div key={item.label} className="min-w-0 rounded-lg bg-cream/80 px-1.5 py-1">
                          <dt className="text-[8px] font-extrabold uppercase tracking-wider text-brown/70">{item.label}</dt>
                          <dd className="text-[11px] font-extrabold leading-tight text-ink">{item.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {/* Cup & drink selection + drink preview */}
                  <div className="flex shrink-0 items-stretch gap-2">
                    <div
                      className="relative flex w-[86px] shrink-0 items-end justify-center overflow-hidden rounded-2xl border border-brown/15 bg-gradient-to-b from-[#FFF7E8] to-[#F4DFC0] px-1 pb-1"
                      aria-label={`Drink preview: ${pourStatus}`}
                    >
                      {prepared.poured && prepared.drink && (
                        <span className="pointer-events-none absolute inset-x-0 top-1 flex justify-center gap-1.5" aria-hidden="true">
                          {[0, 1, 2].map((steam) => (
                            <span
                              key={steam}
                              className="animate-steam h-4 w-1 rounded-full bg-white/85"
                              style={{ animationDelay: `${steam * 0.45}s` }}
                            />
                          ))}
                        </span>
                      )}
                      {prepared.pouring && (
                        <span
                          className="cafe-pour-stream pointer-events-none absolute left-1/2 top-0 h-6 w-1.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#A9744C] to-[#6B4026]"
                          aria-hidden="true"
                        />
                      )}
                      <CupArt cup={prepared.cup} drink={prepared.drink} filled={prepared.poured} className="relative h-[62px] w-[58px]" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex gap-1.5" role="group" aria-label="Pick a cup">
                        {CUP_OPTIONS.map((option) => (
                          <button
                            key={option.id}
                            type="button"
                            aria-pressed={prepared.cup === option.id}
                            aria-label={`Cup: ${option.label}`}
                            disabled={isLocked}
                            onClick={() => chooseCup(option.id)}
                            className={optionClass(prepared.cup === option.id, isLocked)}
                          >
                            <CupArt cup={option.id} drink={null} className="h-7 w-7 shrink-0" />
                            <span>{option.label.replace(' cup', '')}</span>
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5" role="group" aria-label="Choose coffee or tea">
                        {(['coffee', 'tea'] as DrinkId[]).map((drink) => (
                          <button
                            key={drink}
                            type="button"
                            aria-pressed={prepared.drink === drink}
                            disabled={isLocked}
                            onClick={() => chooseDrink(drink)}
                            className={optionClass(prepared.drink === drink, isLocked)}
                          >
                            <Glyph name={drink} className="h-6 w-6 shrink-0" />
                            <span>{DRINK_LABELS[drink]}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Add-ins tray */}
                  <div className="shrink-0 rounded-2xl border border-brown/15 bg-cream/70 p-1.5" role="group" aria-label="Add-ins">
                    <div className="grid grid-cols-4 gap-1.5">
                      {ADDIN_ORDER.map((addIn) => {
                        const allowedHere = addInsAllowed.includes(addIn);
                        const disabled = isLocked || !prepared.drink || !allowedHere;
                        const selected = prepared.ingredients.includes(addIn);
                        const hint = !prepared.drink
                          ? 'Pick coffee or tea first.'
                          : !allowedHere
                            ? `${ADDIN_LABELS[addIn]} is for tea.`
                            : isLocked
                              ? 'The drink is already made. Empty the cup to change it.'
                              : `Add or remove ${ADDIN_LABELS[addIn].toLowerCase()}`;
                        return (
                          <button
                            key={addIn}
                            type="button"
                            aria-pressed={selected}
                            disabled={disabled}
                            onClick={() => toggleAddIn(addIn)}
                            title={hint}
                            className={addInChipClass(selected, disabled)}
                          >
                            <span aria-hidden="true">{ADDIN_EMOJI[addIn]}</span>
                            <span>{ADDIN_LABELS[addIn]}</span>
                            {selected && <span aria-hidden="true">✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Snacks and pour */}
                  <div className="flex shrink-0 items-stretch gap-2">
                    <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 rounded-2xl border border-brown/15 bg-cream/70 p-1.5" role="group" aria-label="Snacks">
                      {(
                        [
                          { kind: 'samosa' as const, label: 'Samosa', plural: 'samosas' },
                          { kind: 'biscuit' as const, label: 'Biscuit', plural: 'biscuits' },
                        ]
                      ).map(({ kind, label, plural }) => {
                        const count = prepared.snacks[kind];
                        return (
                          <div key={kind} className="flex items-center justify-between gap-1 rounded-xl border border-brown/10 bg-[#FFFDF7] px-1.5 py-0.5">
                            <span className="flex items-center gap-1 text-[11px] font-extrabold text-ink">
                              {kind === 'samosa' ? (
                                <Glyph name="samosa" className="h-7 w-7 shrink-0" />
                              ) : (
                                <BiscuitArt className="h-7 w-7 shrink-0" />
                              )}
                              {label}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => changeSnack(kind, -1)}
                                disabled={count <= 0}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-brown/20 bg-cream text-lg font-extrabold leading-none text-brown transition hover:border-tangerine active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Remove one ${label.toLowerCase()}`}
                              >
                                −
                              </button>
                              <span
                                className="w-5 text-center text-sm font-extrabold text-ink"
                                aria-live="polite"
                                aria-label={`${count} ${count === 1 ? label.toLowerCase() : plural} selected`}
                              >
                                {count}
                              </span>
                              <button
                                type="button"
                                onClick={() => changeSnack(kind, 1)}
                                disabled={count >= 3}
                                className="inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-brown/20 bg-cream text-lg font-extrabold leading-none text-brown transition hover:border-tangerine active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                                aria-label={`Add one ${label.toLowerCase()}`}
                              >
                                +
                              </button>
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex w-[38%] max-w-[168px] shrink-0 flex-col justify-center gap-1.5 rounded-2xl border border-brown/15 bg-cream/70 p-1.5">
                      <button
                        type="button"
                        onClick={startPour}
                        disabled={!canPour}
                        className="btn-primary min-h-[44px] w-full px-2 py-2 text-xs"
                      >
                        {prepared.poured
                          ? 'Poured ✓'
                          : prepared.pouring
                            ? 'Pouring...'
                            : prepared.drink
                              ? `Pour the ${DRINK_LABELS[prepared.drink].toLowerCase()}`
                              : 'Pour'}
                      </button>
                      {(prepared.cup || prepared.drink || prepared.poured) && (
                        <button
                          type="button"
                          onClick={resetCup}
                          disabled={prepared.pouring}
                          className="btn-ghost min-h-[36px] w-full px-1 py-1 text-[11px] underline decoration-brown/40 underline-offset-2 disabled:opacity-40"
                        >
                          Empty cup &amp; start over
                        </button>
                      )}
                      {!prepared.cup && !prepared.drink && (
                        <p className="text-center text-[10px] font-bold leading-snug text-brown/75">1. Cup · 2. Drink · 3. Pour</p>
                      )}
                    </div>
                  </div>

                  {/* Order preview and serve button */}
                  <div className="flex shrink-0 flex-col gap-1.5 rounded-2xl border-2 border-tangerine/35 bg-[#FFF2DA] px-2.5 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div className="min-w-0 text-[11px] font-bold leading-snug text-brown">
                      <p className="text-[9px] font-extrabold uppercase tracking-wider text-burnt">
                        Step 6 · On {people.nicknames.pavii}&apos;s tray
                      </p>
                      <p className="mt-0.5 text-ink">{traySummary}</p>
                      <p className="mt-0.5 text-[10px] text-brown/85" role="status" aria-live="polite">
                        {readyToServe ? 'Everything is poured and ready. Serve it warm, with love. 🤍' : serveHelper}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={serveOrder}
                      disabled={!readyToServe}
                      className="btn-primary min-h-[48px] w-full shrink-0 px-5 py-2.5 text-sm sm:w-auto"
                    >
                      Serve this order 🤍
                    </button>
                  </div>
                </>
              )}

              {/* Feedback after serving */}
              {feedback && (
                <motion.div
                  key={`${feedback.order.id}-feedback`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                  className="paper-card shrink-0 rounded-2xl p-3"
                  role="status"
                  aria-live="polite"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${QUALITY_BADGE[feedback.quality]}`}>
                      {qualityLabel(feedback.quality)}
                    </span>
                    <span
                      className="inline-flex items-center gap-0.5 text-sm"
                      aria-label={`Customer satisfaction ${feedback.satisfaction} percent`}
                    >
                      {[0, 1, 2, 3, 4].map((heart) => (
                        <span key={heart} className={heart < satisfactionHearts ? '' : 'opacity-25 grayscale'} aria-hidden="true">
                          💛
                        </span>
                      ))}
                      <span className="ml-1 text-[11px] font-extrabold text-brown">{feedback.satisfaction}%</span>
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-extrabold">
                    <span className="chip border-tangerine/40 bg-cream/90">
                      <Glyph name="heart" className="h-4 w-4" /> +{feedback.earned} Love Points
                    </span>
                    {feedback.order.isKrishna && (
                      <span className="chip border-tangerine/50 bg-[#FFF0D4]">
                        includes +{KRISHNA_BONUS} {people.hisName} bonus
                      </span>
                    )}
                    {feedback.quality === 'perfect' && <span className="chip">exactly as ordered</span>}
                  </div>

                  {feedback.order.isKrishna && (
                    <p className="mt-2 rounded-xl border border-rose/40 bg-[#FBEAE8] px-2.5 py-1.5 text-xs font-extrabold leading-snug text-ink">
                      {people.hisName}&apos;s heart is doing a little happy dance. 🤍
                    </p>
                  )}

                  {feedback.completedChallenges.length > 0 && (
                    <div className="mt-2 rounded-2xl border border-tangerine/40 bg-[#FFF8EA] px-3 py-2">
                      <p className="text-[10px] font-extrabold uppercase tracking-wider text-burnt">Daily challenge complete</p>
                      <ul className="mt-1 space-y-0.5">
                        {feedback.completedChallenges.map((challenge) => (
                          <li key={challenge.id} className="flex items-center justify-between gap-2 text-xs font-extrabold text-ink">
                            <span>
                              <span aria-hidden="true">{challenge.icon}</span> {challenge.label}
                            </span>
                            <span className="text-burnt">+{challenge.reward} LP</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button type="button" onClick={advanceToNextCustomer} className="btn-primary min-h-[44px] px-4 py-2 text-sm" autoFocus>
                      Next customer →
                    </button>
                    <span className="text-[11px] font-bold text-brown/80">The next customer walks in on their own in a moment.</span>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Paused overlay */}
      {paused && playing && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#2e2015]/55 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Shift paused"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream" aria-hidden="true">
              <Glyph name="coffee" className="h-9 w-9" />
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">Taking a little break?</h2>
            <p className="mt-1 text-sm font-semibold text-brown">No rush at all. The café can wait for you.</p>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                Resume shift
              </button>
              <button type="button" onClick={endShift} className="btn-secondary w-full">
                End shift &amp; see summary
              </button>
              <button type="button" onClick={goReady} className="btn-ghost w-full">
                Exit to the café
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Our Usual Spot */}
      {usualSpotOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-[#2e2015]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={cafe.usualSpotLabel}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.25 }}
            className="paper-card w-full max-w-sm rounded-[1.6rem] p-5 text-center shadow-lift sm:p-6"
          >
            <div className="mx-auto flex items-end justify-center" aria-hidden="true">
              <span className="relative inline-flex flex-col items-center">
                <span className="animate-steam mb-0.5 h-3 w-1 rounded-full bg-brown/25" />
                <CupArt cup="orange" drink="coffee" filled className="h-14 w-12" />
              </span>
              <span className="-ml-1.5 h-3 w-10 rounded-full bg-brown/15" />
              <span className="relative -ml-1 inline-flex flex-col items-center">
                <span className="animate-steam mb-0.5 h-3 w-1 rounded-full bg-brown/25" style={{ animationDelay: '0.6s' }} />
                <CupArt cup="cream" drink="tea" filled className="h-14 w-12" />
              </span>
            </div>
            <p className="mt-2 font-hand text-2xl leading-none text-burnt">{cafe.usualSpotLabel}</p>
            <p className="mt-2 font-hand text-[1.55rem] leading-snug text-ink">{cafe.usualSpotMessage}</p>
            <p className="mt-2 text-xs font-bold text-brown">Table for two, always saved. 🤍</p>
            <button type="button" onClick={closeUsualSpot} className="btn-primary mt-4 w-full" autoFocus>
              Back to the café
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { AddIn, CupId, DrinkId } from '../../types';
import type { CafeSnackOrder } from '../../config/schema';
import { cafeCustomers } from '../../config/cafeCustomers';
import { gameCopy } from '../../config/messages';
import { personalConfig } from '../../config/personal';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { BiscuitArt, CafeAvatar, CupArt, type AvatarMood } from './CafeArt';
import {
  ADDIN_EMOJI,
  ADDIN_LABELS,
  ADDIN_ORDER,
  AVATAR_KINDS,
  CUP_OPTIONS,
  DRINK_LABELS,
  EMPTY_PREPARED,
  SHIFT_SECONDS,
  addInListText,
  allowedAddIns,
  cupLabel,
  evaluateOrder,
  isPreparedReadyToServe,
  snacksListText,
  sortAddIns,
  type CafeMode,
  type CafeOrder,
  type CafePhase,
  type Customer,
  type CustomerAvatarKind,
  type OrderQuality,
  type PreparedOrder,
} from './logic';

interface ShiftResult {
  mode: CafeMode;
  orders: number;
  perfect: number;
  best: number;
  newBest: boolean;
  endMessage: string;
}

interface FeedbackState {
  orderId: string;
  quality: OrderQuality;
  remark: string;
  mood: AvatarMood;
}

interface ReactionState {
  orderId: string;
  reaction: string;
}

interface LeavingState {
  orderId: string;
}

/** How long a reaction or remark stays visible before the customer leaves. */
const REACTION_HOLD_MS = 5000;
const LEAVE_ANIMATION_MS = 700;

const ACCENTS = ['#D6A19A', '#82946A', '#E99A40', '#C97835', '#45634A', '#B98552', '#5F7F95', '#D98F7D'];
const QUALITY_LABEL: Record<OrderQuality, string> = { perfect: 'Perfect order! 🤍', partial: 'Almost right!', wrong: 'Different from the order' };

const randInt = (min: number, max: number): number => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function spokenLine(drink: DrinkId, cup: CupId, ingredients: AddIn[], snacks: CafeSnackOrder): string {
  const parts = [`one ${DRINK_LABELS[drink].toLowerCase()} in a ${cupLabel(cup).toLowerCase()}`];
  if (ingredients.length > 0) parts.push(`with ${ingredients.map((a) => ADDIN_LABELS[a].toLowerCase()).join(', ')}`);
  if (snacks.samosa > 0) parts.push(`${snacks.samosa} samosa${snacks.samosa > 1 ? 's' : ''}`);
  if (snacks.biscuit > 0) parts.push(`${snacks.biscuit} biscuit${snacks.biscuit > 1 ? 's' : ''}`);
  return `Hi! Can I get ${parts.join(', ')}, please?`;
}

export default function RoyalCafe() {
  const { recordCafeOrder, recordCafeShift } = useProgress();
  const { playSfx } = useAudio();
  const cafe = gameCopy.cafe;
  const people = personalConfig.people;

  const [phase, setPhase] = useState<CafePhase>('ready');
  const [mode, setMode] = useState<CafeMode>('relaxed');
  const [paused, setPaused] = useState(false);
  const [timeLeft, setTimeLeft] = useState(SHIFT_SECONDS);
  const [orders, setOrders] = useState<CafeOrder[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<PreparedOrder>(EMPTY_PREPARED);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [reaction, setReaction] = useState<ReactionState | null>(null);
  const [leaving, setLeaving] = useState<LeavingState | null>(null);
  const [served, setServed] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [summary, setSummary] = useState<ShiftResult | null>(null);

  const phaseRef = useRef<CafePhase>('ready');
  const modeRef = useRef<CafeMode>('relaxed');
  const pausedRef = useRef(false);
  const feedbackRef = useRef<FeedbackState | null>(null);
  const reactionRef = useRef<ReactionState | null>(null);
  const leavingRef = useRef<LeavingState | null>(null);
  const busyRef = useRef(false);
  const preparedRef = useRef(prepared);
  const ordersRef = useRef<CafeOrder[]>([]);
  const selectedIdRef = useRef<string | null>(null);
  const servedRef = useRef(0);
  const perfectRef = useRef(0);
  const groupSerialRef = useRef(0);
  const coupleIndexRef = useRef(0);
  const friendCursorRef = useRef(0);
  const orderSerialRef = useRef(0);
  const maxConcurrentRef = useRef(2);
  const pourTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const leaveTimerRef = useRef<number | null>(null);

  phaseRef.current = phase;
  modeRef.current = mode;
  pausedRef.current = paused;
  feedbackRef.current = feedback;
  reactionRef.current = reaction;
  leavingRef.current = leaving;
  preparedRef.current = prepared;
  ordersRef.current = orders;
  selectedIdRef.current = selectedId;
  servedRef.current = served;
  perfectRef.current = perfectCount;

  const activeOrder = useMemo(() => orders.find((order) => order.id === selectedId) ?? orders[0] ?? null, [orders, selectedId]);

  const clearTimers = useCallback(() => {
    if (pourTimerRef.current !== null) window.clearTimeout(pourTimerRef.current);
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    pourTimerRef.current = null;
    advanceTimerRef.current = null;
    leaveTimerRef.current = null;
    busyRef.current = false;
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Lock page scrolling only while the café is active.
  useEffect(() => {
    if (phase === 'ready') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  const makeFriend = (index: number): Customer => {
    const people = cafeCustomers.friends;
    const friend = people[index % Math.max(1, people.length)];
    const fallbackAvatar: CustomerAvatarKind = AVATAR_KINDS[index % AVATAR_KINDS.length];
    return {
      id: `friend-${index}`,
      name: friend?.name ?? 'Friend',
      gender: friend?.gender ?? 'female',
      avatar: friend?.avatar ?? fallbackAvatar,
      accent: ACCENTS[index % ACCENTS.length],
    };
  };

  const makeRecipe = (complexity: number): { cup: CupId; drink: DrinkId; ingredients: AddIn[]; snacks: CafeSnackOrder } => {
    const drink: DrinkId = Math.random() < 0.5 ? 'coffee' : 'tea';
    const cup: CupId = Math.random() < 0.5 ? 'orange' : 'cream';
    const allowed = allowedAddIns(drink);
    const addCount = complexity <= 0 ? randInt(0, 1) : complexity === 1 ? randInt(0, 2) : randInt(1, Math.min(2, allowed.length));
    const ingredients = sortAddIns(shuffle(allowed).slice(0, addCount));
    let samosa = 0;
    let biscuit = 0;
    if (complexity <= 0) {
      const kind = randInt(0, 2);
      if (kind === 1) samosa = 1;
      else if (kind === 2) biscuit = 1;
    } else {
      samosa = randInt(0, 1);
      biscuit = Math.random() < 0.45 ? 1 : 0;
      if (samosa + biscuit === 0 && complexity >= 2) samosa = 1;
    }
    return { cup, drink, ingredients, snacks: { samosa, biscuit } };
  };

  const buildNextGroup = (): CafeOrder[] => {
    const serial = groupSerialRef.current;
    groupSerialRef.current += 1;
    const complexity = Math.min(3, Math.floor(Math.max(0, servedRef.current) / 3));

    // Every third group is Krishna🤍 and Pavii🤍 visiting together.
    if (serial > 0 && serial % 3 === 0) {
      const config = cafe.krishnaOrders.length > 0 ? cafe.krishnaOrders[coupleIndexRef.current % cafe.krishnaOrders.length] : null;
      coupleIndexRef.current += 1;
      const recipe = config
        ? {
            cup: 'orange' as CupId,
            drink: config.drink,
            ingredients: sortAddIns(config.ingredients),
            snacks: { samosa: Math.max(0, config.snacks.samosa), biscuit: Math.max(0, config.snacks.biscuit) },
          }
        : makeRecipe(1);
      orderSerialRef.current += 1;
      return [
        {
          id: `couple-${orderSerialRef.current}`,
          groupId: `group-${serial}`,
          customer: {
            id: 'couple',
            name: cafeCustomers.couple.first.name,
            gender: cafeCustomers.couple.first.gender,
            avatar: cafeCustomers.couple.first.avatar,
            accent: '#E99A40',
          },
          partnerName: cafeCustomers.couple.second.name,
          partnerAvatar: cafeCustomers.couple.second.avatar,
          isCouple: true,
          ...recipe,
          line: config?.line ?? spokenLine(recipe.drink, recipe.cup, recipe.ingredients, recipe.snacks),
          after: config?.after,
        },
      ];
    }

    const groupSize = serial === 0 ? 1 : randInt(1, maxConcurrentRef.current);
    const friendCount = Math.max(1, cafeCustomers.friends.length);
    // Sequential cursor: friends in a group never repeat, and the order stays varied.
    if (serial === 0) friendCursorRef.current = randInt(0, friendCount - 1);
    const group: CafeOrder[] = [];
    for (let i = 0; i < groupSize; i += 1) {
      const customer = makeFriend(friendCursorRef.current);
      friendCursorRef.current = (friendCursorRef.current + 1 + (serial % 3)) % friendCount;
      const recipe = makeRecipe(complexity);
      orderSerialRef.current += 1;
      group.push({
        id: `order-${orderSerialRef.current}`,
        groupId: `group-${serial}`,
        customer,
        isCouple: false,
        ...recipe,
        line: spokenLine(recipe.drink, recipe.cup, recipe.ingredients, recipe.snacks),
      });
    }
    return group;
  };

  const topUpQueue = (current: CafeOrder[]): CafeOrder[] => {
    const next = [...current];
    let guard = 0;
    while (next.length < maxConcurrentRef.current && guard < 4) {
      const group = buildNextGroup();
      const room = maxConcurrentRef.current - next.length;
      next.push(...group.slice(0, room));
      guard += 1;
    }
    return next;
  };

  const startShift = (nextMode: CafeMode) => {
    clearTimers();
    setFeedback(null);
    setReaction(null);
    setLeaving(null);
    busyRef.current = false;
    setPrepared(EMPTY_PREPARED);
    setServed(0);
    setPerfectCount(0);
    servedRef.current = 0;
    perfectRef.current = 0;
    setSummary(null);
    setPaused(false);
    groupSerialRef.current = 0;
    coupleIndexRef.current = 0;
    orderSerialRef.current = 0;
    maxConcurrentRef.current = typeof window !== 'undefined' && window.innerWidth >= 640 ? 3 : 2;
    setTimeLeft(SHIFT_SECONDS);
    const initial = topUpQueue([]);
    setOrders(initial);
    setSelectedId(initial[0]?.id ?? null);
    modeRef.current = nextMode;
    setMode(nextMode);
    phaseRef.current = 'playing';
    setPhase('playing');
    playSfx('click');
  };

  const finishShift = useCallback(
    (ordersServed: number, perfectOrders: number, shiftMode: CafeMode) => {
      clearTimers();
      const result = recordCafeShift({ lovePointsEarned: 0, ordersServed });
      const endMessage = cafe.endMessages.length > 0 ? pick(cafe.endMessages) : 'Shift done. 🤍';
      phaseRef.current = 'summary';
      setPhase('summary');
      setPaused(false);
      setSummary({
        mode: shiftMode,
        orders: ordersServed,
        perfect: perfectOrders,
        best: result.best,
        newBest: result.newBest,
        endMessage,
      });
      playSfx(ordersServed > 0 ? 'success' : 'soft');
    },
    [cafe.endMessages, clearTimers, playSfx, recordCafeShift],
  );

  const togglePause = useCallback(() => {
    if (phaseRef.current !== 'playing') return;
    if (feedbackRef.current || reactionRef.current || leavingRef.current) return;
    setPaused((value) => {
      const next = !value;
      if (next) {
        if (pourTimerRef.current !== null) {
          window.clearTimeout(pourTimerRef.current);
          pourTimerRef.current = null;
        }
        setPrepared((prev) => ({ ...prev, pouring: false }));
      }
      return next;
    });
    playSfx('soft');
  }, [playSfx]);

  // Timed shift countdown. Pausing stops the timer.
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'timed' || paused) return;
    const id = window.setInterval(() => {
      setTimeLeft((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, mode, paused]);

  useEffect(() => {
    if (phase === 'playing' && mode === 'timed' && timeLeft <= 0) {
      finishShift(servedRef.current, perfectRef.current, 'timed');
    }
  }, [phase, mode, timeLeft, finishShift]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (phaseRef.current === 'playing' && !pausedRef.current) togglePause();
        else if (phaseRef.current === 'playing' && pausedRef.current) togglePause();
      }
      if (event.key === 'p' || event.key === 'P') togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [togglePause]);

  const resetPrepared = () => setPrepared(EMPTY_PREPARED);

  const selectOrder = (orderId: string) => {
    if (feedback || reaction || leaving || paused) return;
    setSelectedId(orderId);
    resetPrepared();
    playSfx('soft');
  };

  const advanceAfter = (removedId: string) => {
    const remaining = ordersRef.current.filter((order) => order.id !== removedId);
    const filled = topUpQueue(remaining);
    setOrders(filled);
    const nextSelected = remaining[0]?.id ?? filled[0]?.id ?? null;
    setSelectedId(nextSelected);
    setFeedback(null);
    setReaction(null);
    setLeaving(null);
    busyRef.current = false;
    resetPrepared();
  };

  const leaveAfterHold = (orderId: string) => {
    setLeaving({ orderId });
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      advanceAfter(orderId);
    }, LEAVE_ANIMATION_MS);
  };

  const serveOrder = () => {
    if (phaseRef.current !== 'playing' || pausedRef.current || feedbackRef.current || reactionRef.current || leavingRef.current || busyRef.current) return;
    const order = ordersRef.current.find((item) => item.id === selectedIdRef.current) ?? ordersRef.current[0];
    const p = preparedRef.current;
    if (!order || !isPreparedReadyToServe(p) || !p.cup || !p.drink) return;

    busyRef.current = true;
    const evaluation = evaluateOrder(order, p);
    const total = servedRef.current + 1;
    const perfect = perfectRef.current + (evaluation.perfect ? 1 : 0);
    servedRef.current = total;
    perfectRef.current = perfect;
    setServed(total);
    setPerfectCount(perfect);
    recordCafeOrder({
      drink: p.drink,
      ingredients: p.ingredients,
      snacks: p.snacks,
      isKrishna: false,
      perfect: evaluation.perfect,
      partial: evaluation.partial,
      satisfaction: evaluation.satisfaction,
      baseLovePoints: 0,
    });

    let remark = '';
    if (order.isCouple) {
      remark = order.after ?? (cafe.krishnaServed.length > 0 ? pick(cafe.krishnaServed) : 'Thank you, Pavii. 🤍');
    } else if (evaluation.quality === 'perfect') {
      remark = pick(cafe.remarksPerfect.length > 0 ? cafe.remarksPerfect : ['Perfect, thank you!']);
    } else if (evaluation.quality === 'partial') {
      remark = pick(cafe.remarksPartial.length > 0 ? cafe.remarksPartial : ['Almost right, thank you!']);
    } else {
      remark = pick(cafe.remarksWrong.length > 0 ? cafe.remarksWrong : ['That is not quite my order, but thank you!']);
    }

    const mood: AvatarMood = evaluation.quality === 'perfect' ? 'happy' : evaluation.quality === 'partial' ? 'neutral' : 'sad';
    setFeedback({ orderId: order.id, quality: evaluation.quality, remark, mood });
    setSelectedId(order.id);
    if (order.isCouple) playSfx('heart');
    else if (evaluation.perfect) playSfx('serve');
    else playSfx('soft');

    // Keep the expression and dialogue visible for at least 5 seconds before leaving.
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      leaveAfterHold(order.id);
    }, REACTION_HOLD_MS);
  };

  const rejectOrder = () => {
    if (phaseRef.current !== 'playing' || pausedRef.current || feedbackRef.current || reactionRef.current || leavingRef.current || busyRef.current) return;
    const order = ordersRef.current.find((item) => item.id === selectedIdRef.current) ?? ordersRef.current[0];
    if (!order) return;
    busyRef.current = true;
    const reactions = order.isCouple
      ? cafeCustomers.coupleRejectReactions.length > 0
        ? cafeCustomers.coupleRejectReactions
        : ['Seriously? 😭 Both of us?!']
      : cafeCustomers.rejectReactions.length > 0
        ? cafeCustomers.rejectReactions
        : ['Seriously? 😭'];
    setReaction({ orderId: order.id, reaction: pick(reactions) });
    playSfx('hurt');
    // Show the reaction dialogue and sad expression for at least 5 seconds, then animate leaving.
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      leaveAfterHold(order.id);
    }, REACTION_HOLD_MS);
  };

  const reactionForActive = reaction && activeOrder && reaction.orderId === activeOrder.id ? reaction.reaction : null;

  const feedbackForActive = feedback && activeOrder && feedback.orderId === activeOrder.id ? feedback : null;

  const updatePrepared = (patch: Partial<PreparedOrder>) => {
    if (feedback || reaction || leaving || paused) return;
    setPrepared((prev) => ({ ...prev, ...patch }));
  };

  const chooseCup = (cup: CupId) => {
    updatePrepared({ cup, poured: false });
    playSfx('click');
  };

  const chooseDrink = (drink: DrinkId) => {
    const allowed = allowedAddIns(drink);
    setPrepared((prev) => ({
      ...prev,
      drink,
      ingredients: prev.ingredients.filter((item) => allowed.includes(item)),
      poured: false,
    }));
    playSfx('click');
  };

  const toggleAddIn = (addIn: AddIn) => {
    setPrepared((prev) => {
      if (!allowedAddIns(prev.drink).includes(addIn)) return prev;
      const has = prev.ingredients.includes(addIn);
      return {
        ...prev,
        ingredients: has ? prev.ingredients.filter((item) => item !== addIn) : [...prev.ingredients, addIn],
        poured: false,
      };
    });
    playSfx('click');
  };

  const changeSnack = (kind: keyof CafeSnackOrder, delta: number) => {
    setPrepared((prev) => ({
      ...prev,
      snacks: { ...prev.snacks, [kind]: Math.max(0, Math.min(3, prev.snacks[kind] + delta)) },
      poured: false,
    }));
    playSfx('click');
  };

  const pour = () => {
    if (feedback || reaction || leaving || paused) return;
    if (!prepared.cup || !prepared.drink || prepared.poured || prepared.pouring) return;
    setPrepared((prev) => ({ ...prev, pouring: true }));
    playSfx('pour');
    pourTimerRef.current = window.setTimeout(() => {
      pourTimerRef.current = null;
      setPrepared((prev) => ({ ...prev, pouring: false, poured: true }));
      playSfx('soft');
    }, 800);
  };

  const readyToServe = isPreparedReadyToServe(prepared);
  const allowedNow = allowedAddIns(prepared.drink);
  const timerText = `${Math.floor(timeLeft / 60)}:${String(timeLeft % 60).padStart(2, '0')}`;
  const disabledPrep = Boolean(feedback || reaction || leaving || paused);
  const toneButton = (selected: boolean) =>
    `flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-xs font-extrabold transition ${
      selected ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft' : 'border-brown/15 bg-[#FFFDF7] text-brown hover:border-tangerine/60'
    } ${disabledPrep ? 'cursor-not-allowed opacity-50' : 'active:scale-95'}`;

  /* ─────────────────────────── Ready screen ─────────────────────────── */
  if (phase === 'ready') {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div className="relative min-w-0 overflow-hidden rounded-[1.75rem] border-2 border-brown/20 bg-[#F9E7CD] shadow-lift">
          <div className="relative flex flex-col items-center gap-2 border-b border-brown/15 bg-gradient-to-b from-[#F8D8B0] via-[#F2C69B] to-[#DFAF80] px-4 py-7 text-center">
            <div className="flex items-end gap-1" aria-hidden="true">
              <CafeAvatar kind={cafeCustomers.couple.first.avatar} mood="happy" className="h-16 w-16" />
              <span className="mb-1 text-2xl">🤍</span>
              <CafeAvatar kind={cafeCustomers.couple.second.avatar} mood="happy" className="h-16 w-16" />
            </div>
            <p className="font-hand text-2xl leading-none text-burnt">{cafe.usualSpotLabel}</p>
            <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">Our Royal Café</h2>
            <p className="max-w-md text-xs font-semibold leading-relaxed text-ink/80">
              Friends drop in for coffee, tea and snacks. Sometimes two or three come together. {people.hisName}🤍 and {people.herName}🤍 always visit side by side.
            </p>
          </div>

          <div className="p-4">
            <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Choose a café mode">
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'relaxed'}
                onClick={() => {
                  setMode('relaxed');
                  playSfx('click');
                }}
                className={`rounded-2xl border-2 px-3 py-2.5 text-left transition active:scale-[0.98] ${
                  mode === 'relaxed' ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft' : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                }`}
              >
                <span className="block text-sm font-extrabold">Relaxed</span>
                <span className="block text-[11px] font-bold opacity-80">No timer. Serve at your own pace.</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={mode === 'timed'}
                onClick={() => {
                  setMode('timed');
                  playSfx('click');
                }}
                className={`rounded-2xl border-2 px-3 py-2.5 text-left transition active:scale-[0.98] ${
                  mode === 'timed' ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft' : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                }`}
              >
                <span className="block text-sm font-extrabold">Timed</span>
                <span className="block text-[11px] font-bold opacity-80">Three minutes. How many orders?</span>
              </button>
            </div>

            <button type="button" onClick={() => startShift(mode)} className="btn-primary mt-3.5 w-full">
              Open the café ☕
            </button>

            <div className="mt-3 grid gap-2 rounded-2xl border border-brown/12 bg-cream/70 px-4 py-3 text-xs font-bold leading-relaxed text-brown sm:grid-cols-2">
              <p><span className="text-ink">Prepare:</span> pick a cup and drink, add milk, sugar, cardamom or ginger, and snacks.</p>
              <p><span className="text-ink">Serve:</span> tap Pour, then Serve. Each order moves on by itself.</p>
              <p><span className="text-ink">Choose a customer:</span> tap any card in the queue to prepare that order.</p>
              <p><span className="text-ink">Feeling playful?</span> Try “No food for you! 😂” — the customer leaves with a funny reaction.</p>
            </div>
            {cafe.usualSpotMessage && (
              <p className="mt-3 text-center font-hand text-xl leading-snug text-brown">{cafe.usualSpotMessage}</p>
            )}
          </div>
        </div>

        <aside className="paper-card rounded-[1.6rem] p-4 sm:p-5">
          <h3 className="font-display text-lg font-extrabold">Who visits our café?</h3>
          <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown">
            Our friends drop by for a cup and a snack. Sometimes they come alone, sometimes two or three together.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {cafeCustomers.friends.map((friend) => (
              <span key={friend.name} className="rounded-full border border-brown/15 bg-cream/85 px-2.5 py-1 text-[11px] font-extrabold text-ink">
                {friend.name}
              </span>
            ))}
          </div>
          <p className="mt-3 rounded-2xl border border-tangerine/35 bg-[#FFF0D4] px-3 py-2 text-xs font-extrabold text-ink">
            {cafeCustomers.couple.first.name} &amp; {cafeCustomers.couple.second.name} always come together. 🤍
          </p>
        </aside>
      </div>
    );
  }

  /* ─────────────────────────── Summary ─────────────────────────── */
  if (phase === 'summary' && summary) {
    return (
      <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#F9E7CD] p-4">
        <div className="paper-card w-full max-w-sm rounded-[1.8rem] p-5 text-center shadow-lift">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FCE3C0] text-3xl" aria-hidden="true">☕</div>
          <p className="mt-2 font-hand text-2xl leading-none text-burnt">
            {summary.mode === 'timed' ? "Time's up!" : 'Shift done!'}
          </p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight">Your café shift</h2>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-brown/15 bg-cream/80 px-3 py-2">
              <p className="font-display text-3xl font-extrabold leading-none text-ink">{summary.orders}</p>
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-brown">Orders served</p>
            </div>
            <div className="rounded-2xl border border-brown/15 bg-cream/80 px-3 py-2">
              <p className="font-display text-3xl font-extrabold leading-none text-ink">{summary.perfect}</p>
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-brown">Perfect orders</p>
            </div>
          </div>
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-xs font-extrabold text-ink">
            Best shift: {summary.best} {summary.best === 1 ? 'order' : 'orders'}
            {summary.newBest && <span className="text-burnt">· New best!</span>}
          </p>
          <p className="mt-3 font-hand text-[1.5rem] leading-snug text-ink">{summary.endMessage}</p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={() => startShift(summary.mode)} className="btn-primary w-full" autoFocus>
              Play again ↺
            </button>
            <Link to="/village" onClick={() => playSfx('click')} className="btn-secondary w-full">
              Return to Village
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ─────────────────────────── Playing ─────────────────────────── */
  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-[#F9E7CD]">
      {/* HUD */}
      <div className="safe-top flex shrink-0 items-center justify-between gap-1.5 border-b border-brown/15 bg-[#FFF8EC] px-2 pb-2">
        <Link
          to="/village"
          onClick={() => playSfx('click')}
          className="inline-flex h-10 min-w-[44px] items-center justify-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 text-xs font-extrabold text-brown shadow-soft transition active:scale-95"
          aria-label="Exit to the village"
        >
          ← <span className="hidden min-[380px]:inline">Exit</span>
        </Link>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="whitespace-nowrap rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-[11px] font-extrabold text-ink shadow-soft">
            {mode === 'relaxed' ? '🌿 Relaxed' : `⏱ ${timerText}`}
          </span>
          <span className="whitespace-nowrap rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-[11px] font-extrabold text-brown shadow-soft">
            ☕ {served}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={togglePause}
            className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-sm font-extrabold text-brown shadow-soft transition active:scale-95"
            aria-label={paused ? 'Resume shift' : 'Pause shift'}
          >
            {paused ? '▶' : '❚❚'}
          </button>
          <button
            type="button"
            onClick={() => startShift(mode)}
            className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-sm font-extrabold text-brown shadow-soft transition active:scale-95"
            aria-label="Restart shift"
          >
            ↺
          </button>
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-hidden p-2 sm:gap-2 sm:p-3">
        {/* Customer queue: single friends, small groups, and the couple together */}
        <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto pb-0.5 sm:gap-2" role="listbox" aria-label="Customers waiting">
          {orders.map((order) => {
            const isActive = activeOrder?.id === order.id;
            const isLeaving = leaving?.orderId === order.id;
            const isReacting = reaction?.orderId === order.id;
            const isFeedback = feedback?.orderId === order.id;
            const mood: AvatarMood = isFeedback && feedback ? feedback.mood : isReacting || isLeaving ? 'sad' : 'idle';
            return (
              <button
                key={order.id}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => selectOrder(order.id)}
                className={`relative flex min-h-[64px] shrink-0 items-center gap-1.5 rounded-2xl border-2 px-2 py-1.5 text-left shadow-soft transition ${
                  isActive ? 'border-tangerine bg-[#FFF4E1]' : 'border-brown/15 bg-[#FFFDF7] hover:border-tangerine/50'
                } ${isLeaving ? 'cafe-leave' : ''}`}
                style={{ minWidth: order.isCouple ? 150 : 112 }}
                aria-label={`${order.isCouple ? `${order.customer.name} and ${order.partnerName ?? ''} together` : order.customer.name}${isActive ? ', selected' : ', tap to select'}`}
              >
                <span className={`flex shrink-0 items-center ${order.isCouple ? '-space-x-3' : ''}`}>
                  <CafeAvatar kind={order.customer.avatar} mood={mood} className="h-10 w-10" />
                  {order.isCouple && (
                    <CafeAvatar kind={order.partnerAvatar ?? 'meera'} mood={mood} className="h-10 w-10" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-[11px] font-extrabold leading-tight text-ink">
                    {order.isCouple ? `${order.customer.name}` : order.customer.name}
                  </span>
                  {order.isCouple && (
                    <span className="block truncate text-[11px] font-extrabold leading-tight text-ink">
                      &amp; {order.partnerName} <span aria-hidden="true">🤍</span>
                    </span>
                  )}
                  <span className="block truncate text-[9px] font-bold leading-tight text-brown/80">
                    {isLeaving ? 'Leaving…' : isReacting ? 'Reacting…' : order.isCouple ? 'Together at the usual spot' : `${DRINK_LABELS[order.drink]} · ${cupLabel(order.cup)}`}
                  </span>
                </span>
                {order.isCouple && (
                  <span className="cafe-heart-pop pointer-events-none absolute -right-1 -top-2 text-base" aria-hidden="true">🤍</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active order */}
        {activeOrder && (
          <motion.section
            key={activeOrder.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className={`shrink-0 rounded-2xl border-2 p-2 shadow-soft ${
              activeOrder.isCouple ? 'border-tangerine/70 bg-[#FFF7E6]' : 'border-brown/15 bg-[#FFF8EC]'
            }`}
            aria-label="Selected customer order"
          >
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-burnt">
                  {activeOrder.isCouple ? 'Together at the usual spot 🤍' : `Order #${served + 1}`}
                </p>
                <p className="truncate font-display text-sm font-extrabold leading-tight text-ink">
                  {activeOrder.isCouple ? `${activeOrder.customer.name} & ${activeOrder.partnerName}` : activeOrder.customer.name}
                </p>
                <p className="mt-0.5 font-hand text-[1.05rem] leading-tight text-ink sm:text-[1.15rem]">
                  {feedbackForActive ? feedbackForActive.remark : reactionForActive ? reactionForActive : activeOrder.line}
                </p>
              </div>
              <div className="w-[8.5rem] shrink-0 rounded-xl border border-dashed border-brown/25 bg-[#FFFDF7] px-2 py-1 text-[10px] font-bold leading-snug text-brown sm:w-[10rem]">
                <p className="text-[9px] font-extrabold uppercase tracking-wider text-burnt">Order slip</p>
                <p><span className="text-ink">Cup:</span> {cupLabel(activeOrder.cup)}</p>
                <p><span className="text-ink">Drink:</span> {DRINK_LABELS[activeOrder.drink]}</p>
                <p><span className="text-ink">Add-ins:</span> {addInListText(activeOrder.ingredients)}</p>
                <p><span className="text-ink">Snacks:</span> {snacksListText(activeOrder.snacks)}</p>
              </div>
            </div>
            {feedbackForActive && (
              <p className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                feedbackForActive.quality === 'perfect' ? 'bg-[#DCEBCB] text-forest' : feedbackForActive.quality === 'partial' ? 'bg-[#FCE7CA] text-ink' : 'bg-[#FBE4DF] text-[#964538]'
              }`} role="status">
                {QUALITY_LABEL[feedbackForActive.quality]}
              </p>
            )}
          </motion.section>
        )}

        {/* Preparation area */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl border border-brown/15 bg-[#FFF8EC]/90 p-2">
          <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
            <div className="grid gap-1.5">
              {/* Cup + drink */}
              <div className="grid grid-cols-2 gap-1.5">
                {CUP_OPTIONS.map((option) => (
                  <button key={option.id} type="button" disabled={disabledPrep} onClick={() => chooseCup(option.id)} aria-label={option.label} aria-pressed={prepared.cup === option.id} className={toneButton(prepared.cup === option.id)}>
                    <span className="h-5 w-5 overflow-hidden rounded-full border border-brown/25" style={{ backgroundColor: option.color }} aria-hidden="true" />
                    {option.label.split(' ')[0]}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(['coffee', 'tea'] as DrinkId[]).map((drink) => (
                  <button key={drink} type="button" disabled={disabledPrep} onClick={() => chooseDrink(drink)} aria-label={DRINK_LABELS[drink]} aria-pressed={prepared.drink === drink} className={toneButton(prepared.drink === drink)}>
                    <span aria-hidden="true">{drink === 'coffee' ? '☕' : '🍵'}</span> {DRINK_LABELS[drink]}
                  </button>
                ))}
              </div>
              {/* Add-ins */}
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Add-ins">
                {ADDIN_ORDER.map((addIn) => {
                  const allowed = allowedNow.includes(addIn);
                  const selected = prepared.ingredients.includes(addIn);
                  return (
                    <button
                      key={addIn}
                      type="button"
                      disabled={disabledPrep || !allowed}
                      onClick={() => toggleAddIn(addIn)}
                      aria-pressed={selected}
                      className={`min-h-[40px] flex-1 rounded-xl border-2 px-1.5 py-1 text-[11px] font-extrabold transition ${
                        selected ? 'border-tangerine bg-[#FFF0D4] text-ink' : 'border-brown/15 bg-[#FFFDF7] text-brown'
                      } ${!allowed ? 'cursor-not-allowed opacity-35' : disabledPrep ? 'opacity-50' : 'active:scale-95'}`}
                    >
                      <span aria-hidden="true">{ADDIN_EMOJI[addIn]}</span> {ADDIN_LABELS[addIn]}
                    </button>
                  );
                })}
              </div>
              {/* Snacks */}
              <div className="grid grid-cols-2 gap-1.5">
                {([
                  { kind: 'samosa' as const, label: 'Samosa', icon: '🥟' },
                  { kind: 'biscuit' as const, label: 'Biscuit', icon: '🍪' },
                ]).map((item) => (
                  <div key={item.kind} className="flex min-h-[44px] items-center justify-between rounded-xl border-2 border-brown/15 bg-[#FFFDF7] px-2 py-1 text-[11px] font-extrabold text-ink">
                    <span><span aria-hidden="true">{item.icon}</span> {item.label}</span>
                    <span className="flex items-center gap-1">
                      <button type="button" disabled={disabledPrep} onClick={() => changeSnack(item.kind, -1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-brown/20 bg-cream text-base leading-none disabled:opacity-40" aria-label={`One less ${item.label}`}>−</button>
                      <span className="w-4 text-center">{prepared.snacks[item.kind]}</span>
                      <button type="button" disabled={disabledPrep} onClick={() => changeSnack(item.kind, 1)} className="flex h-8 w-8 items-center justify-center rounded-full border border-brown/20 bg-cream text-base leading-none disabled:opacity-40" aria-label={`One more ${item.label}`}>+</button>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Live preview */}
            <div className="flex flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-brown/20 bg-cream/60 p-2 sm:flex-col sm:gap-1">
              <div className="flex shrink-0 items-end gap-1">
                <CupArt cup={prepared.cup} drink={prepared.drink} filled={prepared.poured} className="h-16 w-14 sm:h-20 sm:w-16" />
                {prepared.snacks.samosa > 0 && <span className="text-xl" aria-hidden="true">🥟<span className="text-xs font-extrabold">×{prepared.snacks.samosa}</span></span>}
                {prepared.snacks.biscuit > 0 && <BiscuitArt className="h-7 w-7" />}
              </div>
              <p className="hidden text-center text-[10px] font-extrabold leading-tight text-brown sm:block">
                {prepared.pouring
                  ? 'Pouring…'
                  : prepared.poured
                    ? 'Poured and ready 🤍'
                    : prepared.cup && prepared.drink
                      ? 'Tap Pour when ready'
                      : 'Pick a cup and drink'}
              </p>
              <button
                type="button"
                onClick={pour}
                disabled={disabledPrep || !prepared.cup || !prepared.drink || prepared.poured || prepared.pouring}
                className="min-h-[40px] w-full max-w-[10rem] rounded-xl border-2 border-burnt/40 bg-tangerine px-2 py-1.5 text-xs font-extrabold text-ink shadow-soft transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:max-w-none"
              >
                {prepared.pouring ? 'Pouring…' : prepared.poured ? 'Poured ✓' : 'Pour'}
              </button>
            </div>
          </div>
        </div>

        {/* Action bar: Serve + playful rejection */}
        <div className="grid shrink-0 grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-1.5 pb-[max(0.25rem,env(safe-area-inset-bottom))] sm:gap-2">
          <button
            type="button"
            onClick={serveOrder}
            disabled={!readyToServe || disabledPrep}
            className="min-h-[48px] rounded-2xl bg-tangerine px-3 py-2 text-sm font-extrabold text-ink shadow-soft transition hover:bg-[#f0a64e] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Serve {activeOrder?.isCouple ? 'them 🤍' : 'order'} {readyToServe ? '✓' : ''}
          </button>
          <button
            type="button"
            onClick={rejectOrder}
            disabled={disabledPrep}
            className="min-h-[48px] rounded-2xl border-2 border-[#C45B4A]/45 bg-[#FBE4DF] px-2 py-2 text-[13px] font-extrabold text-[#964538] shadow-soft transition hover:bg-[#f6d3cc] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45"
          >
            No food for you! 😂
          </button>
        </div>

        {/* Paused overlay */}
        {paused && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#3b2a20]/55 p-4 backdrop-blur-[2px]">
            <div className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#FCE3C0] text-2xl" aria-hidden="true">☕</div>
              <h2 className="mt-2 font-display text-2xl font-extrabold">Paused for a moment</h2>
              <p className="mt-1 text-sm font-semibold text-brown">
                The café can wait. {mode === 'timed' ? 'Your timer is stopped.' : 'Your customers will stay right here.'}
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                  Resume shift
                </button>
                <button type="button" onClick={() => startShift(mode)} className="btn-secondary w-full">
                  Restart shift
                </button>
                <button type="button" onClick={() => finishShift(servedRef.current, perfectRef.current, mode)} className="btn-secondary w-full">
                  Finish shift
                </button>
                <Link to="/village" onClick={() => playSfx('click')} className="btn-ghost w-full">
                  Exit to the village
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

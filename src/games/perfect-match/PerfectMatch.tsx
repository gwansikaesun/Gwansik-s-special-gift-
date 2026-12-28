import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import type { MatchDifficulty } from '../../types';
import { personalConfig } from '../../config/personal';
import { gameCopy } from '../../config/messages';
import { formatClock } from '../../utils/date';
import { useProgress } from '../../context/ProgressContext';
import { useAudio } from '../../context/AudioContext';
import { ConfettiBurst } from '../../components/ui/ConfettiBurst';
import { Glyph, type GlyphName } from '../../components/illustrations/Glyphs';

type MatchPhase = 'ready' | 'playing' | 'paused' | 'over';

interface MatchCard {
  uid: string;
  pairId: string;
  label: string;
  glyph: GlyphName;
  flipped: boolean;
  matched: boolean;
}

interface CardDefinition {
  id: string;
  label: string;
  glyph: GlyphName;
}

interface MatchResult {
  difficulty: MatchDifficulty;
  moves: number;
  seconds: number;
  newRecord: boolean;
  lovePointsEarned: number;
  message: string;
}

interface DifficultyMeta {
  id: MatchDifficulty;
  title: string;
  pairs: number;
  blurb: string;
}

/* The twelve original card illustrations: food, drinks, little joys and us. */
const CARD_DEFINITIONS: CardDefinition[] = [
  { id: 'tangerine', label: 'Tangerine', glyph: 'tangerine' },
  { id: 'coffee', label: 'Coffee cup', glyph: 'coffee' },
  { id: 'tea', label: 'Tea cup', glyph: 'tea' },
  { id: 'samosa', label: 'Samosa', glyph: 'samosa' },
  { id: 'headphones', label: 'Headphones', glyph: 'headphones' },
  { id: 'heart', label: 'Heart', glyph: 'heart' },
  { id: 'flower', label: 'Flower', glyph: 'flower' },
  { id: 'ticket', label: 'Movie ticket', glyph: 'ticket' },
  { id: 'letter', label: 'Love letter', glyph: 'letter' },
  { id: 'icecream', label: 'Ice cream', glyph: 'icecream' },
  { id: 'butterfly', label: 'Butterfly', glyph: 'butterfly' },
  { id: 'food', label: 'Food bowl', glyph: 'food' },
];

const DIFFICULTIES: DifficultyMeta[] = [
  { id: 'easy', title: 'Easy', pairs: 6, blurb: '6 pairs · 12 cards' },
  { id: 'medium', title: 'Medium', pairs: 8, blurb: '8 pairs · 16 cards' },
  { id: 'hard', title: 'Hard', pairs: 12, blurb: '12 pairs · 24 cards' },
];

const DIFFICULTY_LABEL: Record<MatchDifficulty, string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const MISMATCH_MS = 900;
const COMPLETE_DELAY_MS = 850;
const CELEBRATION_MS = 1600;

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
};

const celebrationTextsFor = (label: string, index: number): string => {
  const options = [
    `Perfect match! ${label} 🤍`,
    `Aww, the ${label.toLowerCase()} pair found each other!`,
    `Semma match! ${label} ✨`,
    `Another little pair: ${label}.`,
  ];
  return options[index % options.length];
};

export default function PerfectMatch() {
  const { state, recordMatch } = useProgress();
  const { playSfx } = useAudio();
  const people = personalConfig.people;
  const completeMessages = gameCopy.match.completeMessages;

  const [difficulty, setDifficulty] = useState<MatchDifficulty>('easy');
  const difficultyRef = useRef<MatchDifficulty>('easy');
  const [phase, setPhase] = useState<MatchPhase>('ready');
  const phaseRef = useRef<MatchPhase>('ready');
  const [cards, setCards] = useState<MatchCard[]>([]);
  const cardsRef = useRef<MatchCard[]>([]);
  const [moves, setMoves] = useState(0);
  const movesRef = useRef(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedMsRef = useRef(0);
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const [locked, setLocked] = useState(false);
  const lockedRef = useRef(false);
  const [celebration, setCelebration] = useState<{ id: number; text: string } | null>(null);
  const [result, setResult] = useState<MatchResult | null>(null);
  const [burstKey, setBurstKey] = useState(0);

  const deckSerialRef = useRef(0);
  const celebrationSerialRef = useRef(0);
  const celebrationIndexRef = useRef(0);
  const completionIndexRef = useRef(0);
  const mismatchTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);

  phaseRef.current = phase;
  difficultyRef.current = difficulty;
  cardsRef.current = cards;
  movesRef.current = moves;
  elapsedMsRef.current = elapsedMs;
  startedRef.current = started;
  lockedRef.current = locked;

  const commitCards = (next: MatchCard[]) => {
    cardsRef.current = next;
    setCards(next);
  };

  const setLockState = (value: boolean) => {
    lockedRef.current = value;
    setLocked(value);
  };

  const clearRoundTimers = () => {
    if (mismatchTimerRef.current !== null) {
      window.clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    if (completeTimerRef.current !== null) {
      window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    if (celebrationTimerRef.current !== null) {
      window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
  };

  const buildDeck = (mode: MatchDifficulty): MatchCard[] => {
    const meta = DIFFICULTIES.find((item) => item.id === mode) ?? DIFFICULTIES[0];
    deckSerialRef.current += 1;
    const serial = deckSerialRef.current;
    const chosen = shuffle(CARD_DEFINITIONS).slice(0, meta.pairs);
    const deck: MatchCard[] = [];
    chosen.forEach((definition, pairIndex) => {
      for (let copy = 0; copy < 2; copy += 1) {
        deck.push({
          uid: `${definition.id}-${serial}-${pairIndex}-${copy}`,
          pairId: definition.id,
          label: definition.label,
          glyph: definition.glyph,
          flipped: false,
          matched: false,
        });
      }
    });
    return shuffle(deck);
  };

  const finishRound = (finalMoves: number) => {
    if (phaseRef.current !== 'playing') return;
    clearRoundTimers();
    phaseRef.current = 'over';
    setPhase('over');
    setLockState(false);
    setCelebration(null);

    const seconds = Math.max(1, Math.round(elapsedMsRef.current / 1000));
    const finalDifficulty = difficultyRef.current;
    const summary = recordMatch({ difficulty: finalDifficulty, moves: finalMoves, seconds });

    let message = 'Every pair found its match. 🤍';
    if (completeMessages.length > 0) {
      message = completeMessages[completionIndexRef.current % completeMessages.length];
      completionIndexRef.current += 1;
    }

    setResult({
      difficulty: finalDifficulty,
      moves: finalMoves,
      seconds,
      newRecord: summary.newRecord,
      lovePointsEarned: summary.lovePointsEarned,
      message,
    });

    if (summary.newRecord) {
      setBurstKey((key) => key + 1);
      playSfx('levelup');
    } else {
      playSfx('success');
    }
  };

  const startRound = (mode: MatchDifficulty) => {
    clearRoundTimers();
    difficultyRef.current = mode;
    setDifficulty(mode);
    phaseRef.current = 'playing';
    setPhase('playing');
    setLockState(false);
    commitCards(buildDeck(mode));
    movesRef.current = 0;
    setMoves(0);
    elapsedMsRef.current = 0;
    setElapsedMs(0);
    startedRef.current = false;
    setStarted(false);
    setCelebration(null);
    setResult(null);
    setBurstKey(0);
    playSfx('click');
  };

  const goReady = () => {
    clearRoundTimers();
    phaseRef.current = 'ready';
    setPhase('ready');
    setLockState(false);
    commitCards([]);
    movesRef.current = 0;
    setMoves(0);
    elapsedMsRef.current = 0;
    setElapsedMs(0);
    startedRef.current = false;
    setStarted(false);
    setCelebration(null);
    setResult(null);
    setBurstKey(0);
    playSfx('click');
  };

  const togglePause = useCallback(() => {
    if (phaseRef.current === 'playing') {
      phaseRef.current = 'paused';
      setPhase('paused');
      playSfx('soft');
    } else if (phaseRef.current === 'paused') {
      phaseRef.current = 'playing';
      setPhase('playing');
      playSfx('click');
    }
  }, [playSfx]);

  const allMatched = phase === 'playing' && cards.length > 0 && cards.every((card) => card.matched);

  /* Timer starts with the first flip and pauses with the game. */
  useEffect(() => {
    if (phase !== 'playing' || !started || allMatched) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.8, Math.max(0, (now - last) / 1000));
      last = now;
      setElapsedMs((prev) => prev + dt * 1000);
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, started, allMatched]);

  /* P or Esc pauses/resumes; ignored while typing or inside other dialogs. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && target.closest('input, textarea, select, [contenteditable="true"]')) return;
      const key = event.key;
      const isPauseKey = key === 'p' || key === 'P' || key === 'Escape';
      if (!isPauseKey) return;

      if (phaseRef.current === 'paused') {
        event.preventDefault();
        togglePause();
        return;
      }
      if (phaseRef.current !== 'playing') return;
      if (target instanceof HTMLElement && target.closest('[role="dialog"]')) return;
      event.preventDefault();
      togglePause();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [togglePause]);

  /* Auto-pause when the tab becomes hidden. */
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && phaseRef.current === 'playing') {
        phaseRef.current = 'paused';
        setPhase('paused');
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  /* Lock page scrolling only while a round is active. */
  useEffect(() => {
    if (phase !== 'playing' && phase !== 'paused') return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [phase]);

  /* Clean up all timers when leaving the game. */
  useEffect(
    () => () => {
      if (mismatchTimerRef.current !== null) window.clearTimeout(mismatchTimerRef.current);
      if (completeTimerRef.current !== null) window.clearTimeout(completeTimerRef.current);
      if (celebrationTimerRef.current !== null) window.clearTimeout(celebrationTimerRef.current);
    },
    [],
  );

  const flipCard = (uid: string) => {
    if (phaseRef.current !== 'playing' || lockedRef.current) return;
    const current = cardsRef.current;
    const card = current.find((item) => item.uid === uid);
    if (!card || card.matched || card.flipped) return;

    if (!startedRef.current) {
      startedRef.current = true;
      setStarted(true);
    }
    playSfx('page');

    const open = current.filter((item) => item.flipped && !item.matched);
    if (open.length === 0) {
      commitCards(current.map((item) => (item.uid === uid ? { ...item, flipped: true } : item)));
      return;
    }

    const first = open[0];
    const next = current.map((item) => (item.uid === uid ? { ...item, flipped: true } : item));
    const nextMoves = movesRef.current + 1;
    movesRef.current = nextMoves;
    setMoves(nextMoves);

    if (first.pairId === card.pairId) {
      const matched = next.map((item) =>
        item.pairId === card.pairId ? { ...item, matched: true, flipped: true } : item,
      );
      commitCards(matched);
      playSfx('catch');

      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current);
        celebrationTimerRef.current = null;
      }
      celebrationSerialRef.current += 1;
      setCelebration({
        id: celebrationSerialRef.current,
        text: celebrationTextsFor(card.label, celebrationIndexRef.current),
      });
      celebrationIndexRef.current += 1;
      celebrationTimerRef.current = window.setTimeout(() => {
        celebrationTimerRef.current = null;
        setCelebration(null);
      }, CELEBRATION_MS);

      if (matched.every((item) => item.matched)) {
        setLockState(true);
        completeTimerRef.current = window.setTimeout(() => {
          completeTimerRef.current = null;
          finishRound(nextMoves);
        }, COMPLETE_DELAY_MS);
      }
      return;
    }

    // Not a pair: show the second card for a moment, then turn both back.
    commitCards(next);
    setLockState(true);
    mismatchTimerRef.current = window.setTimeout(() => {
      mismatchTimerRef.current = null;
      const reverted = cardsRef.current.map((item) =>
        item.flipped && !item.matched ? { ...item, flipped: false } : item,
      );
      commitCards(reverted);
      setLockState(false);
    }, MISMATCH_MS);
  };

  const selectedMeta = DIFFICULTIES.find((item) => item.id === difficulty) ?? DIFFICULTIES[0];
  const selectedRecord = state.highScores.match[difficulty];
  const roundRecord = result ? state.highScores.match[result.difficulty] : null;

  const pairsFound = cards.filter((card) => card.matched).length / 2;
  const totalPairs = cards.length / 2;
  const activeRecord = state.highScores.match[difficulty];

  const activeRound = phase === 'playing' || phase === 'paused';
  const gridClass =
    difficulty === 'hard'
      ? 'grid-cols-6 gap-1.5 sm:gap-2.5'
      : difficulty === 'medium'
        ? 'grid-cols-4 gap-2 sm:gap-2.5'
        : 'grid-cols-4 gap-2 sm:gap-2.5';
  const maxWidthClass =
    difficulty === 'easy' ? 'max-w-[420px]' : difficulty === 'medium' ? 'max-w-[440px]' : 'max-w-[560px]';

  return (
    <div className={activeRound ? 'fixed inset-0 z-[80] flex flex-col bg-[#F9E7CD] p-2 sm:p-3' : 'mx-auto w-full max-w-3xl'}>
      <div
        className={`relative overflow-hidden rounded-[1.75rem] border-2 border-brown/20 bg-[#F9E7CD] shadow-lift ${
          activeRound ? 'flex min-h-0 flex-1 flex-col' : ''
        }`}
      >
        <div className={activeRound ? 'm-2 flex min-h-0 flex-1 flex-col rounded-[1.5rem] sm:m-3' : 'm-3 rounded-[1.5rem] sm:m-4'}>
          {/* ───────────── Ready ───────────── */}
          {phase === 'ready' && (
            <div className="paper-card rounded-[1.5rem] p-4 text-center sm:p-6">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-brown/15 bg-[#FCE3C0]" aria-hidden="true">
                <Glyph name="headphones" className="h-9 w-9" />
              </div>
              <p className="mt-2 font-hand text-2xl leading-none text-burnt">A little game for my favourite memory.</p>
              <h2 className="mt-1 font-display text-[1.6rem] font-extrabold leading-tight sm:text-2xl">
                Ready to find the pairs, yen {people.nicknames.pavii}?
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-xs font-semibold leading-relaxed text-brown sm:text-sm">
                Flip two cards at a time. If they match, they stay face up. Find every pair to finish. Fewer moves —
                or the same moves in less time — set a new record.
              </p>

              <div className="mx-auto mt-3.5 grid max-w-lg grid-cols-3 gap-2" role="radiogroup" aria-label="Choose a difficulty">
                {DIFFICULTIES.map((item) => {
                  const record = state.highScores.match[item.id];
                  const selected = difficulty === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setDifficulty(item.id);
                        difficultyRef.current = item.id;
                        playSfx('click');
                      }}
                      className={`rounded-2xl border-2 px-2 py-2.5 text-center transition active:scale-[0.98] ${
                        selected
                          ? 'border-tangerine bg-[#FCE7CA] text-ink shadow-soft'
                          : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                      }`}
                    >
                      <span className="block font-display text-sm font-extrabold">{item.title}</span>
                      <span className="mt-0.5 block text-[10px] font-extrabold opacity-85">{item.blurb}</span>
                      <span className="mt-1 block text-[9px] font-bold leading-tight text-brown/80">
                        {record ? `Best ${record.moves} moves · ${formatClock(record.time)}` : 'No record yet'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button type="button" onClick={() => startRound(difficulty)} className="btn-primary mt-4 w-full sm:mx-auto sm:w-auto sm:px-10" autoFocus>
                Start matching 🤍
              </button>
              <p className="mt-2 text-[11px] font-extrabold text-brown/80">
                {selectedMeta.title} mode · {selectedMeta.blurb}
                {selectedRecord ? ` · Best: ${selectedRecord.moves} moves in ${formatClock(selectedRecord.time)}` : ''}
              </p>
              <p className="mt-2 text-[11px] font-semibold leading-relaxed text-brown/75">
                Take your time. There is no penalty for thinking, and you can pause whenever you like.
              </p>
            </div>
          )}

          {/* ───────────── Playing / Paused ───────────── */}
          {(phase === 'playing' || phase === 'paused') && (
            <div className="paper-card flex min-h-0 flex-1 flex-col rounded-[1.5rem] p-2.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-ink shadow-soft">
                    Moves {moves}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-ink shadow-soft"
                    aria-label={`Time ${formatClock(Math.floor(elapsedMs / 1000))}`}
                  >
                    ⏱ {formatClock(Math.floor(elapsedMs / 1000))}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 text-brown shadow-soft">
                    Pairs {pairsFound}/{totalPairs}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE7CA] px-2.5 py-1 text-ink">
                    {DIFFICULTY_LABEL[difficulty]}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="hidden rounded-full bg-cream/80 px-2.5 py-1 text-[11px] font-extrabold text-brown md:inline">
                    Best {activeRecord ? `${activeRecord.moves} moves · ${formatClock(activeRecord.time)}` : '—'}
                  </span>
                  <button
                    type="button"
                    onClick={goReady}
                    className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-xs font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95"
                    aria-label="Exit round and return to the card table"
                  >
                    ← Exit
                  </button>
                  <button
                    type="button"
                    onClick={() => startRound(difficulty)}
                    className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-2.5 text-sm font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95"
                    aria-label="Restart round"
                  >
                    ↺
                  </button>
                  <button
                    type="button"
                    onClick={togglePause}
                    disabled={phase === 'paused'}
                    className="inline-flex h-10 min-w-[44px] items-center justify-center rounded-full border border-brown/15 bg-cream/95 px-3 text-sm font-extrabold text-brown shadow-soft transition hover:bg-cream active:scale-95 disabled:opacity-45"
                    aria-label="Pause game (P)"
                  >
                    ❚❚
                  </button>
                </div>
              </div>

              <p className="mt-2 text-center text-[11px] font-bold text-brown/80 sm:text-xs">
                {started ? 'Find the matching pairs. Matched cards stay face up.' : 'Flip any card to start the timer.'}
              </p>

              <div className="mt-1.5 flex min-h-[34px] items-center justify-center">
                <AnimatePresence mode="wait">
                  {celebration && phase === 'playing' && (
                    <motion.p
                      key={celebration.id}
                      initial={{ opacity: 0, y: 6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -5, scale: 0.97 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-full border-2 border-tangerine/50 bg-[#FFF3DF] px-4 py-1.5 text-center text-xs font-extrabold text-ink shadow-soft"
                      role="status"
                      aria-live="polite"
                    >
                      {celebration.text}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex min-h-0 flex-1 items-center overflow-y-auto overscroll-contain px-0.5 py-1">
              <div className={`relative mx-auto my-auto grid w-full ${gridClass} ${maxWidthClass}`} role="group" aria-label={`Memory cards, ${totalPairs} pairs, ${DIFFICULTY_LABEL[difficulty]} mode`}>
                {cards.map((card, index) => {
                  const faceUp = card.flipped || card.matched;
                  const label = faceUp
                    ? `${card.label} card${card.matched ? ', matched' : ', face up'}`
                    : `Hidden card ${index + 1}`;
                  return (
                    <button
                      key={card.uid}
                      type="button"
                      onClick={() => flipCard(card.uid)}
                      aria-label={label}
                      aria-disabled={locked || card.matched}
                                                className={`card-3d relative block aspect-[4/5] w-full rounded-[1.1rem] p-0 text-left transition ${
                        card.matched ? 'match-pop cursor-default ring-2 ring-tangerine/70' : locked ? 'cursor-wait' : 'cursor-pointer hover:-translate-y-0.5'
                      }`}
                    >
                      <span className={`card-3d-inner ${faceUp ? 'is-flipped' : ''}`}>
                        {/* Back face: warm tangerine pattern */}
                        <span
                          className="card-face flex items-center justify-center border-2 border-[#A9642C]/50 bg-gradient-to-br from-[#EDA34A] via-[#DE8B36] to-[#C97835] shadow-soft"
                          style={{
                            backgroundImage:
                              'radial-gradient(rgba(255,245,228,0.28) 1.4px, transparent 1.6px), linear-gradient(135deg, #EDA34A 0%, #DE8B36 52%, #C97835 100%)',
                            backgroundSize: '13px 13px, 100% 100%',
                          }}
                          aria-hidden="true"
                        >
                          <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FFF5E4]/70 bg-[#FFF5E4]/90 shadow-sm sm:h-11 sm:w-11">
                            <Glyph name="tangerine" className="h-6 w-6 sm:h-9 sm:w-9" />
                          </span>
                        </span>

                        {/* Front face: the original illustration and its name */}
                        <span
                          className={`card-face card-face-back flex flex-col items-center justify-center gap-0.5 border-2 p-1 sm:gap-1 sm:border-[3px] sm:p-1.5 ${
                            card.matched ? 'border-tangerine bg-[#FFF3DF]' : 'border-[#E2BE8E] bg-[#FFFDF7]'
                          }`}
                          aria-hidden="true"
                        >
                          <Glyph name={card.glyph} className="h-7 w-7 shrink-0 sm:h-11 sm:w-11" />
                          <span className="line-clamp-2 text-center text-[8px] font-extrabold leading-[1.05] text-brown sm:text-[11px]">
                            {card.label}
                          </span>
                          {card.matched && (
                            <span className="absolute right-1.5 top-1.5 text-[11px]" aria-hidden="true">
                              💛
                            </span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
              </div>
              <p className="mt-1.5 shrink-0 text-center text-[11px] font-semibold leading-relaxed text-brown/75 sm:mt-2">
                {locked && phase === 'playing' ? 'Look closely...' : 'P pauses the game. Take all the time you need.'}
              </p>
            </div>
          )}

          {/* ───────────── Result ───────────── */}
          {phase === 'over' && result && (
            <div className="relative">
              <ConfettiBurst burstKey={burstKey} className="z-30" />
              <motion.div
                key="match-result"
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="paper-card rounded-[1.5rem] p-4 text-center shadow-lift sm:p-6"
                role="region"
                aria-label="Perfect Match result"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-tangerine/40 bg-[#FFF0D4]" aria-hidden="true">
                  <Glyph name="heart" className="h-8 w-8" />
                </div>
                <p className="mt-1.5 font-hand text-2xl leading-none text-burnt">
                  {result.newRecord ? 'New record!' : 'All matched!'}
                </p>
                <h2 className="mt-1 font-display text-[1.6rem] font-extrabold leading-tight sm:text-2xl">
                  {result.newRecord
                    ? `Semma memory, yen ${people.nicknames.pavii}!`
                    : `Every pair found its match, yen ${people.nicknames.pavii}.`}
                </h2>
                <p className="mx-auto mt-2 max-w-md font-hand text-[1.5rem] leading-snug text-ink">{result.message}</p>

                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-2xl border border-brown/15 bg-cream/80 px-2 py-2">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-brown/70">Time</p>
                    <p className="font-display text-2xl font-extrabold leading-tight text-ink">{formatClock(result.seconds)}</p>
                  </div>
                  <div className="rounded-2xl border border-brown/15 bg-cream/80 px-2 py-2">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-brown/70">Moves</p>
                    <p className="font-display text-2xl font-extrabold leading-tight text-ink">{result.moves}</p>
                  </div>
                  <div className="rounded-2xl border border-brown/15 bg-cream/80 px-2 py-2">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-brown/70">Mode</p>
                    <p className="font-display text-xl font-extrabold leading-tight text-ink sm:pt-1">
                      {DIFFICULTY_LABEL[result.difficulty]}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-brown/15 bg-cream/80 px-2 py-2">
                    <p className="text-[9px] font-extrabold uppercase tracking-wider text-brown/70">Best record</p>
                    <p className="pt-1 text-[11px] font-extrabold leading-tight text-ink">
                      {roundRecord ? `${roundRecord.moves} moves · ${formatClock(roundRecord.time)}` : '—'}
                    </p>
                  </div>
                </div>

                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FCE7CA] px-3.5 py-1.5 text-sm font-extrabold text-ink">
                  <Glyph name="heart" className="h-4 w-4" /> +{result.lovePointsEarned} Love Points
                  {result.newRecord && <span className="text-[11px] font-bold text-brown">· includes +5 for the new record</span>}
                </p>

                <div className="mt-4 flex flex-col gap-2">
                  <button type="button" onClick={() => startRound(result.difficulty)} className="btn-primary w-full" autoFocus>
                    Play again 🤍
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={goReady} className="btn-secondary w-full px-3">
                      Change difficulty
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

      {/* Records + how to play (hidden during an active round) */}
      {!activeRound && (
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <section className="paper-card rounded-[1.5rem] p-4" aria-labelledby="match-records-title">
          <h2 id="match-records-title" className="font-display text-lg font-extrabold">
            Your best records
          </h2>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
            A record is saved for each difficulty when you use fewer moves, or the same moves in less time.
          </p>
          <ul className="mt-2.5 space-y-2">
            {DIFFICULTIES.map((item) => {
              const record = state.highScores.match[item.id];
              return (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-brown/15 bg-cream/70 px-3 py-2"
                >
                  <span>
                    <span className="block text-xs font-extrabold text-ink">{item.title}</span>
                    <span className="block text-[10px] font-bold text-brown/75">{item.blurb}</span>
                  </span>
                  <span className="text-right text-[11px] font-extrabold text-brown">
                    {record ? (
                      <>
                        {record.moves} moves
                        <span className="block text-[10px] font-bold text-brown/75">in {formatClock(record.time)}</span>
                      </>
                    ) : (
                      'No record yet'
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="paper-card rounded-[1.5rem] p-4" aria-labelledby="match-how-title">
          <h2 id="match-how-title" className="font-display text-lg font-extrabold">
            How to play
          </h2>
          <ul className="mt-2 space-y-1.5 text-xs font-bold leading-relaxed text-brown">
            <li><span className="text-ink">Flip two cards</span> at a time. A matching pair stays face up with a little celebration.</li>
            <li><span className="text-ink">Not a match?</span> Both cards turn back after a moment. Try to remember where they were.</li>
            <li><span className="text-ink">Every pair you find</span> adds to your moves, so a sharper memory means a better record.</li>
            <li><span className="text-ink">Easy</span> has 6 pairs, <span className="text-ink">Medium</span> has 8, and <span className="text-ink">Hard</span> has all 12 card friends.</li>
            <li><span className="text-ink">P</span> pauses the timer. <span className="text-ink">Esc</span> resumes from the pause screen.</li>
            <li>Each finished round earns Love Points and moves you toward the Keeper of Our Memories achievement.</li>
          </ul>
        </section>
      </div>
      )}

      {/* Pause overlay */}
      {phase === 'paused' && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#2e2015]/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="Game paused"
        >
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.22 }}
            className="paper-card w-full max-w-xs rounded-[1.6rem] p-5 text-center shadow-lift"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-cream" aria-hidden="true">
              <Glyph name="tangerine" className="h-9 w-9" />
            </div>
            <h2 className="mt-2 font-display text-2xl font-extrabold">Paused for a moment</h2>
            <p className="mt-1 text-sm font-semibold text-brown">
              No rush. The cards will stay right where you left them.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button type="button" onClick={togglePause} className="btn-primary w-full" autoFocus>
                Resume playing
              </button>
              <button type="button" onClick={() => startRound(difficulty)} className="btn-secondary w-full">
                Restart round
              </button>
              <button
                type="button"
                onClick={goReady}
                className="min-h-[44px] rounded-full px-4 py-2 text-xs font-extrabold text-brown underline decoration-brown/40 underline-offset-4 transition hover:text-ink"
              >
                Change difficulty
              </button>
              <Link to="/village" className="btn-ghost w-full" onClick={() => playSfx('click')}>
                Exit to the village
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

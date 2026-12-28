import { useEffect, useRef, useState } from 'react';
import type { LetterConfig } from '../config/schema';
import {
  LETTER_GROUPS,
  getLetterGroup,
  getLetterUnlockHint,
  isLetterUnlocked,
  letters,
} from '../config/letters';
import { personalConfig } from '../config/personal';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import { LetterReader } from '../features/letters/LetterReader';

export default function LettersPage() {
  const { state, openLetter } = useProgress();
  const { playSfx } = useAudio();
  const { addToast } = useToast();
  const [reading, setReading] = useState<LetterConfig | null>(null);
  const [opening, setOpening] = useState<LetterConfig | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const openedCount = letters.filter((letter) => state.openedLetters.includes(letter.id)).length;
  const unlockedCount = letters.filter((letter) =>
    isLetterUnlocked(letter, state.unlockedLetters, state.achievements),
  ).length;

  const handleOpen = (letter: LetterConfig) => {
    if (opening) return;
    if (!isLetterUnlocked(letter, state.unlockedLetters, state.achievements)) {
      const hint = getLetterUnlockHint(letter);
      addToast(hint || 'This envelope is still sealed. Keep playing in our little world and it will open for you. 🤍', {
        duration: 4800,
      });
      playSfx('soft');
      return;
    }
    playSfx('page');
    setOpening(letter);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const result = openLetter(letter.id);
      setOpening(null);
      if (result.ok) {
        setReading(letter);
        playSfx('magic');
      } else {
        addToast('This envelope is still sealed for now. 🤍', { duration: 3600 });
      }
    }, 760);
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A little cottage full of envelopes"
        title="Letters from Gwan-sik"
        subtitle={personalConfig.locations.letters.description}
        glyph={<Glyph name="letter" className="h-10 w-10" />}
        accent="rose"
      >
        <span className="chip px-3 py-2 text-sm">
          <Glyph name="letter" className="h-4 w-4" /> {openedCount} of {letters.length} envelopes opened
        </span>
        <span className="chip px-3 py-2 text-sm">🔓 {unlockedCount} unlocked</span>
      </PageHeader>

      <div className="mb-5 rounded-2xl border border-rose/40 bg-[#FDF1EC] px-4 py-3 text-xs font-bold leading-relaxed text-brown sm:text-sm">
        Comfort letters are always open. You never need to earn them, and once an envelope opens it stays open
        forever. Only the garden notes and a few bright-day letters are unlocked by playing.
      </div>

      <div className="space-y-8">
        {LETTER_GROUPS.map((group) => {
          const groupLetters = letters.filter((letter) => getLetterGroup(letter) === group.id);
          if (groupLetters.length === 0) return null;
          return (
            <section key={group.id} aria-labelledby={`letter-group-${group.id}`}>
              <div className="mb-3 flex items-center gap-3">
                <h2 id={`letter-group-${group.id}`} className="font-display text-xl font-extrabold sm:text-2xl">
                  {group.label}
                </h2>
                <span className="h-px flex-1 bg-brown/15" aria-hidden="true" />
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brown/70">
                  {groupLetters.length} {groupLetters.length === 1 ? 'envelope' : 'envelopes'}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groupLetters.map((letter) => {
                  const unlocked = isLetterUnlocked(letter, state.unlockedLetters, state.achievements);
                  const opened = state.openedLetters.includes(letter.id);
                  const isBirthday = letter.kind === 'birthday';
                  const isSpecial = letter.kind === 'special';
                  const hint = getLetterUnlockHint(letter);
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => handleOpen(letter)}
                      aria-label={
                        unlocked
                          ? `Open envelope: ${letter.title}${opened ? ', already opened' : ''}`
                          : `Sealed envelope: ${letter.title}. ${hint || 'Keep playing to unlock it.'} Tap for the unlock hint.`
                      }
                      title={unlocked ? letter.title : hint || 'Keep playing in our little world to unlock this envelope.'}
                      className={`paper-card group relative flex w-full flex-col rounded-[1.5rem] p-3.5 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[0.99] ${
                        isBirthday
                          ? 'border-2 border-[#D9A39A] bg-[#FDF0EA] ring-2 ring-rose/35'
                          : isSpecial
                            ? 'border-2 border-tangerine/45 bg-[#FFF5E7]'
                            : !unlocked
                              ? 'opacity-90'
                              : ''
                      }`}
                    >
                      {(isBirthday || isSpecial) && (
                        <span
                          className={`mb-2.5 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                            isBirthday
                              ? 'bg-rose/30 text-[#7E4139]'
                              : 'bg-tangerine/25 text-brown'
                          }`}
                        >
                          {isBirthday ? '🎂 The birthday letter · kept word for word' : '🍊 A letter for my Ae-sun'}
                        </span>
                      )}

                      {/* Envelope illustration */}
                      <div
                        className={`relative mx-auto w-full overflow-hidden rounded-[1.05rem] border-2 shadow-soft transition duration-300 group-hover:rotate-[-1deg] ${
                          !unlocked ? 'saturate-[0.35]' : ''
                        }`}
                        style={{
                          borderColor: `${letter.accent}99`,
                          background: `linear-gradient(160deg, #FFF9EE 0%, ${letter.accent}30 100%)`,
                        }}
                        aria-hidden="true"
                      >
                        <div className="relative aspect-[16/10]">
                          {/* Envelope flap */}
                          <div
                            className="absolute inset-x-0 top-0 h-[58%]"
                            style={{
                              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                              background: `linear-gradient(180deg, ${letter.accent}66 0%, ${letter.accent}33 100%)`,
                            }}
                          />
                          <div
                            className="absolute inset-x-0 top-0 h-[58%]"
                            style={{
                              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                              background: 'linear-gradient(180deg, rgba(255,255,255,0.32), rgba(255,255,255,0))',
                            }}
                          />
                          {/* Side folds */}
                          <div
                            className="absolute inset-0"
                            style={{
                              background: `linear-gradient(to top right, transparent 49.5%, ${letter.accent}26 50%, transparent 50.5%)`,
                            }}
                          />
                          {/* Wax seal */}
                          <div
                            className="absolute left-1/2 top-[58%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-cream bg-[#FFFDF8] text-2xl shadow-lift"
                            style={{ boxShadow: `0 0 0 4px ${letter.accent}45, 0 8px 14px -8px rgba(60,35,18,0.5)` }}
                          >
                            {unlocked ? letter.seal : '🔒'}
                          </div>
                          {isBirthday && (
                            <div className="absolute left-2 top-2 rounded-full bg-[#FFFDF8]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#8F4D45] shadow-soft">
                              For Pavii 🤍
                            </div>
                          )}
                          {!unlocked && (
                            <div className="absolute right-2 top-2 rounded-full bg-cream/90 px-2 py-0.5 text-[10px] font-extrabold text-brown shadow-soft">
                              Sealed
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-brown/10 bg-cream/80 px-3 py-1.5 text-[10px] font-extrabold text-brown">
                          <span>{unlocked ? (opened ? 'Opened · read again' : 'Ready to open') : 'Unlock by playing'}</span>
                          <span aria-hidden="true">{letter.kind === 'garden' ? '🌿' : '♡'}</span>
                        </div>
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-extrabold leading-snug">{letter.title}</h3>
                      <p className="mt-1 flex-1 text-xs font-semibold leading-relaxed text-brown">{letter.hint}</p>

                      {!unlocked ? (
                        <p className="mt-2.5 rounded-xl border border-brown/15 bg-cream/80 px-3 py-2 text-[11px] font-bold leading-snug text-brown">
                          🔒 {hint || 'Keep playing in our little world to unlock this envelope.'}
                        </p>
                      ) : (
                        <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-burnt">
                          {opened ? 'Read it again' : 'Open this envelope'} <span aria-hidden="true">→</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-7 text-center font-hand text-2xl text-brown">
        Take your time. Every envelope will wait for you. 🤍
      </p>

      {/* Gentle envelope-opening animation */}
      {opening && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-night/65 px-4 backdrop-blur-[2px]"
          role="status"
          aria-live="polite"
        >
          <div className="page-turn-in relative w-full max-w-sm overflow-hidden rounded-[1.75rem] border-2 border-tangerine/50 bg-cream p-6 text-center shadow-lift">
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-tangerine/25"
              aria-hidden="true"
            />
            <div
              className="animate-gentle-bounce relative mx-auto flex h-24 w-24 items-center justify-center rounded-full border-2 border-cream text-5xl shadow-lift"
              style={{ boxShadow: `0 0 0 5px ${opening.accent}55`, backgroundColor: `${opening.accent}33` }}
              aria-hidden="true"
            >
              {opening.seal}
            </div>
            <p className="relative mt-4 font-hand text-2xl leading-tight text-ink">Opening your envelope...</p>
            <p className="relative mt-1 font-display text-sm font-bold text-brown">{opening.title}</p>
            <div className="relative mx-auto mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="animate-gentle-bounce inline-block h-2 w-2 rounded-full bg-tangerine"
                  style={{ animationDelay: `${dot * 0.16}s` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {reading && <LetterReader letter={reading} onClose={() => setReading(null)} />}
    </div>
  );
}

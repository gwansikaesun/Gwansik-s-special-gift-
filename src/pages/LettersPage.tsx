import { useEffect, useRef, useState } from 'react';
import type { LetterConfig } from '../config/schema';
import { LETTER_GROUPS, getLetterGroup, letters } from '../config/letters';
import { personalConfig } from '../config/personal';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import { LetterReader } from '../features/letters/LetterReader';

export default function LettersPage() {
  const { playSfx } = useAudio();
  const [reading, setReading] = useState<LetterConfig | null>(null);
  const [opening, setOpening] = useState<LetterConfig | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const handleOpen = (letter: LetterConfig) => {
    if (opening) return;
    playSfx('page');
    setOpening(letter);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setOpening(null);
      setReading(letter);
      playSfx('magic');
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
        <span className="chip px-3 py-2 text-sm">Open any envelope, any time 🤍</span>
      </PageHeader>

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
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {groupLetters.map((letter) => {
                  const isBirthday = letter.kind === 'birthday';
                  const isSpecial = letter.kind === 'special';
                  return (
                    <button
                      key={letter.id}
                      type="button"
                      onClick={() => handleOpen(letter)}
                      aria-label={`Open envelope: ${letter.title}`}
                      title={letter.title}
                      className={`paper-card group relative flex w-full flex-col rounded-[1.5rem] p-3.5 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lift active:scale-[0.99] ${
                        isBirthday
                          ? 'border-2 border-[#D9A39A] bg-[#FDF0EA] ring-2 ring-rose/35'
                          : isSpecial
                            ? 'border-2 border-tangerine/45 bg-[#FFF5E7]'
                            : ''
                      }`}
                    >
                      {(isBirthday || isSpecial) && (
                        <span
                          className={`mb-2.5 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                            isBirthday ? 'bg-rose/30 text-[#7E4139]' : 'bg-tangerine/25 text-brown'
                          }`}
                        >
                          {isBirthday ? '🎂 The birthday letter · kept word for word' : '🍊 A letter for my Ae-sun'}
                        </span>
                      )}

                      {/* Envelope illustration */}
                      <div
                        className="relative mx-auto w-full overflow-hidden rounded-[1.05rem] border-2 shadow-soft transition duration-300 group-hover:rotate-[-1deg]"
                        style={{
                          borderColor: `${letter.accent}99`,
                          background: `linear-gradient(160deg, #FFF9EE 0%, ${letter.accent}30 100%)`,
                        }}
                        aria-hidden="true"
                      >
                        <div className="relative aspect-[16/10]">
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
                          <div
                            className="absolute inset-0"
                            style={{
                              background: `linear-gradient(to top right, transparent 49.5%, ${letter.accent}26 50%, transparent 50.5%)`,
                            }}
                          />
                          <div
                            className="absolute left-1/2 top-[58%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-cream bg-[#FFFDF8] text-2xl shadow-lift"
                            style={{ boxShadow: `0 0 0 4px ${letter.accent}45, 0 8px 14px -8px rgba(60,35,18,0.5)` }}
                          >
                            {letter.seal}
                          </div>
                          {isBirthday && (
                            <div className="absolute left-2 top-2 rounded-full bg-[#FFFDF8]/90 px-2 py-0.5 text-[10px] font-extrabold text-[#8F4D45] shadow-soft">
                              For Pavii 🤍
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 border-t border-brown/10 bg-cream/80 px-3 py-1.5 text-[10px] font-extrabold text-brown">
                          <span>Tap to open</span>
                          <span aria-hidden="true">{letter.kind === 'garden' ? '🌿' : '♡'}</span>
                        </div>
                      </div>

                      <h3 className="mt-3.5 font-display text-lg font-extrabold leading-snug">{letter.title}</h3>
                      <p className="mt-1 flex-1 text-xs font-semibold leading-relaxed text-brown">{letter.hint}</p>
                      <span className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-extrabold text-burnt">
                        Open this envelope <span aria-hidden="true">→</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      <p className="mt-7 text-center font-hand text-2xl text-brown">
        Take your time. Open one whenever you feel like it. 🤍
      </p>

      {/* Gentle envelope-opening animation */}
      {opening && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-night/65 px-4 backdrop-blur-[2px]"
          role="status"
          aria-live="polite"
        >
          <div className="page-turn-in relative w-full max-w-sm overflow-hidden rounded-[1.75rem] border-2 border-tangerine/50 bg-cream p-6 text-center shadow-lift">
            <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-tangerine/25" aria-hidden="true" />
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

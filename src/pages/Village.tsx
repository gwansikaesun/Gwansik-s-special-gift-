import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { EggId } from '../types';
import { personalConfig } from '../config/personal';
import { getDailyNoteForDate, eggMessages } from '../config/messages';
import { MAP_HEIGHT, MAP_WIDTH, villageLocations, type MapLocation } from '../config/village';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { formatLongDate } from '../utils/date';
import { VillageMapScene } from '../components/illustrations/VillageMapScene';
import { Glyph } from '../components/illustrations/Glyphs';

const SEASON_ICONS = { spring: '🌸', summer: '🌻', autumn: '🍂', winter: '❄️' } as const;

function mapPercent(x: number, y: number) {
  return { left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` };
}

function tooltipPosition(location: MapLocation): string {
  if (location.x > 650) return 'right-0';
  if (location.x < 200) return 'left-0';
  return 'left-1/2 -translate-x-1/2';
}

export default function Village() {
  const navigate = useNavigate();
  const { state, discoverEgg, toggleFavouriteNote } = useProgress();
  const { playSfx } = useAudio();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mapNote, setMapNote] = useState<string | null>(null);
  const noteTimerRef = useRef<number | null>(null);

  const season = state.season;
  const seasonCopy = personalConfig.seasons[season];
  const today = useMemo(() => new Date(), []);
  const dailyNote = useMemo(() => getDailyNoteForDate(today), [today]);
  const isNoteSaved = state.favouriteNotes.includes(dailyNote.id);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
    };
  }, []);

  const showMapNote = (text: string) => {
    setMapNote(text);
    if (noteTimerRef.current !== null) window.clearTimeout(noteTimerRef.current);
    noteTimerRef.current = window.setTimeout(() => setMapNote(null), 5200);
  };

  const handleGo = (location: MapLocation) => {
    playSfx('click');
    navigate(location.route);
  };

  const handleEgg = (eggId: EggId, text: string, sound: Parameters<typeof playSfx>[0] = 'soft') => {
    discoverEgg(eggId);
    playSfx(sound);
    showMapNote(text);
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <header className="mb-4 sm:mb-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="font-hand text-2xl leading-none text-burnt sm:text-3xl">Our Tangerine Days</p>
            <h1 className="mt-2 max-w-3xl text-[1.65rem] font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.55rem]">
              {personalConfig.greeting.village}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brown sm:text-base">
              Tap any little place on the map to step inside. There are games to play, letters to open, and a few tiny secrets hidden around.
            </p>
          </div>

          <Link
            to="/seasons"
            className="chip w-fit shrink-0 border-2 border-brown/15 bg-cream/85 px-3.5 py-2 text-sm shadow-soft transition hover:-translate-y-0.5 hover:border-burnt/40"
            aria-label={`Current season: ${seasonCopy.title}. Open the four seasons.`}
          >
            <span aria-hidden="true">{SEASON_ICONS[season]}</span>
            <span>{seasonCopy.title.split(' — ')[0]} is here</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[860px] items-start gap-4">
        {/* Illustrated map: the one and only village navigation */}
        <section aria-label="Illustrated village map">
          <div className="relative mx-auto w-full max-w-[780px] overflow-hidden rounded-[1.75rem] border-2 border-brown/25 bg-[#F9E8CF] shadow-lift sm:rounded-[2.25rem]">
            <div className="relative aspect-[4/5] w-full" style={{ touchAction: 'manipulation' }}>
              <VillageMapScene season={season} />

              <div
                className="pointer-events-none absolute inset-0 z-[5] rounded-[1.6rem] shadow-[inset_0_0_46px_rgba(121,81,57,0.22)] sm:rounded-[2rem]"
                aria-hidden="true"
              />

              {/* Hidden little secrets (no rewards, just a smile) */}
              <button
                type="button"
                onClick={() => handleEgg('sunshine', eggMessages.sunshine)}
                className="scene-button-hotspot absolute z-30 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(94, 88)}
                aria-label="Tap the morning sun"
              >
                <span className="sr-only">Tap the morning sun</span>
              </button>
              <button
                type="button"
                onClick={() => handleEgg('moon-goodnight', eggMessages['moon-goodnight'])}
                className="scene-button-hotspot absolute z-30 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(842, 58)}
                aria-label="Tap the sleepy moon"
              >
                <span className="sr-only">Tap the sleepy moon</span>
              </button>
              <button
                type="button"
                onClick={() => handleEgg('rare-tangerine', eggMessages['rare-tangerine'], 'golden')}
                className="scene-button-hotspot absolute z-30 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(253, 212)}
                aria-label="A rare glowing tangerine among the leaves"
              >
                <span className="sr-only">Tap the rare glowing tangerine</span>
              </button>
              <button
                type="button"
                onClick={() => handleEgg('butterfly-compliment', eggMessages['butterfly-compliment'])}
                className="scene-button-hotspot absolute z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(690, 640)}
                aria-label="Tap the little butterfly"
              >
                <Glyph name="butterfly" className="h-9 w-9 animate-gentle-bounce drop-shadow-[0_2px_4px_rgba(70,45,28,0.35)]" />
              </button>

              {mapNote && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="paper-card pointer-events-none absolute left-1/2 top-3 z-40 w-[88%] max-w-sm -translate-x-1/2 rounded-2xl px-4 py-2.5 text-center shadow-lift"
                  role="status"
                  aria-live="polite"
                >
                  <p className="font-hand text-xl leading-tight text-ink sm:text-2xl">{mapNote}</p>
                </motion.div>
              )}

              {/* Location pins */}
              {villageLocations.map((location) => {
                const isHovered = hoveredId === location.id;
                return (
                  <button
                    key={location.id}
                    type="button"
                    onClick={() => handleGo(location)}
                    onMouseEnter={() => setHoveredId(location.id)}
                    onMouseLeave={() => setHoveredId((current) => (current === location.id ? null : current))}
                    onFocus={() => setHoveredId(location.id)}
                    onBlur={() => setHoveredId((current) => (current === location.id ? null : current))}
                    aria-label={`${location.title}. ${location.description} Tap to step inside.`}
                    className="group absolute z-20 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-burnt sm:h-[4.5rem] sm:w-[4.5rem]"
                    style={mapPercent(location.x, location.y)}
                  >
                    <span
                      className={`pointer-events-none absolute bottom-[calc(100%+6px)] ${tooltipPosition(location)} z-40 hidden w-56 rounded-2xl border border-brown/20 bg-cream/97 px-3.5 py-2.5 text-left shadow-lift transition duration-200 md:block ${
                        isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                      }`}
                    >
                      <span className="block font-display text-sm font-extrabold leading-tight text-ink">{location.title}</span>
                      <span className="mt-1 block text-xs font-semibold leading-snug text-brown">{location.description}</span>
                    </span>

                    <span
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full border-[3px] bg-cream/95 shadow-lift transition duration-200 sm:h-16 sm:w-16 ${
                        isHovered
                          ? '-translate-y-1 scale-105 border-burnt shadow-glow ring-4 ring-tangerine/40'
                          : 'border-[#E7C486] group-active:scale-95'
                      }`}
                    >
                      <Glyph name={location.icon} className="h-9 w-9 sm:h-10 sm:w-10" />
                      <span
                        className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-cream/80 text-[10px] font-extrabold text-cream shadow-soft sm:h-6 sm:w-6 sm:text-xs"
                        style={{ backgroundColor: location.accent }}
                        aria-hidden="true"
                      >
                        {location.order}
                      </span>
                    </span>

                    <span
                      className={`pointer-events-none absolute top-[calc(100%+2px)] whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-extrabold leading-tight shadow-soft transition sm:px-2.5 sm:py-1 sm:text-xs ${
                        isHovered ? 'border-ink/20 bg-ink text-cream' : 'border-brown/15 bg-cream/95 text-ink'
                      }`}
                    >
                      {location.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mx-auto mt-3 max-w-[780px] text-center text-xs font-bold leading-relaxed text-brown sm:text-sm">
            {villageLocations.length} places to visit. Tap a place on the map to step inside.
          </p>
        </section>

        {/* Daily love note */}
        <section className="paper-card rounded-[1.6rem] p-4 shadow-card sm:p-5" aria-label="Today's love note">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-burnt">Today’s love note</p>
            <span className="text-[11px] font-bold text-brown/80">{formatLongDate(today)}</span>
          </div>
          <p className="mt-2.5 font-hand text-[1.75rem] leading-[1.18] text-ink">{dailyNote.text}</p>
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                toggleFavouriteNote(dailyNote.id);
                playSfx('heart');
              }}
              aria-pressed={isNoteSaved}
              className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border-2 px-4 py-2 text-sm font-extrabold transition active:scale-[0.98] ${
                isNoteSaved
                  ? 'border-rose/70 bg-[#F7E2DC] text-ink'
                  : 'border-brown/20 bg-cream/80 text-brown hover:border-rose/60 hover:bg-[#FBEAE5]'
              }`}
            >
              <span aria-hidden="true">{isNoteSaved ? '🤍' : '♡'}</span>
              {isNoteSaved ? 'Saved in favourites' : 'Keep this note'}
            </button>
            <Link to="/notes" className="rounded-full px-2 py-2 text-xs font-extrabold text-brown underline decoration-dotted underline-offset-4 transition hover:text-burnt">
              Saved notes →
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

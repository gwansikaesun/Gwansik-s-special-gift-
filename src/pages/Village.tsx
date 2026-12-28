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
  return {
    left: `${(x / MAP_WIDTH) * 100}%`,
    top: `${(y / MAP_HEIGHT) * 100}%`,
  };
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
  const [selectedId, setSelectedId] = useState<string>('garden');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mapNote, setMapNote] = useState<string | null>(null);
  const noteTimerRef = useRef<number | null>(null);
  const infoRef = useRef<HTMLDivElement>(null);

  const selected = villageLocations.find((location) => location.id === selectedId) ?? villageLocations[0];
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

  const handleSelect = (location: MapLocation) => {
    setSelectedId(location.id);
    playSfx('soft');
    // On small screens the description card sits just below the map. Scroll it
    // into view so the tap immediately reveals the name and description.
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches) {
      window.setTimeout(() => {
        infoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 80);
    }
  };

  const handlePinClick = (location: MapLocation) => {
    if (selectedId === location.id) {
      // A second tap on the already-selected place steps inside.
      playSfx('click');
      navigate(location.route);
      return;
    }
    handleSelect(location);
  };

  const handleEgg = (eggId: EggId, text: string, sound: Parameters<typeof playSfx>[0] = 'soft') => {
    discoverEgg(eggId);
    playSfx(sound);
    showMapNote(text);
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <header className="mb-5 sm:mb-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="font-hand text-2xl leading-none text-burnt sm:text-3xl">Our Tangerine Days</p>
            <h1 className="mt-2 max-w-3xl text-[1.65rem] font-extrabold leading-[1.15] tracking-tight sm:text-4xl lg:text-[2.55rem]">
              {personalConfig.greeting.village}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-brown sm:text-base">
              Tap a little place to peek at it, then step inside. There are games to play, letters to open, and a few tiny secrets hidden around.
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

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] xl:gap-7">
        {/* Illustrated map */}
        <section aria-label="Illustrated village map">
          <div className="relative mx-auto w-full max-w-[820px] overflow-hidden rounded-[1.75rem] border-2 border-brown/25 bg-[#F9E8CF] shadow-lift sm:rounded-[2.25rem]">
            <div className="relative aspect-[4/5] w-full" style={{ touchAction: 'manipulation' }}>
              <VillageMapScene season={season} />

              {/* Soft corner vignette */}
              <div
                className="pointer-events-none absolute inset-0 z-[5] rounded-[1.6rem] shadow-[inset_0_0_46px_rgba(121,81,57,0.22)] sm:rounded-[2rem]"
                aria-hidden="true"
              />

              {/* Sun (Easter egg) */}
              <button
                type="button"
                onClick={() => handleEgg('sunshine', eggMessages.sunshine)}
                className="scene-button-hotspot absolute z-30 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(94, 88)}
                aria-label="Tap the morning sun"
                title="A warm little sun"
              >
                <span className="sr-only">Tap the morning sun</span>
              </button>

              {/* Moon (Easter egg) */}
              <button
                type="button"
                onClick={() => handleEgg('moon-goodnight', eggMessages['moon-goodnight'])}
                className="scene-button-hotspot absolute z-30 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(842, 58)}
                aria-label="Tap the sleepy moon"
                title="A sleepy little moon"
              >
                <span className="sr-only">Tap the sleepy moon</span>
              </button>

              {/* Rare glowing tangerine (Easter egg) */}
              <button
                type="button"
                onClick={() => handleEgg('rare-tangerine', eggMessages['rare-tangerine'], 'golden')}
                className="scene-button-hotspot absolute z-30 h-11 w-11 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(253, 212)}
                aria-label="A rare glowing tangerine among the leaves"
                title="A rare glowing tangerine"
              >
                <span className="sr-only">Tap the rare glowing tangerine</span>
              </button>

              {/* Butterfly (Easter egg) */}
              <button
                type="button"
                onClick={() => handleEgg('butterfly-compliment', eggMessages['butterfly-compliment'])}
                className="scene-button-hotspot absolute z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-transparent hover:border-cream/90"
                style={mapPercent(690, 640)}
                aria-label="Tap the little butterfly"
                title="A tiny butterfly"
              >
                <Glyph name="butterfly" className="h-9 w-9 animate-gentle-bounce drop-shadow-[0_2px_4px_rgba(70,45,28,0.35)]" />
              </button>

              {/* Secret message bubble */}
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
                const isSelected = selectedId === location.id;
                const isHovered = hoveredId === location.id;
                return (
                  <button
                    key={location.id}
                    type="button"
                    onClick={() => handlePinClick(location)}
                    onMouseEnter={() => setHoveredId(location.id)}
                    onMouseLeave={() => setHoveredId((current) => (current === location.id ? null : current))}
                    onFocus={() => setHoveredId(location.id)}
                    onBlur={() => setHoveredId((current) => (current === location.id ? null : current))}
                    aria-pressed={isSelected}
                    aria-label={`Place ${location.order}: ${location.title}. ${location.description} ${
                      isSelected ? 'Tap again or use the step inside button to enter.' : 'Tap to peek inside.'
                    }`}
                    className="group absolute z-20 flex -translate-x-1/2 -translate-y-7 flex-col items-center rounded-2xl focus-visible:outline-offset-4 sm:-translate-y-8"
                    style={mapPercent(location.x, location.y)}
                  >
                    {/* Desktop hover/focus tooltip */}
                    <span
                      className={`pointer-events-none absolute bottom-[calc(100%+10px)] ${tooltipPosition(location)} z-40 hidden w-60 rounded-2xl border border-brown/20 bg-cream/97 px-3.5 py-2.5 text-left shadow-lift transition duration-200 md:block ${
                        isHovered ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                      }`}
                    >
                      <span className="block font-display text-sm font-extrabold leading-tight text-ink">{location.title}</span>
                      <span className="mt-1 block text-xs font-semibold leading-snug text-brown">{location.description}</span>
                    </span>

                    <span
                      className={`relative flex h-14 w-14 items-center justify-center rounded-full border-[3px] bg-cream/95 shadow-lift transition duration-200 sm:h-16 sm:w-16 ${
                        isSelected
                          ? 'scale-105 border-burnt ring-4 ring-tangerine/35'
                          : 'border-[#E7C486] group-hover:-translate-y-1 group-hover:border-burnt group-hover:shadow-glow'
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
                      {isSelected && (
                        <span className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-burnt bg-cream" aria-hidden="true" />
                      )}
                    </span>

                    <span
                      className={`mt-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-extrabold leading-tight shadow-soft transition sm:px-2.5 sm:py-1 sm:text-xs ${
                        isSelected
                          ? 'border-ink/20 bg-ink text-cream'
                          : 'border-brown/15 bg-cream/95 text-ink group-hover:border-burnt/40'
                      }`}
                    >
                      {location.title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mx-auto mt-3 max-w-[820px] text-center text-xs font-bold leading-relaxed text-brown sm:text-sm">
            Hover or tap a place to see what is inside. Tap an already-chosen place, or its button, to step in.
          </p>
        </section>

        {/* Info, daily note and accessible navigation */}
        <aside className="flex flex-col gap-4">
          <div ref={infoRef} className="scroll-mt-24">
            <motion.article
              key={selected.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="paper-card rounded-[1.6rem] p-5 shadow-card"
              aria-live="polite"
            >
              <div className="flex items-start gap-3">
                <span
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.2rem] border-2 border-cream shadow-soft"
                  style={{ backgroundColor: `${selected.accent}2e` }}
                  aria-hidden="true"
                >
                  <Glyph name={selected.icon} className="h-9 w-9" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-burnt">
                    Place {String(selected.order).padStart(2, '0')} of {String(villageLocations.length).padStart(2, '0')}
                  </p>
                  <h2 className="mt-0.5 font-display text-2xl font-extrabold leading-[1.1] text-ink">{selected.title}</h2>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-brown">{selected.description}</p>
              <Link
                to={selected.route}
                onClick={() => playSfx('click')}
                className="btn-primary mt-4 w-full"
                aria-label={`Step inside ${selected.title}`}
              >
                Step inside <span aria-hidden="true">→</span>
              </Link>
            </motion.article>
          </div>

          {/* Daily love note */}
          <section className="paper-card rounded-[1.6rem] p-5 shadow-card" aria-label="Today's love note">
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

          {/* Accessible list alternative to the visual map */}
          <nav className="paper-card rounded-[1.6rem] p-4 shadow-card" aria-label="All places in our little world">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-display text-lg font-extrabold">Or choose from the list</h2>
              <span className="text-[11px] font-bold text-brown/70">{villageLocations.length} places</span>
            </div>
            <ol className="mt-2 space-y-1">
              {villageLocations.map((location) => (
                <li key={location.id}>
                  <Link
                    to={location.route}
                    onClick={() => playSfx('click')}
                    className="group flex min-h-[52px] items-start gap-3 rounded-2xl border border-transparent px-2 py-2 transition hover:border-brown/15 hover:bg-cream/85"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream/95 shadow-inner" aria-hidden="true">
                      <Glyph name={location.icon} className="h-6 w-6" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline gap-1.5">
                        <span className="text-[11px] font-extrabold text-burnt">{String(location.order).padStart(2, '0')}</span>
                        <span className="text-sm font-extrabold leading-snug text-ink group-hover:text-burnt">{location.title}</span>
                      </span>
                      <span className="mt-0.5 line-clamp-2 block text-xs font-semibold leading-snug text-brown/85">
                        {location.description}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
      </div>
    </div>
  );
}

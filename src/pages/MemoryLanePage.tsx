import { useCallback, useEffect, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { MemoryEntry } from '../config/schema';
import { personalConfig } from '../config/personal';
import { isMemoryPlaceholder, memoryCategories } from '../config/memories';
import { eggMessages, messages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

/** Tasteful peacock feather motif for the closing chapter. */
function PeacockFeather({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 220" className={className} aria-hidden="true" focusable="false">
      <path d="M60 218 C56 160 58 96 60 40" fill="none" stroke="#B98A3B" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
      {Array.from({ length: 10 }).map((_, index) => {
        const y = 178 - index * 13;
        const spread = 26 - index * 1.7;
        return (
          <g key={index} opacity={0.55 + index * 0.035}>
            <path d={`M60 ${y} C${60 - spread} ${y - 14}, ${60 - spread - 8} ${y - 34}, 60 ${y - 46}`} fill="none" stroke="#2F8F83" strokeWidth="2.2" strokeLinecap="round" />
            <path d={`M60 ${y} C${60 + spread} ${y - 14}, ${60 + spread + 8} ${y - 34}, 60 ${y - 46}`} fill="none" stroke="#2F8F83" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        );
      })}
      <ellipse cx="60" cy="46" rx="27" ry="38" fill="#1F6F78" opacity="0.9" />
      <ellipse cx="60" cy="46" rx="20" ry="29" fill="#2F8F83" />
      <ellipse cx="60" cy="46" rx="14" ry="21" fill="#E9C46A" />
      <ellipse cx="60" cy="48" rx="8.5" ry="13" fill="#1B4D6B" />
      <ellipse cx="57" cy="43" rx="3" ry="4" fill="#FFF5E4" opacity="0.75" />
      <path d="M60 88 C50 104 42 114 34 122 M60 88 C70 104 78 114 86 122" fill="none" stroke="#2F8F83" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

const PETALS = [
  { left: '6%', delay: '0s', dur: '11s', size: 'text-2xl', char: '🌸' },
  { left: '18%', delay: '2.4s', dur: '13s', size: 'text-xl', char: '🌼' },
  { left: '31%', delay: '1.1s', dur: '12s', size: 'text-lg', char: '🌸' },
  { left: '44%', delay: '3.6s', dur: '14s', size: 'text-2xl', char: '🏵️' },
  { left: '58%', delay: '0.6s', dur: '12.5s', size: 'text-xl', char: '🌸' },
  { left: '70%', delay: '2.9s', dur: '15s', size: 'text-lg', char: '🌼' },
  { left: '82%', delay: '1.7s', dur: '11.5s', size: 'text-2xl', char: '🌸' },
  { left: '92%', delay: '4.2s', dur: '13.5s', size: 'text-xl', char: '🌸' },
];

export default function MemoryLanePage() {
  const { state, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [ticketOpen, setTicketOpen] = useState(() => state.eggsFound.includes('memory-ticket'));
  const [lightbox, setLightbox] = useState<{ chapter: number; photo: number } | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const lightboxTouchRef = useRef<{ x: number; y: number } | null>(null);

  const total = memoryCategories.length;
  const safeIndex = total > 0 ? Math.min(categoryIndex, total - 1) : 0;
  const category = total > 0 ? memoryCategories[safeIndex] : null;
  const isMoviePage = Boolean(category && (category.id === 'movies' || /movie/i.test(category.title)));
  const isFinale = Boolean(category?.finale || category?.id === 'radha-krishna');
  const photos: MemoryEntry[] = category ? category.entries.filter((entry) => Boolean(entry.photo)) : [];

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total === 0) return;
      setCategoryIndex(((nextIndex % total) + total) % total);
      playSfx('page');
    },
    [playSfx, total],
  );

  const handleTicket = () => {
    discoverEgg('memory-ticket');
    setTicketOpen(true);
    playSfx('magic');
  };

  // Scrapbook swipe: left/right changes the chapter.
  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    if (touch) touchRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      goTo(safeIndex + (dx < 0 ? 1 : -1));
    }
  };

  // Lightbox: keyboard and scroll lock.
  useEffect(() => {
    if (!lightbox) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightbox(null);
        return;
      }
      const chapter = memoryCategories[lightbox.chapter];
      const count = chapter ? chapter.entries.filter((entry) => Boolean(entry.photo)).length : 0;
      if (count === 0) return;
      if (event.key === 'ArrowRight') {
        setLightbox((prev) => (prev ? { ...prev, photo: (prev.photo + 1) % count } : prev));
      }
      if (event.key === 'ArrowLeft') {
        setLightbox((prev) => (prev ? { ...prev, photo: (prev.photo - 1 + count) % count } : prev));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightbox]);

  const shiftLightbox = (dir: 1 | -1) => {
    setLightbox((prev) => {
      if (!prev) return prev;
      const chapter = memoryCategories[prev.chapter];
      const count = chapter ? chapter.entries.filter((entry) => Boolean(entry.photo)).length : 0;
      if (count === 0) return prev;
      playSfx('page');
      return { ...prev, photo: (prev.photo + dir + count) % count };
    });
  };

  const activeLightboxChapter = lightbox ? memoryCategories[lightbox.chapter] : null;
  const activeLightboxPhotos = activeLightboxChapter
    ? activeLightboxChapter.entries.filter((entry) => Boolean(entry.photo))
    : [];
  const lightboxEntry = lightbox ? activeLightboxPhotos[lightbox.photo] ?? null : null;

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A scrapbook of us"
        title="Our Memory Lane"
        subtitle={personalConfig.locations.memories.description}
        glyph={<Glyph name="memories" className="h-10 w-10" />}
        accent="rose"
      >
        <span className="chip px-3 py-2 text-sm">
          <Glyph name="memories" className="h-4 w-4" /> Chapter {total > 0 ? safeIndex + 1 : 0} of {total}
        </span>
      </PageHeader>

      {!category ? (
        <div className="paper-card rounded-[1.75rem] p-8 text-center">
          <Glyph name="memories" className="mx-auto h-14 w-14" />
          <p className="mt-3 font-hand text-2xl text-ink">Our scrapbook is waiting for its first page.</p>
        </div>
      ) : (
        <>
          {/* Chapter bookmarks */}
          <div className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Scrapbook chapters">
            {memoryCategories.map((item, index) => {
              const selected = index === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-pressed={selected}
                  className={`min-h-[44px] shrink-0 rounded-full border-2 px-3.5 py-2 text-xs font-extrabold transition active:scale-[0.98] ${
                    selected
                      ? 'border-tangerine bg-tangerine text-ink shadow-soft'
                      : 'border-brown/15 bg-cream/85 text-brown hover:border-tangerine/50 hover:bg-cream'
                  }`}
                >
                  {index + 1}. {item.title}
                </button>
              );
            })}
          </div>

          {isFinale ? (
            /* ───────────── Special final chapter: Radha & Krishna ───────────── */
            <section
              className="page-turn-in relative overflow-hidden rounded-[1.9rem] border-2 border-[#D9A84E]/50 px-4 py-8 shadow-lift sm:px-8 sm:py-12"
              style={{
                background:
                  'radial-gradient(circle at 50% 0%, #FFF6DE 0%, #FCE6B8 38%, #F4CE8B 72%, #E7B464 100%)',
              }}
              aria-label={`Scrapbook chapter ${safeIndex + 1}: ${category.title}`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {/* Floating flower petals */}
              <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                {PETALS.map((petal, index) => (
                  <span
                    key={index}
                    className={`golden-petal absolute top-[-2rem] ${petal.size} opacity-70`}
                    style={{ left: petal.left, animationDelay: petal.delay, animationDuration: petal.dur }}
                  >
                    {petal.char}
                  </span>
                ))}
              </div>
              <PeacockFeather className="pointer-events-none absolute -left-4 bottom-2 h-40 w-24 -rotate-12 opacity-35 sm:-left-2 sm:h-60 sm:w-36" />
              <PeacockFeather className="pointer-events-none absolute -right-4 top-2 h-40 w-24 rotate-[168deg] opacity-35 sm:-right-2 sm:h-60 sm:w-36" />
              <div className="pointer-events-none absolute inset-0 rounded-[1.9rem] shadow-[inset_0_0_60px_rgba(185,138,59,0.28)]" aria-hidden="true" />

              <div className="relative mx-auto flex max-w-2xl flex-col items-center text-center">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-[#8a5a1c]">
                  Chapter {safeIndex + 1} of {total} · Our closing page
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-extrabold leading-tight text-[#5a3a12] sm:text-4xl">
                  {category.title}
                </h2>
                <p className="mt-2 max-w-md font-hand text-2xl leading-snug text-[#6b4516] sm:text-[1.7rem]">{category.intro}</p>

                {photos[0] && (
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('page');
                      setLightbox({ chapter: safeIndex, photo: 0 });
                    }}
                    className="group relative mt-6 block w-full max-w-xl rounded-[1.4rem] p-2.5 shadow-[0_18px_50px_-18px_rgba(120,78,20,0.65)] transition duration-300 hover:-translate-y-1 focus-visible:outline-offset-4 sm:p-4"
                    style={{
                      background: 'linear-gradient(135deg, #FFF8E7 0%, #F6DCA6 45%, #E7B867 100%)',
                      border: '2px solid rgba(185,138,59,0.65)',
                    }}
                    aria-label="Open the Radha and Krishna photograph full screen"
                  >
                    <span className="pointer-events-none absolute inset-1.5 rounded-[1.1rem] border border-[#B98A3B]/45" aria-hidden="true" />
                    <img
                      src={photos[0].photo}
                      alt="Radha and Krishna — our closing photograph"
                      loading="lazy"
                      className="relative mx-auto block max-h-[70dvh] w-auto max-w-full rounded-[0.9rem] object-contain shadow-card"
                    />
                    <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#5a3a12]/70 text-sm text-cream opacity-90 backdrop-blur-sm transition group-hover:scale-110" aria-hidden="true">
                      ⤢
                    </span>
                  </button>
                )}

                <div className="mt-8 flex items-center justify-center gap-2" aria-hidden="true">
                  <span className="h-px w-10 bg-[#B98A3B]/60" />
                  <span className="text-lg">🦚</span>
                  <span className="h-px w-10 bg-[#B98A3B]/60" />
                </div>
                <p className="mt-4 font-hand text-[1.7rem] leading-[1.3] text-[#4c3110] sm:text-[2rem]">
                  Of all the little moments life gave me, <br className="hidden sm:block" />
                  I&apos;m glad some of them were with you.
                </p>
                <p className="mt-4 font-hand text-2xl leading-snug text-[#6b4516] sm:text-[1.7rem]">
                  Yen Pavii, yen Aesun, yen Kothamallii.
                </p>
                <p className="mt-4 text-sm font-extrabold leading-relaxed text-[#5a3a12] sm:text-base">
                  With love, always,
                  <br />
                  Krishna. 🤍
                </p>

                <div className="mt-7 flex w-full flex-col items-center justify-between gap-3 border-t border-[#B98A3B]/30 pt-4 sm:flex-row">
                  <button type="button" onClick={() => goTo(safeIndex - 1)} className="btn-secondary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                    ← Previous chapter
                  </button>
                  <button type="button" onClick={() => goTo(0)} className="btn-primary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                    Open the scrapbook again ↺
                  </button>
                </div>
              </div>
            </section>
          ) : (
            /* ───────────── Standard scrapbook chapter ───────────── */
            <section
              className="paper-card relative overflow-hidden rounded-[1.9rem] p-4 shadow-card sm:p-6"
              aria-label={`Scrapbook chapter: ${category.title}`}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {/* Decorative binding holes */}
              <div className="pointer-events-none absolute inset-y-0 left-2 hidden w-4 flex-col items-center justify-around py-10 sm:flex" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5].map((hole) => (
                  <span key={hole} className="h-3 w-3 rounded-full border border-brown/20 bg-[#F0DFC5] shadow-inner" />
                ))}
              </div>

              <div key={category.id} className="page-turn-in sm:pl-6">
                <div className="relative flex flex-col items-center gap-1.5 text-center">
                  <span className="tape-piece -top-1 left-1/2 -translate-x-1/2 -rotate-2" aria-hidden="true" />
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-burnt">
                    Chapter {safeIndex + 1} of {total}
                  </p>
                  <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{category.title}</h2>
                  {category.meaning && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-rose/40 bg-[#FBEAE8] px-3 py-1 text-[11px] font-extrabold text-brown">
                      🤍 {category.meaning}
                    </span>
                  )}
                  <p className="mt-1 max-w-2xl font-hand text-[1.6rem] leading-[1.25] text-ink sm:text-[1.8rem]">{category.intro}</p>
                </div>

                {photos.length === 0 ? (
                  <div className="mt-5 rounded-2xl border border-dashed border-brown/25 bg-cream/70 px-4 py-8 text-center">
                    <p className="font-hand text-2xl text-ink">{messages.memoryEmpty}</p>
                  </div>
                ) : (
                  <div className="mt-6 columns-1 gap-5 sm:columns-2 lg:columns-3">
                    {category.entries.map((entry, index) => {
                      const hasPhoto = Boolean(entry.photo);
                      const photoIndex = category.entries.slice(0, index).filter((item) => Boolean(item.photo)).length;
                      const rotate = index % 2 === 0 ? '-1.4deg' : '1.3deg';
                      return (
                        <figure
                          key={entry.id}
                          className="polaroid relative mb-5 inline-block w-full break-inside-avoid rounded-[3px] p-3 pb-5"
                          style={{ transform: `rotate(${rotate})` }}
                        >
                          <span
                            className={`tape-piece -top-3 left-1/2 -translate-x-1/2 ${index % 2 === 0 ? '-rotate-3' : 'rotate-2'}`}
                            aria-hidden="true"
                          />
                          <div className="relative overflow-hidden rounded-[2px] border border-brown/15 bg-[#EAD9C0]">
                            {hasPhoto ? (
                              <button
                                type="button"
                                onClick={() => {
                                  playSfx('page');
                                  setLightbox({ chapter: safeIndex, photo: photoIndex });
                                }}
                                className="group block w-full cursor-zoom-in focus-visible:outline-offset-4"
                                aria-label={`Open photo ${photoIndex + 1} of ${category.title} full screen`}
                              >
                                <img
                                  src={entry.photo}
                                  alt={entry.caption || `${category.title} — photo ${photoIndex + 1}`}
                                  loading="lazy"
                                  decoding="async"
                                  className="block h-auto w-full transition duration-300 group-hover:scale-[1.02]"
                                />
                                <span className="pointer-events-none absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#3b2a20]/60 text-xs text-cream opacity-80 backdrop-blur-sm transition group-hover:opacity-100" aria-hidden="true">
                                  ⤢
                                </span>
                              </button>
                            ) : (
                              <div className="flex aspect-[4/3] flex-col items-center justify-center px-4 text-center">
                                <Glyph name={isMemoryPlaceholder(entry) ? entry.art === 'heart' ? 'heart' : 'memories' : 'memories'} className="h-20 w-20" />
                              </div>
                            )}
                          </div>
                          {entry.caption && (
                            <figcaption className="mt-3 text-center">
                              <p className="font-hand text-[1.5rem] leading-[1.15] text-ink">{entry.caption}</p>
                            </figcaption>
                          )}
                        </figure>
                      );
                    })}
                  </div>
                )}

                {/* Hidden movie ticket on the movie page (Easter egg) */}
                {isMoviePage && (
                  <div className="mt-5 flex flex-col items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTicket}
                      className="scene-button-hotspot inline-flex min-h-[48px] -rotate-2 items-center gap-2 rounded-xl border border-dashed border-burnt/55 bg-[#FFF2DC] px-4 py-2 text-left shadow-soft transition hover:-translate-y-0.5 hover:bg-[#FFE9C9] active:scale-[0.98]"
                      aria-label="A little movie ticket tucked into this page. Tap it."
                      title="A little ticket stub tucked between the pages..."
                    >
                      <Glyph name="ticket" className="h-8 w-8 rotate-[10deg]" />
                      <span className="leading-tight">
                        <span className="block text-[9px] font-extrabold uppercase tracking-[0.16em] text-burnt">Tucked into this page</span>
                        <span className="block font-hand text-xl leading-none text-ink">Admit two · keep forever</span>
                      </span>
                      <span className="ml-1 text-sm" aria-hidden="true">
                        ✨
                      </span>
                    </button>
                    {ticketOpen && (
                      <p className="max-w-md rounded-2xl border border-tangerine/40 bg-[#FFF4E1] px-4 py-2.5 text-center font-hand text-xl leading-snug text-ink" role="status">
                        {eggMessages['memory-ticket']}
                      </p>
                    )}
                  </div>
                )}

                {/* Page turning controls */}
                <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-brown/12 pt-4 sm:flex-row">
                  <button type="button" onClick={() => goTo(safeIndex - 1)} className="btn-secondary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                    ← Previous chapter
                  </button>
                  <div className="flex items-center gap-1.5">
                    {memoryCategories.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => goTo(index)}
                        className={`h-6 rounded-full transition-all ${index === safeIndex ? 'w-7 bg-tangerine' : 'w-2.5 bg-brown/20 hover:bg-brown/35'}`}
                        aria-label={`Go to chapter ${index + 1}: ${item.title}`}
                        aria-current={index === safeIndex ? 'true' : undefined}
                      />
                    ))}
                  </div>
                  <button type="button" onClick={() => goTo(safeIndex + 1)} className="btn-primary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                    Next chapter →
                  </button>
                </div>
                <p className="mt-3 text-center text-[11px] font-semibold text-brown/70 sm:hidden">Swipe left or right to turn the page.</p>
              </div>
            </section>
          )}
        </>
      )}

      {/* Full-screen photo lightbox */}
      <AnimatePresence>
        {lightbox && lightboxEntry && (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-[130] flex flex-col bg-night/92 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setLightbox(null);
            }}
            onTouchStart={(event) => {
              const touch = event.touches[0];
              if (touch) lightboxTouchRef.current = { x: touch.clientX, y: touch.clientY };
            }}
            onTouchEnd={(event) => {
              const start = lightboxTouchRef.current;
              lightboxTouchRef.current = null;
              if (!start) return;
              const touch = event.changedTouches[0];
              if (!touch) return;
              const dx = touch.clientX - start.x;
              const dy = touch.clientY - start.y;
              if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
                shiftLightbox(dx < 0 ? 1 : -1);
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label={`Photo ${lightbox.photo + 1} of ${activeLightboxPhotos.length} from ${activeLightboxChapter?.title ?? 'our scrapbook'}`}
          >
            <div className="safe-top flex items-center justify-between gap-3 px-3 py-2 sm:px-5">
              <div className="min-w-0 text-cream">
                <p className="truncate font-display text-base font-extrabold sm:text-lg">{activeLightboxChapter?.title}</p>
                <p className="text-[11px] font-bold text-cream/75">
                  Photo {lightbox.photo + 1} of {activeLightboxPhotos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                autoFocus
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-cream/30 bg-cream/15 text-2xl font-bold leading-none text-cream transition hover:bg-cream/25 active:scale-95"
                aria-label="Close photo"
              >
                ×
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-2 sm:px-16">
              {activeLightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => shiftLightbox(-1)}
                  className="absolute left-2 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-cream/30 bg-night/60 text-2xl text-cream transition hover:bg-night/80 active:scale-95 sm:left-4"
                  aria-label="Previous photo"
                >
                  ‹
                </button>
              )}
              <motion.img
                key={`${lightbox.chapter}-${lightbox.photo}`}
                src={lightboxEntry.photo}
                alt={lightboxEntry.caption || `${activeLightboxChapter?.title ?? 'Memory'} — photo ${lightbox.photo + 1}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.22 }}
                className="max-h-full max-w-full rounded-lg object-contain shadow-lift"
              />
              {activeLightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={() => shiftLightbox(1)}
                  className="absolute right-2 z-10 flex h-12 w-12 items-center justify-center rounded-full border border-cream/30 bg-night/60 text-2xl text-cream transition hover:bg-night/80 active:scale-95 sm:right-4"
                  aria-label="Next photo"
                >
                  ›
                </button>
              )}
            </div>

            {activeLightboxChapter && (
              <p className="safe-bottom px-5 pb-3 text-center font-hand text-xl leading-snug text-cream/95 sm:text-2xl">
                {activeLightboxChapter.intro}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

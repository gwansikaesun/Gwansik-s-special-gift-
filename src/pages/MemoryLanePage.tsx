import { useState } from 'react';
import type { MemoryArt } from '../config/schema';
import { personalConfig } from '../config/personal';
import { isMemoryPlaceholder, memoryCategories } from '../config/memories';
import { eggMessages, messages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph, type GlyphName } from '../components/illustrations/Glyphs';

const ART_GLYPH: Record<MemoryArt, GlyphName> = {
  tangerine: 'tangerine',
  coffee: 'coffee',
  tea: 'tea',
  samosa: 'samosa',
  headphones: 'headphones',
  heart: 'heart',
  flower: 'flower',
  ticket: 'ticket',
  letter: 'letter',
  icecream: 'icecream',
  butterfly: 'butterfly',
  food: 'food',
};

const ART_TINT: Record<MemoryArt, string> = {
  tangerine: '#FBE1BA',
  coffee: '#EBD8C0',
  tea: '#F2DAB9',
  samosa: '#F7D9AA',
  headphones: '#DCE4EA',
  heart: '#F6D7D2',
  flower: '#F4DFE1',
  ticket: '#F8D9B5',
  letter: '#F8EAD3',
  icecream: '#F8E2D8',
  butterfly: '#F3E1E8',
  food: '#F6DCBC',
};

export default function MemoryLanePage() {
  const { state, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [ticketOpen, setTicketOpen] = useState(() => state.eggsFound.includes('memory-ticket'));

  const total = memoryCategories.length;
  const category = total > 0 ? memoryCategories[Math.min(categoryIndex, total - 1)] : null;
  const isMoviePage = Boolean(category && (category.id === 'movies' || /movie/i.test(category.title)));
  const allPlaceholders = category ? category.entries.every(isMemoryPlaceholder) : false;

  const goTo = (nextIndex: number) => {
    if (total === 0) return;
    setCategoryIndex(((nextIndex % total) + total) % total);
    playSfx('page');
  };

  const handleTicket = () => {
    discoverEgg('memory-ticket');
    setTicketOpen(true);
    playSfx('magic');
  };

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
          <Glyph name="memories" className="h-4 w-4" /> Page {total > 0 ? Math.min(categoryIndex, total - 1) + 1 : 0} of {total}
        </span>
      </PageHeader>

      {!category ? (
        <div className="paper-card rounded-[1.75rem] p-8 text-center">
          <Glyph name="memories" className="mx-auto h-14 w-14" />
          <p className="mt-3 font-hand text-2xl text-ink">Our scrapbook is waiting for its first page.</p>
        </div>
      ) : (
        <>
          {/* Category bookmarks */}
          <div
            className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1"
            role="group"
            aria-label="Scrapbook pages"
          >
            {memoryCategories.map((item, index) => {
              const selected = index === categoryIndex;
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
                  {item.title}
                </button>
              );
            })}
          </div>

          {/* Scrapbook page */}
          <section
            className="paper-card relative overflow-hidden rounded-[1.9rem] p-4 shadow-card sm:p-6"
            aria-label={`Scrapbook page: ${category.title}`}
          >
            {/* Decorative binding holes + tape */}
            <div className="pointer-events-none absolute inset-y-0 left-2 hidden w-4 flex-col items-center justify-around py-10 sm:flex" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((hole) => (
                <span key={hole} className="h-3 w-3 rounded-full border border-brown/20 bg-[#F0DFC5] shadow-inner" />
              ))}
            </div>

            <div key={category.id} className="page-turn-in sm:pl-6">
              <div className="relative flex flex-col items-center gap-2 text-center">
                <span className="tape-piece -top-1 left-1/2 -translate-x-1/2 -rotate-2 sm:left-auto sm:right-6 sm:translate-x-0" aria-hidden="true" />
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-burnt">
                  Page {categoryIndex + 1} of {total}
                </p>
                <h2 className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{category.title}</h2>
                <p className="max-w-2xl text-xs font-semibold leading-relaxed text-brown sm:text-sm">{category.intro}</p>
              </div>

              {category.entries.length === 0 ? (
                <div className="mt-5 rounded-2xl border border-dashed border-brown/25 bg-cream/70 px-4 py-8 text-center">
                  <p className="font-hand text-2xl text-ink">{messages.memoryEmpty}</p>
                </div>
              ) : (
                <div className="mt-5 grid justify-items-center gap-6 sm:grid-cols-2 sm:gap-5 lg:gap-7">
                  {category.entries.map((entry, index) => {
                    const placeholder = isMemoryPlaceholder(entry);
                    const hasPhoto = Boolean(entry.photo);
                    const glyph = ART_GLYPH[entry.art] ?? 'heart';
                    const tint = ART_TINT[entry.art] ?? '#F7E9D2';
                    const rotate = index % 2 === 0 ? '-1.4deg' : '1.3deg';
                    return (
                      <figure
                        key={entry.id}
                        className="polaroid relative w-full max-w-[330px] rounded-[3px] p-3 pb-5"
                        style={{ transform: `rotate(${rotate})` }}
                      >
                        <span
                          className={`tape-piece -top-3 left-1/2 -translate-x-1/2 ${index % 2 === 0 ? '-rotate-3' : 'rotate-2'}`}
                          aria-hidden="true"
                        />

                        {/* Photo or original decorative placeholder */}
                        <div
                          className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-brown/15"
                          style={{
                            background: hasPhoto
                              ? '#EAD9C0'
                              : `radial-gradient(circle at 30% 20%, #FFF9EE 0%, ${tint} 70%, ${tint} 100%)`,
                          }}
                        >
                          {hasPhoto ? (
                            <img
                              src={entry.photo}
                              alt={entry.caption || `${category.title} — memory ${index + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="relative flex h-full w-full flex-col items-center justify-center px-4 text-center">
                              {/* soft decorative pattern */}
                              <span
                                className="pointer-events-none absolute inset-3 rounded-[3px] border border-dashed border-brown/20"
                                aria-hidden="true"
                              />
                              <span className="pointer-events-none absolute left-4 top-3 text-xs text-brown/40" aria-hidden="true">
                                ✦
                              </span>
                              <span className="pointer-events-none absolute right-4 bottom-3 text-xs text-brown/40" aria-hidden="true">
                                ✦
                              </span>
                              <span className="pointer-events-none absolute right-5 top-4 text-[10px] text-brown/35" aria-hidden="true">
                                ♡
                              </span>
                              <Glyph name={glyph} className="h-20 w-20 drop-shadow-sm sm:h-24 sm:w-24" />
                              <p className="relative mt-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brown/65">
                                A little drawing while we wait
                              </p>
                            </div>
                          )}
                          {placeholder && (
                            <span className="absolute left-2 top-2 rounded-full bg-cream/90 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brown shadow-soft">
                              Editable placeholder
                            </span>
                          )}
                        </div>

                        <figcaption className="mt-3 text-center">
                          {entry.caption ? (
                            <p className="font-hand text-[1.6rem] leading-[1.15] text-ink">{entry.caption}</p>
                          ) : (
                            <p className="font-hand text-[1.35rem] leading-tight text-brown/60">
                              Your handwritten caption goes here...
                            </p>
                          )}
                          {placeholder && (
                            <span className="mt-1.5 inline-block text-[9px] font-extrabold uppercase tracking-[0.14em] text-brown/55">
                              {hasPhoto ? 'Photo added · caption coming soon' : 'Waiting for our real photo & caption'}
                            </span>
                          )}
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              )}

              {allPlaceholders && (
                <p className="mx-auto mt-5 max-w-xl rounded-2xl border border-rose/35 bg-[#FDF1EC] px-4 py-2.5 text-center text-xs font-bold leading-relaxed text-brown">
                  {messages.memoryEmpty}
                </p>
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
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.16em] text-burnt">
                        Tucked into this page
                      </span>
                      <span className="block font-hand text-xl leading-none text-ink">Admit two · keep forever</span>
                    </span>
                    <span className="ml-1 text-sm" aria-hidden="true">✨</span>
                  </button>
                  {ticketOpen && (
                    <p
                      className="max-w-md rounded-2xl border border-tangerine/40 bg-[#FFF4E1] px-4 py-2.5 text-center font-hand text-xl leading-snug text-ink"
                      role="status"
                    >
                      {eggMessages['memory-ticket']}
                    </p>
                  )}
                </div>
              )}

              {/* Page turning controls */}
              <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-brown/12 pt-4 sm:flex-row">
                <button type="button" onClick={() => goTo(categoryIndex - 1)} className="btn-secondary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                  ← Previous page
                </button>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {memoryCategories.map((item, index) => (
                    <button
                      key={item.id}
                      type="button"
                      tabIndex={-1}
                      onClick={() => goTo(index)}
                      className={`h-2.5 rounded-full transition-all ${
                        index === categoryIndex ? 'w-6 bg-tangerine' : 'w-2.5 bg-brown/20 hover:bg-brown/35'
                      }`}
                      aria-label={`Go to page ${index + 1}: ${item.title}`}
                    />
                  ))}
                </div>
                <button type="button" onClick={() => goTo(categoryIndex + 1)} className="btn-primary min-h-[46px] w-full px-4 py-2 text-sm sm:w-auto">
                  Next page →
                </button>
              </div>
            </div>
          </section>

          <p className="mt-4 text-center text-[11px] font-semibold leading-relaxed text-brown/75">
            No stock photos live here. Each card shows an original drawing until Krishna adds a real photo and a
            handwritten caption in the memories configuration. The scrapbook already looks lovely either way.
          </p>
        </>
      )}
    </div>
  );
}

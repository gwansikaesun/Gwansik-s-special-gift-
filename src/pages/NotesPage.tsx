import { useState } from 'react';
import type { DailyNote } from '../config/schema';
import { personalConfig } from '../config/personal';
import { dailyNotes, eggMessages, getDailyNoteForDate } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

export default function NotesPage() {
  const { state, toggleFavouriteNote, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [wishFound, setWishFound] = useState(() => state.eggsFound.includes('star-wish'));

  const today = new Date();
  const todayNote = getDailyNoteForDate(today);
  const dateLabel = today.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const isTodaySaved = state.favouriteNotes.includes(todayNote.id);
  const savedNotes = state.favouriteNotes
    .map((id) => dailyNotes.find((note) => note.id === id))
    .filter((note): note is DailyNote => Boolean(note));

  const handleToggle = (note: DailyNote) => {
    toggleFavouriteNote(note.id);
    playSfx('heart');
  };

  const handleStar = () => {
    discoverEgg('star-wish');
    setWishFound(true);
    playSfx('magic');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A new little note each day"
        title="Daily Love Notes"
        subtitle="A small reminder for today, chosen from the date on your device. There is no streak to keep and no missed day to make up. Come by whenever you like."
        glyph={<Glyph name="heart" className="h-10 w-10" />}
        accent="rose"
      >
        <span className="chip px-3 py-2 text-sm">📅 New note every day</span>
        <span className="chip px-3 py-2 text-sm">💌 {dailyNotes.length} little notes</span>
        <span className="chip px-3 py-2 text-sm">🤍 No streaks, ever</span>
      </PageHeader>

      {/* Today's note */}
      <section
        className="paper-lines relative overflow-hidden rounded-[1.9rem] border-2 border-tangerine/35 p-5 shadow-card sm:p-8"
        aria-labelledby="todays-note-title"
      >
        <div
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-tangerine/15"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-14 -left-10 h-40 w-40 rounded-full bg-rose/20"
          aria-hidden="true"
        />
        <span className="tape-piece -top-1 left-1/2 -translate-x-1/2 -rotate-2 sm:left-10 sm:translate-x-0" aria-hidden="true" />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-burnt">
              Today&apos;s note for {personalConfig.people.herName}
            </p>
            <p id="todays-note-title" className="mt-1 text-xs font-extrabold text-brown">
              {dateLabel}
            </p>
          </div>

          {/* A twinkling star beside today's note (Easter egg) */}
          <button
            type="button"
            onClick={handleStar}
            className="scene-button-hotspot animate-soft-pulse relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-tangerine/50 bg-cream/90 shadow-soft transition hover:scale-105 active:scale-95"
            aria-label="A little star beside today's note. Tap it and make a wish."
            title="A little star... make a wish?"
          >
            <Glyph name="star" className="h-8 w-8" />
            <span className="absolute -right-1 -top-1 text-xs" aria-hidden="true">
              ✨
            </span>
          </button>
        </div>

        <div className="relative mt-5 sm:mt-6">
          <span className="pointer-events-none absolute -left-1 -top-6 font-display text-6xl leading-none text-tangerine/35 sm:-top-8 sm:text-7xl" aria-hidden="true">
            “
          </span>
          <p className="relative font-display text-[1.55rem] font-extrabold leading-[1.4] text-ink sm:pl-6 sm:text-[2rem]">
            {todayNote.text}
          </p>
        </div>

        {wishFound && (
          <p
            className="relative mt-4 flex items-start gap-2.5 rounded-2xl border border-tangerine/40 bg-[#FFF4E1] px-4 py-2.5 font-hand text-[1.5rem] leading-snug text-ink"
            role="status"
          >
            <span className="mt-1 shrink-0 text-base" aria-hidden="true">
              🌟
            </span>
            <span>{eggMessages['star-wish']}</span>
          </p>
        )}

        <div className="relative mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => handleToggle(todayNote)}
            aria-pressed={isTodaySaved}
            className={`${
              isTodaySaved ? 'btn-secondary border-rose/70 bg-[#FBEAE6]' : 'btn-primary'
            } w-full sm:w-auto`}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {isTodaySaved ? '♥' : '♡'}
            </span>
            {isTodaySaved ? 'Saved in your favourites' : 'Save this note to favourites'}
          </button>
          <p className="text-[11px] font-semibold leading-snug text-brown/80">
            No streak to keep. Today&apos;s note will be here whenever you drop by.
          </p>
        </div>
      </section>

      {/* Saved favourites */}
      <section className="mt-7" aria-labelledby="favourite-notes-title">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="favourite-notes-title" className="font-display text-xl font-extrabold sm:text-2xl">
              Your favourite notes
            </h2>
            <p className="mt-0.5 text-xs font-semibold text-brown">
              Little reminders you wanted to keep close. They stay here until you decide otherwise.
            </p>
          </div>
          <span className="chip px-3 py-1.5 text-xs">
            <span aria-hidden="true">♥</span> {savedNotes.length} saved
          </span>
        </div>

        {savedNotes.length === 0 ? (
          <div className="paper-card rounded-[1.6rem] p-6 text-center sm:p-8">
            <Glyph name="heart" className="mx-auto h-12 w-12" />
            <p className="mt-2 font-hand text-2xl leading-snug text-ink">
              No favourites saved yet. Tap the little heart on a note and it will wait for you here. 🤍
            </p>
            <p className="mt-1 text-xs font-bold text-brown">
              You can save any daily note, on any day. Nothing expires.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {savedNotes.map((note, index) => (
              <article key={note.id} className="paper-card relative rounded-[1.5rem] p-4 pb-3">
                <span
                  className={`tape-piece -top-2.5 ${index % 2 === 0 ? 'left-6 -rotate-3' : 'right-6 rotate-2'}`}
                  aria-hidden="true"
                />
                <span className="pointer-events-none absolute right-4 top-2 font-hand text-4xl leading-none text-tangerine/40" aria-hidden="true">
                  ♥
                </span>
                <p className="pr-5 font-display text-base font-bold leading-relaxed text-ink">“{note.text}”</p>
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-brown/10 pt-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-brown/65">
                    Saved with love
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggle(note)}
                    className="btn-ghost min-h-[40px] px-3 py-1.5 text-xs text-brown"
                    aria-label={`Remove this note from favourites: ${note.text}`}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="mt-6 text-center text-[11px] font-semibold leading-relaxed text-brown/75">
        Today&apos;s note comes from the local date on your device. The collection has {dailyNotes.length} notes and cycles
        gently, so a favourite may come around again. No notifications, no tracking, no guilt.
      </p>
    </div>
  );
}

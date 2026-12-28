import { useState } from 'react';
import type { SongConfig } from '../config/schema';
import { personalConfig } from '../config/personal';
import { hasExternalLink, hasPlayableAudio, isSongPlaceholder, songs } from '../config/songs';
import { eggMessages, messages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

export default function SoundtrackPage() {
  const { state, toggleFavouriteSong, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [secretFound, setSecretFound] = useState(() => state.eggsFound.includes('soundtrack-secret'));

  const favourite = state.favouriteSongId ? songs.find((song) => song.id === state.favouriteSongId) ?? null : null;
  const playingSong = playingId ? songs.find((song) => song.id === playingId) ?? null : null;
  const placeholderCount = songs.filter(isSongPlaceholder).length;
  const totalNotes = songs.reduce((sum, song) => sum + (song.note ? 1 : 0), 0);

  const handleFavourite = (song: SongConfig) => {
    toggleFavouriteSong(song.id);
    playSfx('heart');
  };

  const handleSecret = () => {
    discoverEgg('soundtrack-secret');
    setSecretFound(true);
    playSfx('magic');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A vinyl and cassette corner for us"
        title="Our Soundtrack"
        subtitle={personalConfig.locations.soundtrack.description}
        glyph={<Glyph name="soundtrack" className="h-10 w-10" />}
        accent="forest"
      >
        <span className="chip px-3 py-2 text-sm">
          <Glyph name="headphones" className="h-4 w-4" /> {songs.length} {songs.length === 1 ? 'track slot' : 'track slots'}
        </span>
        {favourite && (
          <span className="chip px-3 py-2 text-sm">💗 Your favourite: {favourite.title}</span>
        )}
      </PageHeader>

      {/* Hero: vinyl corner */}
      <section
        className="paper-card relative overflow-hidden rounded-[1.9rem] p-4 shadow-card sm:p-6"
        aria-labelledby="soundtrack-player-title"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-tangerine/15"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-olive/15"
          aria-hidden="true"
        />

        <div className="relative grid items-center gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
          {/* Vinyl player */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative flex h-48 w-48 items-center justify-center rounded-[1.6rem] border-2 border-brown/25 bg-[#7A5638] shadow-lift sm:h-56 sm:w-56">
              <div className="absolute inset-2 rounded-[1.25rem] border border-cream/15" aria-hidden="true" />
              {/* Turntable platter */}
              <div
                className={`relative flex h-36 w-36 items-center justify-center rounded-full shadow-lift sm:h-44 sm:w-44 ${
                  playingSong ? 'animate-spin [animation-duration:5s]' : ''
                }`}
                style={{
                  background:
                    'repeating-radial-gradient(circle at center, #26303b 0 3px, #1c242d 3px 6px)',
                  boxShadow: '0 0 0 4px #3b2a20, inset 0 0 0 2px rgba(255,245,228,0.12)',
                }}
                aria-hidden="true"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-4 border-[#243447] bg-tangerine sm:h-20 sm:w-20">
                  <div className="flex h-10 w-10 flex-col items-center justify-center rounded-full bg-cream text-center sm:h-12 sm:w-12">
                    <Glyph name="tangerine" className="h-6 w-6 sm:h-7 sm:w-7" />
                    <span className="mt-[-3px] text-[7px] font-extrabold uppercase tracking-wider text-brown">ours</span>
                  </div>
                </div>
                <span className="absolute bottom-4 right-7 h-2 w-2 rounded-full bg-cream/70" />
              </div>
              {/* Tonearm */}
              <div className="absolute right-3 top-3 h-16 w-2 origin-top rotate-[24deg] rounded-full bg-cream/80 shadow-soft sm:h-20" aria-hidden="true">
                <span className="absolute -bottom-1 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-tangerine" />
              </div>
              {/* Knobs */}
              <div className="absolute bottom-2 left-3 flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-olive" />
                <span className="h-2.5 w-2.5 rounded-full bg-rose" />
              </div>
            </div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-brown/75" aria-live="polite">
              {playingSong ? `Now playing: ${playingSong.title}` : 'The record is resting'}
            </p>
          </div>

          {/* Copy */}
          <div>
            <h2 id="soundtrack-player-title" className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">
              Some songs don&apos;t just sound beautiful. They sound like us.
            </h2>
            <p className="mt-2.5 font-hand text-[1.6rem] leading-[1.2] text-brown sm:text-[1.8rem]">
              Somewhere between sharing songs and sharing smiles, you became someone incredibly special to me.
            </p>

            <div className="mt-4 rounded-2xl border border-brown/15 bg-cream/80 px-4 py-3">
              <p className="text-xs font-bold leading-relaxed text-brown">
                {playingSong
                  ? 'A real song is playing through your device right now. Press pause on its player below whenever you like.'
                  : 'This little record only spins when a real, playable song is playing. Nothing here pretends to play.'}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSecret}
                className="scene-button-hotspot relative inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dashed border-burnt/45 bg-[#FFF2DC] px-3.5 py-1.5 text-xs font-extrabold text-brown shadow-soft transition hover:bg-[#FFE9C9] active:scale-[0.98]"
                aria-label="A tiny paper note tucked into the corner of the record sleeve. Tap it."
                title="What is this little note tucked into the sleeve?"
              >
                <span aria-hidden="true" className="text-base">🎵</span>
                <span className="rotate-[-2deg] font-hand text-lg leading-none text-burnt">For Pavii ♪</span>
                <span className="absolute -right-1 -top-2 text-sm" aria-hidden="true">✨</span>
              </button>
              {secretFound && (
                <p className="font-hand text-xl leading-snug text-ink" role="status">
                  {eggMessages['soundtrack-secret']}
                </p>
              )}
            </div>
            <p className="mt-2 text-[11px] font-semibold text-brown/70">
              {songs.length} {songs.length === 1 ? 'slot' : 'slots'} · {totalNotes} with personal notes · {placeholderCount}{' '}
              {placeholderCount === 1 ? 'still a placeholder' : 'still placeholders'}
            </p>
          </div>
        </div>
      </section>

      {/* Song list */}
      <section className="mt-6" aria-labelledby="soundtrack-list-title">
        <div className="mb-3 flex items-center gap-3">
          <h2 id="soundtrack-list-title" className="font-display text-xl font-extrabold sm:text-2xl">
            Our playlist
          </h2>
          <span className="h-px flex-1 bg-brown/15" aria-hidden="true" />
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-brown/70">Made for us</span>
        </div>

        {songs.length === 0 ? (
          <div className="paper-card rounded-[1.6rem] p-6 text-center">
            <Glyph name="headphones" className="mx-auto h-12 w-12" />
            <p className="mt-2 font-hand text-2xl text-ink">{messages.soundtrackEmpty}</p>
            <p className="mt-1 text-xs font-bold text-brown">
              Add songs, artists and little notes in the soundtrack config, and they will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {songs.map((song, index) => {
              const isFavourite = state.favouriteSongId === song.id;
              const placeholder = isSongPlaceholder(song);
              const external = hasExternalLink(song);
              const playable = hasPlayableAudio(song);
              const hasArtwork = Boolean(song.artwork);
              return (
                <article
                  key={song.id}
                  className={`paper-card relative flex flex-col rounded-[1.55rem] p-4 transition duration-200 ${
                    isFavourite ? 'border-2 border-rose/70 bg-[#FDF2EE] shadow-lift' : ''
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {/* Artwork or illustrated cassette */}
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-brown/20 bg-[#F4E1C2] shadow-soft sm:h-24 sm:w-24">
                      {hasArtwork ? (
                        <img
                          src={song.artwork}
                          alt={`Album artwork for ${song.title}`}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center" aria-hidden="true">
                          <div className="relative flex h-10 w-14 items-center justify-center rounded-md border-2 border-brown/50 bg-cream shadow-soft">
                            <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-brown/60 bg-tangerine">
                              <span className="h-1.5 w-1.5 rounded-full bg-cream" />
                            </span>
                            <span className="absolute bottom-1 left-1 h-1.5 w-1.5 rounded-full bg-brown/60" />
                            <span className="absolute bottom-1 right-1 h-1.5 w-1.5 rounded-full bg-brown/60" />
                          </div>
                          <span className="text-[9px] font-extrabold uppercase tracking-wider text-brown/75">Track {index + 1}</span>
                        </div>
                      )}
                      {placeholder && (
                        <span
                          className="absolute left-1 top-1 rounded-full bg-cream/90 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-brown shadow-soft"
                          title="This is an editable placeholder"
                        >
                          Placeholder
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-burnt">
                            Track {String(index + 1).padStart(2, '0')}
                          </p>
                          <h3 className="mt-0.5 break-words font-display text-lg font-extrabold leading-snug">
                            {song.title}
                          </h3>
                          <p className="text-xs font-extrabold text-brown">{song.artist}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleFavourite(song)}
                          aria-pressed={isFavourite}
                          aria-label={
                            isFavourite ? `Remove ${song.title} as favourite song` : `Choose ${song.title} as favourite song`
                          }
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg transition active:scale-95 ${
                            isFavourite
                              ? 'border-rose bg-rose/30 text-[#8F4A40]'
                              : 'border-brown/15 bg-cream/80 text-brown hover:border-rose/60'
                          }`}
                          title={isFavourite ? 'Your favourite song' : 'Choose as favourite'}
                        >
                          <span aria-hidden="true">{isFavourite ? '♥' : '♡'}</span>
                        </button>
                      </div>
                      <p className="mt-1.5 break-words font-hand text-[1.35rem] leading-[1.2] text-ink">{song.note}</p>
                    </div>
                  </div>

                  {/* Honest playback / link area */}
                  <div className="mt-3 flex flex-col gap-2">
                    {playable && (
                      <div className="rounded-2xl border border-olive/40 bg-[#F1F4E9] px-2.5 py-2">
                        <p className="mb-1 text-[10px] font-extrabold uppercase tracking-wider text-forest">
                          Playable audio
                        </p>
                        <audio
                          controls
                          preload="none"
                          src={song.audioUrl}
                          className="w-full"
                          onPlay={() => setPlayingId(song.id)}
                          onPause={() => setPlayingId((current) => (current === song.id ? null : current))}
                          onEnded={() => setPlayingId((current) => (current === song.id ? null : current))}
                        >
                          Your browser does not support the audio element.
                        </audio>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2">
                      {external && (
                        <a
                          href={song.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-secondary min-h-[44px] px-4 py-2 text-sm"
                          aria-label={`Open the link for ${song.title} in a new tab`}
                        >
                          Open the song ↗
                        </a>
                      )}
                      {playable && !external && (
                        <span className="chip px-2.5 py-1 text-[11px]">▶ Audio added</span>
                      )}
                      {!playable && !external && (
                        <p className="rounded-xl border border-brown/12 bg-cream/70 px-3 py-2 text-[11px] font-bold leading-snug text-brown/85">
                          {placeholder
                            ? 'This space is saved for a song that sounds like us. A link or audio file has not been added yet.'
                            : 'No link or audio file has been added for this song yet.'}
                        </p>
                      )}
                      {isFavourite && (
                        <span className="chip border-rose/50 bg-rose/20 px-2.5 py-1 text-[11px] text-[#7E4139]">
                          ♥ Your favourite
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-4 text-center text-[11px] font-semibold leading-relaxed text-brown/75">
          Each slot is an editable placeholder until real songs and links are added. Only songs with a real audio
          file or a real link get a player — nothing here fakes playback. External links open in a new tab.
        </p>
      </section>
    </div>
  );
}

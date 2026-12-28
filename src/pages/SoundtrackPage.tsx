import { useState } from 'react';
import { personalConfig } from '../config/personal';
import { hasExternalLink } from '../config/songs';
import { eggMessages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { useMusic, isPlayableSong } from '../context/MusicContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import { Vinyl } from '../components/music/MusicPlayer';

export default function SoundtrackPage() {
  const { state, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const music = useMusic();
  const [secretFound, setSecretFound] = useState(() => state.eggsFound.includes('soundtrack-secret'));

  const handleFavourite = (songId: string) => {
    music.toggleFavourite(songId);
    playSfx('heart');
  };

  const handleSecret = () => {
    discoverEgg('soundtrack-secret');
    setSecretFound(true);
    playSfx('magic');
  };

  const activeTrack = music.currentTrack;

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
          <Glyph name="headphones" className="h-4 w-4" /> {music.tracks.length} songs
        </span>
        {music.favouriteIds.length > 0 && (
          <span className="chip px-3 py-2 text-sm">
            ❤ {music.favouriteIds.length} favourite {music.favouriteIds.length === 1 ? 'song' : 'songs'}
          </span>
        )}
      </PageHeader>

      {/* Hero: vinyl corner */}
      <section
        className="paper-card relative overflow-hidden rounded-[1.9rem] p-4 shadow-card sm:p-6"
        aria-labelledby="soundtrack-player-title"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-tangerine/15" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-olive/15" aria-hidden="true" />

        <div className="relative grid items-center gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
          {/* Vinyl player */}
          <div className="flex flex-col items-center gap-2">
            <div className="relative flex h-48 w-48 items-center justify-center rounded-[1.6rem] border-2 border-brown/25 bg-[#7A5638] shadow-lift sm:h-56 sm:w-56">
              <div className="absolute inset-2 rounded-[1.25rem] border border-cream/15" aria-hidden="true" />
              <Vinyl song={activeTrack} playing={music.isPlaying} className="h-32 w-32 sm:h-40 sm:w-40" />
              <div className="absolute right-3 top-3 h-14 w-2 origin-top rotate-[24deg] rounded-full bg-cream/80 shadow-soft sm:h-20" aria-hidden="true">
                <span className="absolute -bottom-1 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-tangerine" />
              </div>
              <div className="absolute bottom-2 left-3 flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-olive" />
                <span className="h-2.5 w-2.5 rounded-full bg-rose" />
              </div>
            </div>
            <p className="text-center text-[11px] font-extrabold uppercase tracking-wider text-brown/75" aria-live="polite">
              {music.isPlaying && activeTrack
                ? `Now playing: ${activeTrack.title}`
                : activeTrack
                  ? `Paused: ${activeTrack.title}`
                  : 'The record is resting'}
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

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  if (activeTrack) music.togglePlay();
                  else music.playTrack(0);
                }}
                className="btn-primary min-h-[48px] px-5 py-2.5 text-sm"
                aria-label={music.isPlaying ? 'Pause the current song' : activeTrack ? 'Play the current song' : 'Play Unna Nenachathum'}
              >
                {music.isPlaying ? '❚❚ Pause' : '▶ Play'}
                {!activeTrack && <span className="font-bold">· Track 1</span>}
              </button>
              {activeTrack && (
                <button
                  type="button"
                  onClick={() => {
                    playSfx('click');
                    music.setExpanded(true);
                  }}
                  className="btn-secondary min-h-[48px] px-5 py-2.5 text-sm"
                >
                  Open full player
                </button>
              )}
              <button
                type="button"
                onClick={handleSecret}
                className="scene-button-hotspot relative inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dashed border-burnt/45 bg-[#FFF2DC] px-3.5 py-1.5 text-xs font-extrabold text-brown shadow-soft transition hover:bg-[#FFE9C9] active:scale-[0.98]"
                aria-label="A tiny paper note tucked into the corner of the record sleeve. Tap it."
                title="What is this little note tucked into the sleeve?"
              >
                <span aria-hidden="true" className="text-base">
                  🎵
                </span>
                <span className="rotate-[-2deg] font-hand text-lg leading-none text-burnt">For Pavii ♪</span>
                <span className="absolute -right-1 -top-2 text-sm" aria-hidden="true">
                  ✨
                </span>
              </button>
            </div>
            {secretFound && (
              <p className="mt-2 font-hand text-xl leading-snug text-ink" role="status">
                {eggMessages['soundtrack-secret']}
              </p>
            )}
            {music.error && (
              <p role="alert" className="mt-2 rounded-2xl border border-burnt/35 bg-[#FBE7D5] px-3 py-2 text-xs font-extrabold text-[#8a4d20]">
                {music.error}
              </p>
            )}
            <p className="mt-2 text-[11px] font-semibold leading-relaxed text-brown/75">
              The song keeps playing while you explore our little world. Use the mini player at the bottom of the screen.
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
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-brown/70">In our order</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {music.tracks.map((song, index) => {
            const isFavourite = music.favouriteIds.includes(song.id);
            const isActive = music.currentIndex === index;
            const isPlaying = isActive && music.isPlaying;
            const playable = isPlayableSong(song);
            const external = hasExternalLink(song);
            return (
              <article
                key={song.id}
                className={`paper-card relative flex flex-col rounded-[1.55rem] p-4 transition duration-200 ${
                  isActive ? 'border-2 border-tangerine/80 bg-[#FFF6E6] shadow-lift' : ''
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-brown/20 bg-[#F4E1C2] shadow-soft sm:h-24 sm:w-24">
                    {song.artwork ? (
                      <img src={song.artwork} alt={`Album artwork for ${song.title}`} loading="lazy" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center p-2" aria-hidden="true">
                        <Vinyl song={song} playing={isPlaying} className="h-16 w-16 sm:h-20 sm:w-20" />
                      </div>
                    )}
                    {isPlaying && (
                      <span className="absolute left-1 top-1 rounded-full bg-cream/95 px-1.5 py-0.5 text-[8px] font-extrabold uppercase tracking-wide text-burnt shadow-soft">
                        Playing
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-burnt">
                          Track {String(index + 1).padStart(2, '0')}
                        </p>
                        <h3 className="mt-0.5 break-words font-display text-lg font-extrabold leading-snug">{song.title}</h3>
                        <p className="text-xs font-extrabold text-brown">{song.movie ?? song.artist}</p>
                        {song.movie && song.artist && <p className="text-[11px] font-bold text-brown/75">{song.artist}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFavourite(song.id)}
                        aria-pressed={isFavourite}
                        aria-label={isFavourite ? `Remove ${song.title} from favourite songs` : `Add ${song.title} to favourite songs`}
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 text-lg transition active:scale-95 ${
                          isFavourite
                            ? 'border-rose bg-rose/30 text-[#8F4A40]'
                            : 'border-brown/15 bg-cream/80 text-brown hover:border-rose/60'
                        }`}
                        title={isFavourite ? 'Favourite song' : 'Add to favourite songs'}
                      >
                        <span aria-hidden="true">{isFavourite ? '♥' : '♡'}</span>
                      </button>
                    </div>
                    {song.special && (
                      <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-tangerine/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-burnt">
                        ✨ {song.special}
                      </span>
                    )}
                    <p className="mt-1.5 break-words font-hand text-[1.35rem] leading-[1.2] text-ink">{song.note}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('click');
                      music.playTrack(index);
                    }}
                    className={`min-h-[44px] rounded-full px-4 py-2 text-sm font-extrabold transition active:scale-[0.98] ${
                      isActive
                        ? 'bg-tangerine text-ink shadow-soft hover:bg-[#f0a64e]'
                        : 'border-2 border-burnt/35 bg-cream/85 text-ink hover:border-burnt/60'
                    }`}
                    aria-label={`${isPlaying ? 'Pause' : 'Play'} ${song.title}`}
                  >
                    {isPlaying ? '❚❚ Pause' : '▶ Play'}
                  </button>
                  {external && (
                    <a
                      href={song.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary min-h-[44px] px-4 py-2 text-sm"
                      aria-label={`Open the official link for ${song.title} in a new tab`}
                    >
                      Open the song ↗
                    </a>
                  )}
                  {!playable && !external && (
                    <span className="rounded-xl border border-brown/12 bg-cream/70 px-3 py-1.5 text-[11px] font-bold text-brown/85">
                      Not available for playback here yet.
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

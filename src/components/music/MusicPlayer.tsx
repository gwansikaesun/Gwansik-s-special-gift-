import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import type { SongConfig } from '../../config/schema';
import { useAudio } from '../../context/AudioContext';
import { useMusic, formatMusicTime, isPlayableSong } from '../../context/MusicContext';
import { Glyph } from '../illustrations/Glyphs';

/** Rotating vinyl record. The spin pauses (and keeps its angle) while music pauses. */
export function Vinyl({
  song,
  playing,
  className = 'h-24 w-24',
}: {
  song: SongConfig | null;
  playing: boolean;
  className?: string;
}) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full ${className}`}
      role="img"
      aria-label={playing ? 'Vinyl record spinning' : 'Vinyl record resting'}
      style={{
        background: 'repeating-radial-gradient(circle at center, #26303b 0 3px, #1c242d 3px 6px)',
        boxShadow: '0 0 0 4px #3b2a20, 0 10px 22px -10px rgba(36,52,71,0.65), inset 0 0 0 2px rgba(255,245,228,0.12)',
      }}
    >
      <span
        className={`absolute inset-0 animate-spin rounded-full ${playing ? '' : '[animation-play-state:paused]'}`}
        style={{ animationDuration: '6s' }}
        aria-hidden="true"
      >
        <span className="absolute left-1/2 top-[11%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-cream/70" />
      </span>
      <span className="relative flex h-[46%] w-[46%] items-center justify-center overflow-hidden rounded-full border-[3px] border-[#243447] bg-tangerine">
        {song?.artwork ? (
          <img src={song.artwork} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <Glyph name="tangerine" className="h-[78%] w-[78%]" />
        )}
      </span>
    </div>
  );
}

function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      {playing ? <path d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z" /> : <path d="M8 5.2v13.6L19 12z" />}
    </svg>
  );
}

function SkipIcon({ back = false }: { back?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 ${back ? 'rotate-180' : ''}`} fill="currentColor" aria-hidden="true">
      <path d="M5 5h2.2v14H5zM19 5.4v13.2L8.6 12z" />
    </svg>
  );
}

function GripIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <circle cx="9" cy="7" r="1.6" />
      <circle cx="15" cy="7" r="1.6" />
      <circle cx="9" cy="12" r="1.6" />
      <circle cx="15" cy="12" r="1.6" />
      <circle cx="9" cy="17" r="1.6" />
      <circle cx="15" cy="17" r="1.6" />
    </svg>
  );
}

const POSITION_KEY = 'our-tangerine-days.music-position';
const COLLAPSED_KEY = 'our-tangerine-days.music-collapsed';
const EDGE = 8;

interface SavedPosition {
  x: number;
  y: number;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

const readPosition = (): SavedPosition | null => {
  try {
    const raw = window.localStorage.getItem(POSITION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedPosition>;
    if (typeof parsed.x === 'number' && typeof parsed.y === 'number' && Number.isFinite(parsed.x) && Number.isFinite(parsed.y)) {
      return { x: parsed.x, y: parsed.y };
    }
  } catch {
    // Ignore unreadable saved positions.
  }
  return null;
};

const writePosition = (position: SavedPosition | null) => {
  try {
    if (position) window.localStorage.setItem(POSITION_KEY, JSON.stringify(position));
    else window.localStorage.removeItem(POSITION_KEY);
  } catch {
    // Storage may be unavailable.
  }
};

const readCollapsed = (): boolean => {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === '1';
  } catch {
    return false;
  }
};

const writeCollapsed = (collapsed: boolean) => {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, collapsed ? '1' : '0');
  } catch {
    // Storage may be unavailable.
  }
};

/** Small persistent, draggable music player shown on every route once a song is chosen. */
export function MiniPlayer() {
  const music = useMusic();
  const { playSfx } = useAudio();
  const location = useLocation();
  const compactForGame = location.pathname.startsWith('/games/');
  const track = music.currentTrack;
  const panelRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; originX: number; originY: number; moved: boolean } | null>(null);
  const [collapsed, setCollapsed] = useState<boolean>(() => (typeof window === 'undefined' ? false : readCollapsed()));
  const [pos, setPos] = useState<SavedPosition | null>(() => (typeof window === 'undefined' ? null : readPosition()));
  const [dragging, setDragging] = useState(false);

  const bounds = useCallback(() => {
    const el = panelRef.current;
    const width = el?.offsetWidth ?? 320;
    const height = el?.offsetHeight ?? 64;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    return {
      minX: EDGE,
      maxX: Math.max(EDGE, vw - width - EDGE),
      minY: EDGE + 8,
      maxY: Math.max(EDGE, vh - height - EDGE - 8),
      width,
      height,
    };
  }, []);

  const clampToViewport = useCallback(
    (position: SavedPosition): SavedPosition => {
      const b = bounds();
      return { x: clamp(position.x, b.minX, b.maxX), y: clamp(position.y, b.minY, b.maxY) };
    },
    [bounds],
  );

  // Clamp the saved position when the screen resizes or the device rotates.
  useEffect(() => {
    if (!pos) return;
    const onResize = () => {
      setPos((current) => {
        if (!current) return current;
        const next = clampToViewport(current);
        if (next.x !== current.x || next.y !== current.y) writePosition(next);
        return next;
      });
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [pos, clampToViewport]);

  useEffect(() => {
    writeCollapsed(collapsed);
  }, [collapsed]);

  // The full player's reset button asks the mini player to go back to its default spot.
  useEffect(() => {
    const reset = () => setPos(null);
    window.addEventListener('otd-reset-music-position', reset);
    return () => window.removeEventListener('otd-reset-music-position', reset);
  }, []);

  const onDragStart = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const el = panelRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
    setDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture can fail on some browsers; dragging still works.
    }
    event.preventDefault();
  };

  const onDragMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    drag.moved = true;
    const next = clampToViewport({ x: drag.originX + dx, y: drag.originY + dy });
    setPos(next);
  };

  const onDragEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore.
    }
    if (drag.moved) {
      setPos((current) => {
        if (current) writePosition(current);
        return current;
      });
    }
  };

  const resetPosition = () => {
    writePosition(null);
    setPos(null);
  };

  if (!track) return null;

  const style = pos ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' } : undefined;
  const showCompact = collapsed || compactForGame;

  return (
    <AnimatePresence>
      <motion.div
        key="mini-player"
        ref={panelRef}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        style={style}
        className={`fixed left-2 right-2 bottom-[calc(5.6rem+env(safe-area-inset-bottom))] z-[90] sm:left-5 sm:right-auto sm:bottom-4 sm:w-[21rem] ${compactForGame ? 'left-auto right-2 w-auto sm:w-auto' : ''} ${dragging ? 'select-none' : ''}`}
        role="region"
        aria-label="Music player. Drag the dotted handle to move it."
      >
        <div
          className={`flex items-center gap-1.5 rounded-2xl border-2 border-brown/20 bg-[#FFF8EC]/95 p-1.5 shadow-lift backdrop-blur-md ${dragging ? 'ring-2 ring-tangerine' : ''}`}
          style={{ touchAction: 'none' }}
        >
          {/* Dedicated drag handle (not a playback button) */}
          <button
            type="button"
            onPointerDown={onDragStart}
            onPointerMove={onDragMove}
            onPointerUp={onDragEnd}
            onPointerCancel={onDragEnd}
            className="flex h-11 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl text-brown/70 transition hover:bg-cream active:cursor-grabbing"
            aria-label="Drag to move the music player. Use arrow keys to move it."
            title="Drag to move"
            onKeyDown={(event) => {
              if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
              event.preventDefault();
              const base = pos ?? { x: 16, y: window.innerHeight - 100 };
              const step = 24;
              const next = clampToViewport({
                x: base.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0),
                y: base.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0),
              });
              setPos(next);
              writePosition(next);
            }}
          >
            <GripIcon />
          </button>

          {showCompact ? (
            <button
              type="button"
              onClick={() => {
                playSfx('click');
                if (compactForGame) music.setExpanded(true);
                else setCollapsed(false);
              }}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-tangerine text-ink shadow-soft transition active:scale-95"
              aria-label={`Expand music player. ${music.isPlaying ? 'Now playing' : 'Paused'}: ${track.title}`}
              title={track.title}
            >
              <PlayIcon playing={music.isPlaying} />
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  music.setExpanded(true);
                }}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-xl px-1 py-1 text-left transition hover:bg-cream active:scale-[0.99]"
                aria-label={`Open the full player. Now ${music.isPlaying ? 'playing' : 'paused'}: ${track.title}`}
              >
                <Vinyl song={track} playing={music.isPlaying} className="h-11 w-11" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-extrabold leading-tight text-ink">{track.title}</span>
                  <span className="block truncate text-[10px] font-bold leading-tight text-brown/80">
                    {music.error
                      ? music.error
                      : music.isLoading
                        ? 'Loading…'
                        : `${track.movie ?? track.artist} · ${formatMusicTime(music.currentTime)}`}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  music.togglePlay();
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-tangerine text-ink shadow-soft transition active:scale-95"
                aria-label={music.isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
              >
                <PlayIcon playing={music.isPlaying} />
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  music.next();
                }}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brown/15 bg-cream/90 text-brown transition hover:border-burnt/40 active:scale-95"
                aria-label="Next song"
              >
                <SkipIcon />
              </button>
              <button
                type="button"
                onClick={() => {
                  playSfx('click');
                  setCollapsed(true);
                }}
                className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-brown/75 transition hover:bg-cream active:scale-95"
                aria-label="Collapse into a small music button"
                title="Collapse"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 15l6-6 6 6" />
                </svg>
              </button>
            </>
          )}
          {(pos || collapsed) && (
            <button
              type="button"
              onClick={() => {
                resetPosition();
                if (collapsed) {
                  setCollapsed(false);
                  writeCollapsed(false);
                }
              }}
              className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-brown/70 transition hover:bg-cream active:scale-95"
              aria-label="Reset music player position"
              title="Reset position"
            >
              <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5" />
              </svg>
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/** Expandable full player with seek bar, volume, shuffle, repeat and the track list. */
export function FullPlayer() {
  const music = useMusic();
  const { playSfx } = useAudio();
  const open = music.expanded;
  const track = music.currentTrack;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') music.setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, music]);

  const repeatLabel = music.repeat === 'one' ? 'Repeat one' : music.repeat === 'all' ? 'Repeat all' : 'Repeat off';
  const rangeClass = 'h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E6D5BC] accent-[#C97835]';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[120] flex items-end justify-center bg-night/55 backdrop-blur-[2px] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) music.setExpanded(false);
          }}
          role="presentation"
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="Our soundtrack player"
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 0.8, 0.3, 1] }}
            className="paper-card flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-[2rem] shadow-lift sm:rounded-[2rem]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-brown/12 px-4 py-3">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-burnt">Our Soundtrack</p>
                <h2 className="truncate font-display text-lg font-extrabold leading-tight">
                  {track ? track.title : 'Choose a song'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => music.setExpanded(false)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brown/20 bg-cream text-2xl font-bold leading-none text-brown transition active:scale-95"
                aria-label="Close music player"
              >
                ×
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-5 pt-4">
              {track ? (
                <>
                  <div className="flex items-center gap-4">
                    <Vinyl song={track} playing={music.isPlaying} className="h-24 w-24 sm:h-28 sm:w-28" />
                    <div className="min-w-0 flex-1">
                      {track.special && (
                        <span className="mb-1 inline-flex rounded-full bg-tangerine/25 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-burnt">
                          {track.special}
                        </span>
                      )}
                      <p className="break-words font-display text-xl font-extrabold leading-tight">{track.title}</p>
                      <p className="mt-0.5 text-sm font-extrabold text-brown">{track.movie ?? track.artist}</p>
                      {track.movie && track.artist && <p className="text-xs font-bold text-brown/75">{track.artist}</p>}
                      <button
                        type="button"
                        onClick={() => {
                          playSfx('heart');
                          music.toggleFavourite(track.id);
                        }}
                        aria-pressed={music.favouriteIds.includes(track.id)}
                        className={`mt-2 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-2 px-3 py-1 text-xs font-extrabold transition active:scale-95 ${
                          music.favouriteIds.includes(track.id)
                            ? 'border-rose bg-[#F9E4DF] text-ink'
                            : 'border-brown/15 bg-cream/80 text-brown'
                        }`}
                        aria-label={music.favouriteIds.includes(track.id) ? 'Remove from favourite songs' : 'Add to favourite songs'}
                      >
                        <span aria-hidden="true">{music.favouriteIds.includes(track.id) ? '♥' : '♡'}</span>
                        Favourite
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 break-words font-hand text-[1.45rem] leading-[1.2] text-ink">{track.note}</p>

                  {music.error && (
                    <p role="alert" className="mt-3 rounded-2xl border border-burnt/35 bg-[#FBE7D5] px-3 py-2 text-xs font-extrabold text-[#8a4d20]">
                      {music.error}
                    </p>
                  )}

                  {/* Seek bar */}
                  <div className="mt-4">
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, music.duration || 0)}
                      step={0.5}
                      value={Math.min(music.currentTime, music.duration || 0)}
                      onChange={(event) => music.seek(Number(event.target.value))}
                      disabled={!music.duration || !isPlayableSong(track)}
                      className={rangeClass}
                      aria-label="Seek through the song"
                    />
                    <div className="mt-1 flex justify-between text-[11px] font-extrabold text-brown">
                      <span>{formatMusicTime(music.currentTime)}</span>
                      <span>{music.isLoading ? 'Loading…' : formatMusicTime(music.duration)}</span>
                    </div>
                  </div>

                  {/* Transport controls */}
                  <div className="mt-3 flex items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        music.toggleShuffle();
                      }}
                      aria-pressed={music.shuffle}
                      className={`flex h-11 min-w-[44px] items-center justify-center rounded-full border-2 px-3 text-xs font-extrabold transition active:scale-95 ${
                        music.shuffle ? 'border-tangerine bg-[#FFF0D4] text-ink' : 'border-brown/15 bg-cream/70 text-brown'
                      }`}
                      aria-label={`Shuffle ${music.shuffle ? 'on' : 'off'}`}
                    >
                      🔀
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        music.previous();
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-brown/15 bg-cream/90 text-brown transition active:scale-95"
                      aria-label="Previous song"
                    >
                      <SkipIcon back />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        music.togglePlay();
                      }}
                      className="flex h-14 w-14 items-center justify-center rounded-full bg-tangerine text-ink shadow-card transition hover:bg-[#f0a64e] active:scale-95"
                      aria-label={music.isPlaying ? 'Pause' : 'Play'}
                    >
                      <PlayIcon playing={music.isPlaying} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        music.next();
                      }}
                      className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-brown/15 bg-cream/90 text-brown transition active:scale-95"
                      aria-label="Next song"
                    >
                      <SkipIcon />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx('click');
                        music.cycleRepeat();
                      }}
                      aria-label={repeatLabel}
                      className={`flex h-11 min-w-[44px] items-center justify-center rounded-full border-2 px-2.5 text-xs font-extrabold transition active:scale-95 ${
                        music.repeat !== 'off' ? 'border-tangerine bg-[#FFF0D4] text-ink' : 'border-brown/15 bg-cream/70 text-brown'
                      }`}
                    >
                      {music.repeat === 'one' ? '🔂' : '🔁'}
                    </button>
                  </div>
                  <p className="mt-1.5 text-center text-[10px] font-extrabold uppercase tracking-wider text-brown/70">
                    {music.shuffle ? 'Shuffle on' : 'Shuffle off'} · {repeatLabel}
                  </p>

                  {/* Volume */}
                  <label className="mt-3 block">
                    <span className="mb-1 flex items-center justify-between text-xs font-extrabold text-brown">
                      <span>Volume</span>
                      <span>{Math.round(music.volume * 100)}%</span>
                    </span>
                    <span className="flex items-center gap-2">
                      <span aria-hidden="true">🔈</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={music.volume}
                        onChange={(event) => music.setVolume(Number(event.target.value))}
                        className={rangeClass}
                        aria-label="Music volume"
                      />
                      <span aria-hidden="true">🔊</span>
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      try {
                        window.localStorage.removeItem('our-tangerine-days.music-position');
                        window.localStorage.setItem('our-tangerine-days.music-collapsed', '0');
                      } catch {
                        // Storage may be unavailable.
                      }
                      window.dispatchEvent(new Event('otd-reset-music-position'));
                      playSfx('click');
                    }}
                    className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-brown/20 bg-cream/80 px-3.5 py-1.5 text-xs font-extrabold text-brown transition hover:bg-cream active:scale-95"
                  >
                    Reset player position
                  </button>
                </>
              ) : (
                <p className="rounded-2xl border border-brown/15 bg-cream/70 px-4 py-4 text-sm font-bold text-brown">
                  Choose a song below to start our soundtrack.
                </p>
              )}

              {/* Track list */}
              <div className="mt-5">
                <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.16em] text-brown/75">Our playlist</p>
                <ol className="space-y-1.5">
                  {music.tracks.map((song, index) => {
                    const active = music.currentIndex === index;
                    const playable = isPlayableSong(song);
                    return (
                      <li key={song.id}>
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('click');
                            music.playTrack(index);
                          }}
                          aria-current={active ? 'true' : undefined}
                          className={`flex min-h-[52px] w-full items-center gap-2.5 rounded-2xl border-2 px-2.5 py-2 text-left transition active:scale-[0.99] ${
                            active
                              ? 'border-tangerine bg-[#FFF0D4] text-ink'
                              : 'border-brown/12 bg-cream/65 text-brown hover:border-tangerine/50'
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-extrabold text-burnt">
                            {active && music.isPlaying ? '♪' : index + 1}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold text-ink">
                              {song.title}
                              {song.special && <span className="ml-1.5 text-[10px] font-extrabold text-burnt">· Special</span>}
                            </span>
                            <span className="block truncate text-[11px] font-bold text-brown/80">
                              {song.movie ?? song.artist}
                              {!playable ? ' · Not available here' : ''}
                            </span>
                          </span>
                          {music.favouriteIds.includes(song.id) && (
                            <span className="text-rose" aria-label="Favourite song">
                              ♥
                            </span>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

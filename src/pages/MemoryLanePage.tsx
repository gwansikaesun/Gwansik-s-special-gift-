import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import type { MemoryEntry } from '../config/schema';
import { isMemoryPlaceholder, memoryCategories } from '../config/memories';
import { eggMessages, messages } from '../config/messages';
import { useAudio } from '../context/AudioContext';
import { Glyph } from '../components/illustrations/Glyphs';

/* Original width / height of each scrapbook photograph, used to size every
   spread from the real image shape without cropping or stretching. */
const SCRAPBOOK_RATIOS: Record<string, number> = {
  'page-01.webp': 1600 / 900,
  'page-02.webp': 1600 / 900,
  'page-03.webp': 1600 / 900,
  'page-04.webp': 1600 / 900,
  'page-05.webp': 1600 / 900,
  'page-06.webp': 788 / 1400,
  'page-07.webp': 787 / 1400,
  'page-08.webp': 1599 / 899,
  'page-09.webp': 787 / 1400,
  'page-10.webp': 1599 / 899,
  'page-11.webp': 1599 / 899,
  'page-12.webp': 1599 / 899,
  'page-13.webp': 1599 / 899,
  'page-14.webp': 1599 / 899,
  'page-15.webp': 1600 / 900,
  'page-16.webp': 1280 / 720,
  'page-17.webp': 788 / 1400,
  'page-18.webp': 1600 / 900,
  'page-19.webp': 1280 / 720,
  'page-21.webp': 1400 / 787,
  'page-22.webp': 788 / 1400,
  'page-23.webp': 1599 / 899,
  'page-24.webp': 1599 / 899,
  'page-25.webp': 1600 / 900,
  'page-26.webp': 1600 / 900,
};

const photoRatio = (photo: string): number => {
  const name = photo.split('/').pop() ?? photo;
  return SCRAPBOOK_RATIOS[name] ?? 16 / 9;
};

type PhotoSize = { w: number; h: number };

/* Minimum rendered image size. Below this, photos are split into more spreads. */
const MIN_PHOTO_W = 120;
const MIN_PHOTO_H = 110;

const fitPhoto = (ratio: number, maxW: number, maxH: number): PhotoSize => {
  const safeRatio = Number.isFinite(ratio) && ratio > 0 ? ratio : 16 / 9;
  const limitW = Math.max(1, maxW);
  const limitH = Math.max(1, maxH);
  let w = limitW;
  let h = w / safeRatio;
  if (h > limitH) {
    h = limitH;
    w = h * safeRatio;
  }
  return { w: Math.max(1, Math.floor(w)), h: Math.max(1, Math.floor(h)) };
};

/* 1 photo fills the area. 2 sit side by side. 3 use two above and one equally
   sized centred below. 4 use a balanced 2 x 2 grid. */
const layoutPhotoSizes = (
  ratios: number[],
  W: number,
  H: number,
  gap: number,
  padX: number,
  padY: number,
): PhotoSize[] => {
  const count = ratios.length;
  if (count === 0) return [];
  if (count === 1) return [fitPhoto(ratios[0], W - padX, H - padY)];
  const cellW = (W - gap) / 2;
  if (count === 2) return ratios.map((ratio) => fitPhoto(ratio, cellW - padX, H - padY));
  const cellH = (H - gap) / 2;
  return ratios.map((ratio) => fitPhoto(ratio, cellW - padX, cellH - padY));
};

/* Paginate photos based on the available area and the photo shapes. */
const buildSpreads = (ratios: number[], W: number, H: number, gap: number, padX: number, padY: number): number[][] => {
  const spreads: number[][] = [];
  let start = 0;
  const fits = (count: number): boolean => {
    const sizes = layoutPhotoSizes(ratios.slice(start, start + count), W, H, gap, padX, padY);
    return sizes.length === count && sizes.every((size) => size.w >= MIN_PHOTO_W && size.h >= MIN_PHOTO_H);
  };
  while (start < ratios.length) {
    const remaining = ratios.length - start;
    let take = 1;
    if (remaining >= 4) {
      if (fits(4)) take = 4;
      else if (fits(2)) take = 2;
    } else if (remaining === 3) {
      if (fits(3)) take = 3;
      else if (fits(2)) take = 2;
    } else if (remaining === 2) {
      if (fits(2)) take = 2;
    }
    spreads.push(Array.from({ length: take }, (_, offset) => start + offset));
    start += take;
  }
  return spreads.length > 0 ? spreads : [[]];
};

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

/* Varied, subtle scrapbook decorations for each chapter. Every set is placed
   around the edges and corners so it never covers a photograph. */
const CHAPTER_DECOR: { corner: string; items: string[]; doodle: 'hearts' | 'flowers' | 'tangerines' | 'sparkles' | 'stars' | 'swirls' }[] = [
  { corner: 'tl', items: ['✨', '🤍'], doodle: 'hearts' },
  { corner: 'tr', items: ['🍊', '🌿'], doodle: 'tangerines' },
  { corner: 'bl', items: ['🎟️', '✨'], doodle: 'stars' },
  { corner: 'tr', items: ['☕', '🤍'], doodle: 'swirls' },
  { corner: 'tl', items: ['🌼', '✨'], doodle: 'flowers' },
  { corner: 'br', items: ['🤍', '💌'], doodle: 'hearts' },
  { corner: 'tr', items: ['📸', '✨'], doodle: 'sparkles' },
  { corner: 'bl', items: ['🍊', '🤍'], doodle: 'tangerines' },
  { corner: 'tr', items: ['🤍', '✨'], doodle: 'hearts' },
  { corner: 'tl', items: ['🦚', '✨'], doodle: 'stars' },
];

function Doodle({ kind, className = '' }: { kind: (typeof CHAPTER_DECOR)[number]['doodle']; className?: string }) {
  const stroke = '#C97835';
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true" focusable="false" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.45">
      {kind === 'hearts' && (
        <>
          <path d="M20 34 C14 26 4 30 8 40 C11 47 20 54 20 54 C20 54 29 47 32 40 C36 30 26 26 20 34Z" />
          <path d="M54 20 C50 15 43 17 45 24 C47 29 54 34 54 34 C54 34 61 29 63 24 C65 17 58 15 54 20Z" strokeWidth="1.6" />
          <path d="M52 54 C48 49 41 51 43 58 C45 62 52 67 52 67 C52 67 59 62 61 58 C63 51 56 49 52 54Z" strokeWidth="1.6" />
        </>
      )}
      {kind === 'flowers' && (
        <>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="40" cy="28" rx="7" ry="12" transform={`rotate(${angle} 40 40)`} />
          ))}
          <circle cx="40" cy="40" r="5" />
          <path d="M40 58 C40 66 36 70 32 74" />
        </>
      )}
      {kind === 'tangerines' && (
        <>
          <circle cx="26" cy="44" r="12" />
          <path d="M26 31 C29 25 35 25 38 27" />
          <circle cx="40" cy="23" r="1.6" fill={stroke} />
          <circle cx="58" cy="56" r="8" strokeWidth="1.6" />
          <path d="M58 48 C60 44 64 44 66 46" strokeWidth="1.6" />
          <path d="M8 62 C18 58 26 60 32 64 M48 30 C56 28 62 30 68 34" strokeWidth="1.4" />
        </>
      )}
      {kind === 'sparkles' && (
        <>
          <path d="M24 18 L27 28 L37 31 L27 34 L24 44 L21 34 L11 31 L21 28Z" />
          <path d="M56 40 L58 46 L64 48 L58 50 L56 56 L54 50 L48 48 L54 46Z" strokeWidth="1.6" />
          <path d="M34 58 L36 62 L40 64 L36 66 L34 70 L32 66 L28 64 L32 62Z" strokeWidth="1.4" />
        </>
      )}
      {kind === 'stars' && (
        <>
          <path d="M22 26 L26 36 L37 37 L29 44 L31 55 L22 49 L13 55 L15 44 L7 37 L18 36Z" />
          <path d="M58 18 L60 23 L65 24 L61 28 L62 33 L58 30 L54 33 L55 28 L51 24 L56 23Z" strokeWidth="1.5" />
          <path d="M56 56 C50 54 48 62 54 66 C60 70 68 64 64 58" strokeWidth="1.5" />
        </>
      )}
      {kind === 'swirls' && (
        <>
          <path d="M14 44 C22 26 44 26 44 42 C44 54 28 54 30 42" />
          <path d="M52 24 C62 20 68 30 62 38 C58 44 50 40 54 34" strokeWidth="1.5" />
          <path d="M46 62 C54 58 62 62 64 68" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

function ChapterDecor({ index }: { index: number }) {
  const set = CHAPTER_DECOR[index % CHAPTER_DECOR.length];
  const cornerClass: Record<string, string> = {
    tl: 'left-1 top-0 sm:left-3 sm:top-1',
    tr: 'right-1 top-0 sm:right-3 sm:top-1',
    bl: 'left-1 bottom-1 sm:left-3 sm:bottom-2',
    br: 'right-1 bottom-12 sm:right-3 sm:bottom-14',
  };
  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[1.9rem]" aria-hidden="true">
      <Doodle kind={set.doodle} className="absolute -right-2 top-8 h-24 w-24 rotate-6 opacity-70 sm:h-28 sm:w-28" />
      <Doodle kind={set.doodle} className="absolute -left-3 bottom-16 hidden h-24 w-24 -rotate-12 opacity-50 sm:block" />
      <div className={`absolute ${cornerClass[set.corner]} flex items-center gap-1 text-lg opacity-80 sm:text-xl`}>
        {set.items.map((item, itemIndex) => (
          <span key={itemIndex}>{item}</span>
        ))}
      </div>
      {/* washi tape accents */}
      <span className="absolute -left-4 top-10 h-5 w-16 rotate-[-24deg] bg-[#F3D9A6]/70 shadow-sm" />
      <span className="absolute -right-4 bottom-24 h-5 w-16 rotate-[28deg] bg-[#E7B6AC]/70 shadow-sm" />
      <span className="absolute right-10 top-0 h-4 w-12 rotate-[6deg] bg-[#C9D7B4]/70 shadow-sm" />
      <span className="absolute left-1/2 top-1.5 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-tangerine/40" />
    </div>
  );
}

function PhotoSpread({
  photos,
  sizes,
  area,
  gap,
  onOpen,
  disabledRotation = false,
}: {
  photos: MemoryEntry[];
  sizes: PhotoSize[];
  area: { w: number; h: number };
  gap: number;
  onOpen: (photoIndex: number) => void;
  disabledRotation?: boolean;
}) {
  const count = photos.length;

  const renderPhoto = (entry: MemoryEntry, photoIndex: number, extraClass = '') => {
    const hasPhoto = Boolean(entry.photo);
    const rotate = disabledRotation ? 0 : (photoIndex % 2 === 0 ? -0.8 : 0.8);
    const size = sizes[photoIndex] ?? { w: 1, h: 1 };
    if (!hasPhoto) {
      return (
        <figure key={entry.id} className={`flex h-full min-h-0 w-full items-center justify-center ${extraClass}`}>
          <div className="flex min-h-[12rem] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-brown/25 bg-cream/70 px-3 py-6 text-center">
            <Glyph name={isMemoryPlaceholder(entry) && entry.art === 'heart' ? 'heart' : 'memories'} className="h-16 w-16" />
            <p className="mt-2 font-hand text-xl leading-tight text-ink">{messages.memoryEmpty}</p>
          </div>
        </figure>
      );
    }
    return (
      <figure key={entry.id} className={`flex min-h-0 min-w-0 items-center justify-center ${extraClass}`}>
        <button
          type="button"
          onClick={() => onOpen(photoIndex)}
          className="polaroid group relative inline-flex min-w-0 max-w-full flex-col items-center rounded-[4px] p-1.5 pb-2.5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-offset-4 sm:p-2 sm:pb-3"
          style={{ transform: `rotate(${rotate}deg)` }}
          aria-label={`Open photo ${photoIndex + 1} of ${count} full screen`}
        >
          <span className="tape-piece pointer-events-none -top-2.5 left-1/2 z-10 -translate-x-1/2 -rotate-2 scale-75" aria-hidden="true" />
          <img
            src={entry.photo}
            alt={entry.caption || `Memory photo ${photoIndex + 1}`}
            loading="lazy"
            decoding="async"
            style={{ width: size.w, height: size.h }}
            className="relative block max-h-full max-w-full rounded-[2px] border border-brown/15 object-contain shadow-soft"
          />
          <span className="pointer-events-none absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#3b2a20]/55 text-xs text-cream opacity-80 backdrop-blur-sm transition group-hover:opacity-100" aria-hidden="true">
            ⤢
          </span>
          <figcaption
            className="pointer-events-none mt-1.5 w-full truncate text-center font-hand text-base leading-none text-ink sm:text-lg"
            style={{ maxWidth: size.w }}
          >
            {entry.caption || '🤍'}
          </figcaption>
        </button>
      </figure>
    );
  };

  if (count === 1) {
    return (
      <div className="flex items-center justify-center" style={{ width: area.w, height: area.h }}>
        {renderPhoto(photos[0], 0)}
      </div>
    );
  }

  if (count === 2) {
    return (
      <div
        className="grid grid-cols-2 grid-rows-1"
        style={{ width: area.w, height: area.h, columnGap: gap }}
      >
        {photos.map((entry, index) => renderPhoto(entry, index))}
      </div>
    );
  }

  if (count === 3) {
    return (
      <div
        className="grid grid-cols-2 grid-rows-2"
        style={{ width: area.w, height: area.h, columnGap: gap, rowGap: gap }}
      >
        {renderPhoto(photos[0], 0)}
        {renderPhoto(photos[1], 1)}
        <div className="col-span-2 flex min-h-0 items-center justify-center">{renderPhoto(photos[2], 2)}</div>
      </div>
    );
  }

  // Four photos use a balanced 2 × 2 spread.
  return (
    <div
      className="grid grid-cols-2 grid-rows-2"
      style={{ width: area.w, height: area.h, columnGap: gap, rowGap: gap }}
    >
      {photos.slice(0, 4).map((entry, index) => renderPhoto(entry, index))}
    </div>
  );
}

export default function MemoryLanePage() {
  const { playSfx } = useAudio();
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ chapter: number; photo: number } | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const lightboxTouchRef = useRef<{ x: number; y: number } | null>(null);
  const albumRef = useRef<HTMLDivElement>(null);
  const photoAreaRef = useRef<HTMLDivElement>(null);

  const total = memoryCategories.length;
  const safeIndex = total > 0 ? Math.min(categoryIndex, total - 1) : 0;
  const category = total > 0 ? memoryCategories[safeIndex] : null;
  const isMoviePage = Boolean(category && (category.id === 'movies' || /movie/i.test(category.title)));
  const isFinale = Boolean(category?.finale || category?.id === 'radha-krishna');
  const photos: MemoryEntry[] = useMemo(
    () => (category ? category.entries.filter((entry) => Boolean(entry.photo)) : []),
    [category],
  );

  const [area, setArea] = useState(() => ({
    w: Math.max(260, (typeof window !== 'undefined' ? Math.min(window.innerWidth, 1152) : 1088) - (typeof window !== 'undefined' && window.innerWidth >= 640 ? 48 : 32)),
    h: Math.max(160, (typeof window !== 'undefined' ? window.innerHeight : 800) - (typeof window !== 'undefined' && window.innerWidth >= 640 ? 76 : 68) - 190),
  }));
  const [headerHeight, setHeaderHeight] = useState(() => (typeof window !== 'undefined' && window.innerWidth >= 640 ? 76 : 68));

  const photoRatios = useMemo(() => photos.map((entry) => photoRatio(entry.photo)), [photos]);

  const gap = area.w >= 640 ? 16 : 10;
  const padX = area.w >= 640 ? 18 : 14;
  const padY = area.w >= 640 ? 46 : 40;

  const baseSpreads = useMemo(
    () => buildSpreads(photoRatios, area.w, area.h, gap, padX, padY),
    [photoRatios, area.w, area.h, gap, padX, padY],
  );
  const multiSpread = baseSpreads.length > 1;
  const photoH = multiSpread ? Math.max(80, area.h - 40) : area.h;
  const spreads = useMemo(
    () => (multiSpread ? buildSpreads(photoRatios, area.w, photoH, gap, padX, padY) : baseSpreads),
    [multiSpread, photoRatios, area.w, photoH, gap, padX, padY, baseSpreads],
  );
  const spreadCount = Math.max(1, spreads.length);
  const safeSpread = Math.min(spreadIndex, spreadCount - 1);
  const visibleIndices = spreads[safeSpread] ?? [];
  const visiblePhotos = visibleIndices.map((index) => photos[index]);
  const spreadSizes = useMemo(
    () => layoutPhotoSizes(visibleIndices.map((index) => photoRatios[index]), area.w, photoH, gap, padX, padY),
    [visibleIndices, photoRatios, area.w, photoH, gap, padX, padY],
  );

  useEffect(() => {
    const measureHeader = () => {
      const header = document.querySelector('header')?.getBoundingClientRect();
      if (header) setHeaderHeight(Math.round(header.height));
    };
    measureHeader();
    window.addEventListener('resize', measureHeader);
    const photoArea = photoAreaRef.current;
    if (!photoArea) return () => window.removeEventListener('resize', measureHeader);
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect) return;
      setArea((previous) =>
        Math.abs(previous.w - rect.width) < 0.5 && Math.abs(previous.h - rect.height) < 0.5
          ? previous
          : { w: Math.max(1, rect.width), h: Math.max(1, rect.height) },
      );
    });
    observer.observe(photoArea);
    return () => {
      window.removeEventListener('resize', measureHeader);
      observer.disconnect();
    };
  }, []);

  const goTo = useCallback(
    (nextIndex: number) => {
      if (total === 0) return;
      setCategoryIndex(((nextIndex % total) + total) % total);
      setSpreadIndex(0);
      setLightbox(null);
      playSfx('page');
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      albumRef.current?.scrollTo({ top: 0 });
    },
    [playSfx, total],
  );

  // Desktop keyboard navigation between chapters.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (lightbox) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
      if (event.key === 'ArrowLeft') goTo(safeIndex - 1);
      if (event.key === 'ArrowRight') goTo(safeIndex + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, safeIndex, lightbox]);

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

  // Lightbox: keyboard, scroll lock.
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

  const openLightbox = (chapter: number, photo: number) => {
    playSfx('page');
    setLightbox({ chapter, photo });
  };

  return (
    <div className="section-shell -mb-10 flex flex-col overflow-hidden pb-0 pt-1 sm:pt-2" style={{ height: `calc(100dvh - ${headerHeight}px)` }}>
      {/* Compact album header */}
      <div className="flex shrink-0 items-center justify-between gap-2 pb-1">
        <div className="min-w-0">
          <p className="font-hand text-lg leading-none text-burnt sm:text-2xl">A scrapbook of us</p>
          <h1 className="font-display text-xl font-extrabold leading-tight tracking-tight sm:text-3xl">Our Memory Lane</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="chip px-2.5 py-1.5 text-[11px] sm:px-3 sm:text-sm">
            <Glyph name="memories" className="h-4 w-4" /> Chapter {total > 0 ? safeIndex + 1 : 0} of {total}
          </span>
          <Link to="/village" className="btn-secondary hidden min-h-[40px] px-3 py-1.5 text-xs sm:inline-flex sm:text-sm">
            ← Village
          </Link>
        </div>
      </div>

      {!category ? (
        <div className="paper-card rounded-[1.75rem] p-8 text-center">
          <Glyph name="memories" className="mx-auto h-14 w-14" />
          <p className="mt-3 font-hand text-2xl text-ink">Our scrapbook is waiting for its first page.</p>
        </div>
      ) : (
        <>
          {/* Chapter selection */}
          <div className="no-scrollbar -mx-1 flex shrink-0 gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Scrapbook chapters">
            {memoryCategories.map((item, index) => {
              const selected = index === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-pressed={selected}
                  className={`min-h-[34px] shrink-0 rounded-full border-2 px-2.5 py-1 text-[10px] font-extrabold transition active:scale-[0.98] sm:text-xs ${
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

          {/* The album page itself: fills the viewport without scrolling */}
            <section
            className={`relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[1.6rem] border-2 shadow-card sm:rounded-[1.9rem] ${
              isFinale ? 'border-[#D9A84E]/50' : 'border-brown/15'
            }`}
            style={{
              background: isFinale
                ? 'radial-gradient(circle at 50% 0%, #FFF6DE 0%, #FCE6B8 38%, #F4CE8B 72%, #E7B464 100%)'
                : '#FFF9F0',
            }}
            aria-label={`Scrapbook chapter ${safeIndex + 1}: ${category.title}`}
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
            ref={albumRef}
          >
            {isFinale ? (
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
            ) : (
              <ChapterDecor index={safeIndex} />
            )}
            {isFinale && (
              <>
                <PeacockFeather className="pointer-events-none absolute -left-3 bottom-10 z-0 h-36 w-24 -rotate-12 opacity-35 sm:h-52 sm:w-32" />
                <PeacockFeather className="pointer-events-none absolute -right-3 top-8 z-0 h-36 w-24 rotate-[168deg] opacity-35 sm:h-52 sm:w-32" />
              </>
            )}

            {/* Chapter title / caption */}
            <div className="relative z-10 shrink-0 px-2 pt-1 text-center sm:px-6 sm:pt-2">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
                <p className={`text-[9px] font-extrabold uppercase tracking-[0.18em] ${isFinale ? 'text-[#8a5a1c]' : 'text-burnt'}`}>
                  Chapter {safeIndex + 1} of {total}
                </p>
                {category.meaning && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose/40 bg-[#FBEAE8] px-2 py-0.5 text-[10px] font-extrabold text-brown">
                    🤍 {category.meaning}
                  </span>
                )}
              </div>
              <h2 className={`font-display text-base font-extrabold leading-tight sm:text-2xl ${isFinale ? 'text-[#5a3a12]' : 'text-ink'}`}>
                {category.title}
              </h2>
              <p className={`mx-auto max-w-2xl font-hand text-[1.05rem] leading-tight sm:text-[1.3rem] ${isFinale ? 'text-[#6b4516]' : 'text-ink'}`}>
                {category.intro}
              </p>
            </div>

            {/* Photo area: fills the remaining height without scrolling */}
            <div ref={photoAreaRef} className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center px-2 py-1.5 sm:px-5 sm:py-2">
              {photos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-brown/25 bg-cream/70 px-4 py-6 text-center">
                  <p className="font-hand text-2xl text-ink">{messages.memoryEmpty}</p>
                </div>
              ) : isFinale ? (
                <PhotoSpread
                  photos={visiblePhotos}
                  sizes={spreadSizes}
                  area={{ w: area.w, h: photoH }}
                  gap={gap}
                  onOpen={(photo) => openLightbox(safeIndex, visibleIndices[photo])}
                />
              ) : (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${category.id}-${safeSpread}`}
                    initial={{ opacity: 0, x: 18 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                    className="flex min-h-0 items-center justify-center"
                  >
                    <PhotoSpread
                      photos={visiblePhotos}
                      sizes={spreadSizes}
                      area={{ w: area.w, h: photoH }}
                      gap={gap}
                      onOpen={(photo) => openLightbox(safeIndex, visibleIndices[photo])}
                    />
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Internal spread pagination for chapters with more than one spread */}
              {spreadCount > 1 && (
                <div className="relative z-20 mt-1.5 flex shrink-0 items-center gap-1.5 rounded-full border border-brown/15 bg-cream/95 px-2.5 py-1 shadow-soft">
                  <button
                    type="button"
                    onClick={() => setSpreadIndex((value) => (value - 1 + spreadCount) % spreadCount)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-brown"
                    aria-label="Previous photos in this chapter"
                  >
                    ‹
                  </button>
                  <span className="px-1 font-hand text-base leading-none text-ink">
                    {safeSpread + 1} / {spreadCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSpreadIndex((value) => (value + 1) % spreadCount)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-brown"
                    aria-label="Next photos in this chapter"
                  >
                    ›
                  </button>
                </div>
              )}
            </div>

            {/* Finale closes with its own short message on larger screens */}
            {isFinale && (
              <div className="relative z-10 hidden shrink-0 flex-col items-center px-4 pb-1 text-center md:flex">
                <p className="font-hand text-[1.4rem] leading-tight text-[#4c3110]">
                  Of all the little moments life gave me, I&apos;m glad some of them were with you. — Yen Pavii, yen Ae-sun, yen Kothamallii. 🤍
                </p>
              </div>
            )}

            {/* Movie ticket tucked into the movie chapter */}
            {isMoviePage && (
              <div className="relative z-10 flex shrink-0 items-center justify-center pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setTicketOpen(true);
                    playSfx('magic');
                  }}
                  className="scene-button-hotspot inline-flex min-h-[38px] -rotate-2 items-center gap-2 rounded-xl border border-dashed border-burnt/55 bg-[#FFF2DC] px-3 py-1.5 shadow-soft transition hover:-translate-y-0.5 active:scale-[0.98]"
                  aria-label="A little movie ticket tucked into this page. Tap it."
                >
                  <Glyph name="ticket" className="h-6 w-6 rotate-[10deg]" />
                  <span className="font-hand text-lg leading-none text-ink">Admit two · keep forever</span>
                  <span className="text-xs" aria-hidden="true">✨</span>
                </button>
                {ticketOpen && (
                  <p className="ml-2 max-w-[15rem] rounded-xl border border-tangerine/40 bg-[#FFF4E1] px-2.5 py-1 text-center font-hand text-base leading-tight text-ink" role="status">
                    {eggMessages['memory-ticket']}
                  </p>
                )}
              </div>
            )}

            {/* Album page controls: always visible */}
            <div className="relative z-10 flex shrink-0 items-center justify-between gap-2 border-t border-brown/12 bg-cream/60 py-1 pl-2 pr-28 backdrop-blur-sm sm:py-1.5 sm:pl-4 sm:pr-32">
              <button
                type="button"
                onClick={() => goTo(safeIndex - 1)}
                className="btn-secondary min-h-[36px] px-3 py-1 text-xs sm:px-4 sm:text-sm"
                aria-label="Previous chapter"
              >
                ← Previous
              </button>
              <div className="hidden items-center gap-1.5 sm:flex">
                {memoryCategories.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => goTo(index)}
                    className={`h-6 rounded-full transition-all ${index === safeIndex ? 'w-6 bg-tangerine' : 'w-2.5 bg-brown/20 hover:bg-brown/35'}`}
                    aria-label={`Go to chapter ${index + 1}: ${item.title}`}
                    aria-current={index === safeIndex ? 'true' : undefined}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => goTo(safeIndex >= total - 1 ? 0 : safeIndex + 1)}
                className="btn-primary min-h-[36px] px-3 py-1 text-xs sm:px-4 sm:text-sm"
                aria-label={safeIndex >= total - 1 ? 'Open the scrapbook again from chapter one' : 'Next chapter'}
              >
                {safeIndex >= total - 1 ? 'Start again ↺' : 'Next →'}
              </button>
            </div>
          </section>
        </>
      )}

      {/* Full-screen photo lightbox */}
      <AnimatePresence>
        {lightbox && lightboxEntry && (
          <motion.div
            key="lightbox"
            className="fixed inset-0 z-[200] flex flex-col bg-night/95 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(event) => {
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
            {/* Top bar: title + clear X */}
            <div className="safe-top relative z-20 flex shrink-0 items-center justify-between gap-3 px-3 py-2 sm:px-5">
              <div className="min-w-0 text-cream">
                <p className="truncate font-display text-base font-extrabold sm:text-lg">{activeLightboxChapter?.title}</p>
                <p className="text-[11px] font-bold text-cream/75">
                  Photo {lightbox.photo + 1} of {activeLightboxPhotos.length}
                </p>
              </div>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setLightbox(null);
                }}
                autoFocus
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-cream/50 bg-brown text-2xl font-bold leading-none text-cream shadow-lift transition hover:bg-[#8a5e42] active:scale-95"
                aria-label="Close photo"
              >
                ×
              </button>
            </div>

            {/* Tapping the dark area around the photo closes the lightbox */}
            <div
              className="relative flex min-h-0 flex-1 items-center justify-center px-3 pb-2 sm:px-20"
              onClick={(event) => {
                if (event.target === event.currentTarget) setLightbox(null);
              }}
            >
              {activeLightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    shiftLightbox(-1);
                  }}
                  className="absolute left-2 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-cream/40 bg-night/70 text-2xl text-cream transition hover:bg-night/90 active:scale-95 sm:left-5"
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
                onClick={(event) => event.stopPropagation()}
                className="relative z-10 block max-h-full max-w-full rounded-lg object-contain shadow-lift"
              />
              {activeLightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    shiftLightbox(1);
                  }}
                  className="absolute right-2 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-cream/40 bg-night/70 text-2xl text-cream transition hover:bg-night/90 active:scale-95 sm:right-5"
                  aria-label="Next photo"
                >
                  ›
                </button>
              )}
            </div>

            {activeLightboxChapter && (
              <p className="safe-bottom relative z-20 shrink-0 px-5 pb-3 text-center font-hand text-lg leading-snug text-cream/95 sm:text-2xl">
                {lightboxEntry.caption || activeLightboxChapter.intro}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import type { Season } from '../../types';

/* Original illustrated village map, drawn in a 900 × 1125 viewBox.
   The pins in Village.tsx use the same coordinate space, so they always line up. */

interface MapPalette {
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  hillFar: string;
  hillMid: string;
  hillNear: string;
  meadow: string;
  patch: string;
  patchAlt: string;
  path: string;
  pathEdge: string;
  foliage: [string, string, string, string];
  trunk: string;
  sun: string;
  roof: string;
  roofAlt: string;
  wall: string;
  window: string;
  snowCap: string | null;
}

const PALETTES: Record<Season, MapPalette> = {
  spring: {
    skyTop: '#F2D6D0',
    skyMid: '#FAE7CD',
    skyBottom: '#FCF3E1',
    hillFar: '#BACBA6',
    hillMid: '#9FB78E',
    hillNear: '#B5C995',
    meadow: '#DBE0B3',
    patch: '#CED8A2',
    patchAlt: '#E7D9B4',
    path: '#FAE9C9',
    pathEdge: '#D8BA8E',
    foliage: ['#8AA173', '#799263', '#9BB184', '#6D875D'],
    trunk: '#7A5039',
    sun: '#F8CE84',
    roof: '#C97835',
    roofAlt: '#D6A19A',
    wall: '#FBF0DD',
    window: '#F8CE84',
    snowCap: null,
  },
  summer: {
    skyTop: '#F7D59A',
    skyMid: '#FBE3B1',
    skyBottom: '#FDF2D5',
    hillFar: '#ACC18F',
    hillMid: '#91AA7A',
    hillNear: '#B1C68B',
    meadow: '#D5DA9B',
    patch: '#C5CE8C',
    patchAlt: '#E8D7A9',
    path: '#F9E6C1',
    pathEdge: '#D6B382',
    foliage: ['#668659', '#7C9765', '#8FA779', '#587A4F'],
    trunk: '#784D35',
    sun: '#F6BC56',
    roof: '#C66B37',
    roofAlt: '#E39A46',
    wall: '#FFF4E1',
    window: '#F9D27B',
    snowCap: null,
  },
  autumn: {
    skyTop: '#F2CC98',
    skyMid: '#F6D8A6',
    skyBottom: '#FAE8C5',
    hillFar: '#D3B17C',
    hillMid: '#BD965F',
    hillNear: '#C9A76D',
    meadow: '#E5CB93',
    patch: '#DABA7E',
    patchAlt: '#EDD6A4',
    path: '#FBEAC9',
    pathEdge: '#CDA66F',
    foliage: ['#C9823E', '#D99A4D', '#B76A34', '#E0AA5F'],
    trunk: '#6E4530',
    sun: '#F2B15A',
    roof: '#B86434',
    roofAlt: '#D08A45',
    wall: '#FBEDD7',
    window: '#F8C66E',
    snowCap: null,
  },
  winter: {
    skyTop: '#C9D8DE',
    skyMid: '#E2E7E1',
    skyBottom: '#F5F0E7',
    hillFar: '#C4D0CD',
    hillMid: '#AEC0BC',
    hillNear: '#D6DFD5',
    meadow: '#EEF0E8',
    patch: '#E2E7DE',
    patchAlt: '#F7F2E9',
    path: '#FBF5EA',
    pathEdge: '#C8C3B6',
    foliage: ['#7C9586', '#6A8577', '#8FA79A', '#5F7B6E'],
    trunk: '#644533',
    sun: '#F6E2B5',
    roof: '#9B6A55',
    roofAlt: '#B78A70',
    wall: '#FBF4E9',
    window: '#F7CE83',
    snowCap: '#FFFDF8',
  },
};

function Cloud({ x, y, scale = 1, opacity = 0.85, duration = '30s', delay = '0s' }: { x: number; y: number; scale?: number; opacity?: number; duration?: string; delay?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <g className="animate-drift" style={{ animationDuration: duration, animationDelay: delay }}>
        <ellipse cx="0" cy="18" rx="62" ry="18" fill="#FFF9EE" />
        <ellipse cx="-28" cy="8" rx="32" ry="20" fill="#FFF9EE" />
        <ellipse cx="16" cy="2" rx="40" ry="24" fill="#FFF9EE" />
        <ellipse cx="52" cy="15" rx="28" ry="14" fill="#FFF9EE" />
      </g>
    </g>
  );
}

function SmallTree({
  x,
  y,
  scale = 1,
  palette,
  fruit = false,
  blossom = false,
  snow = false,
}: {
  x: number;
  y: number;
  scale?: number;
  palette: MapPalette;
  fruit?: boolean;
  blossom?: boolean;
  snow?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="4" rx="26" ry="7" fill="#5C6B4D" opacity="0.25" />
      <path d="M-5 4 C-4 -12 -5 -22 -6 -32 H6 C5 -22 4 -12 5 4Z" fill={palette.trunk} />
      <circle cx="-17" cy="-38" r="20" fill={palette.foliage[0]} />
      <circle cx="17" cy="-38" r="20" fill={palette.foliage[1]} />
      <circle cx="0" cy="-49" r="23" fill={palette.foliage[2]} />
      <circle cx="0" cy="-34" r="21" fill={palette.foliage[3]} />
      {snow && (
        <>
          <path d="M-24 -48 C-20 -62 -8 -68 0 -70 C8 -68 20 -62 24 -48 C12 -54 -12 -54 -24 -48Z" fill={palette.snowCap ?? '#FFFFFF'} />
          <ellipse cx="-26" cy="-42" rx="9" ry="5" fill={palette.snowCap ?? '#FFFFFF'} opacity="0.95" />
          <ellipse cx="26" cy="-42" rx="9" ry="5" fill={palette.snowCap ?? '#FFFFFF'} opacity="0.95" />
        </>
      )}
      {fruit && (
        <g fill="#E99A40" stroke="#B9622D" strokeWidth="1.2">
          <circle cx="-16" cy="-35" r="5.5" />
          <circle cx="14" cy="-48" r="5" />
          <circle cx="17" cy="-28" r="5.5" />
          <circle cx="-4" cy="-25" r="4.8" />
        </g>
      )}
      {blossom && (
        <g fill="#F6D9D2">
          <circle cx="-19" cy="-48" r="4" />
          <circle cx="6" cy="-58" r="4.5" />
          <circle cx="22" cy="-30" r="4" />
          <circle cx="-8" cy="-28" r="3.6" />
          <circle cx="12" cy="-40" r="3.4" />
        </g>
      )}
    </g>
  );
}

function MusicNote({ x, y, color = '#795139', scale = 1, delay = '0s', duration = '5s' }: { x: number; y: number; color?: string; scale?: number; delay?: string; duration?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="animate-floaty" style={{ animationDelay: delay, animationDuration: duration }}>
        <ellipse cx="0" cy="14" rx="7" ry="5.4" fill={color} transform="rotate(-18 0 14)" />
        <path d="M6 12 V-16 C12 -14 16 -9 15 -3" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </g>
    </g>
  );
}

function FlowerDot({ x, y, color, center = '#F5D38D', scale = 1 }: { x: number; y: number; color: string; center?: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M0 0 V14" stroke="#6F895E" strokeWidth="2.4" strokeLinecap="round" />
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cx="0" cy="-8" rx="4.2" ry="6.4" fill={color} transform={`rotate(${angle} 0 0)`} />
      ))}
      <circle cx="0" cy="0" r="3.4" fill={center} />
    </g>
  );
}

export function VillageMapScene({ season }: { season: Season }) {
  const p = PALETTES[season];
  const snowy = Boolean(p.snowCap);
  const blossom = season === 'spring';

  return (
    <svg
      viewBox="0 0 900 1125"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      role="img"
      aria-label="An illustrated countryside village with an orchard, a food cart, a café, quiet steps, a music corner, a flower nook, a letter cottage, a memory scrapbook and a four-season tree, all joined by a winding path."
    >
      <defs>
        <linearGradient id="vmap-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.skyTop} />
          <stop offset="55%" stopColor={p.skyMid} />
          <stop offset="100%" stopColor={p.skyBottom} />
        </linearGradient>
        <linearGradient id="vmap-meadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.meadow} />
          <stop offset="100%" stopColor={p.hillNear} />
        </linearGradient>
        <linearGradient id="vmap-path" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={p.path} />
          <stop offset="100%" stopColor={p.path} />
        </linearGradient>
        <radialGradient id="vmap-sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.sun} stopOpacity="0.7" />
          <stop offset="100%" stopColor={p.sun} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect width="900" height="1125" fill="url(#vmap-sky)" />

      {/* Sun and its warm glow */}
      <circle cx="94" cy="88" r="104" fill="url(#vmap-sun-glow)" />
      <circle cx="94" cy="88" r="38" fill={p.sun} />
      <circle cx="94" cy="88" r="29" fill="#FBE2AA" opacity="0.75" />

      {/* Sleepy crescent moon */}
      <g transform="translate(842 58)">
        <path d="M10 -21 C-4 -18 -13 -6 -10 7 C-8 17 1 23 11 22 C3 18 -1 10 0 2 C1 -7 5 -15 10 -21Z" fill="#F3D48B" stroke="#D6B36A" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="-16" cy="-14" r="2" fill="#F8E6B8" />
        <circle cx="-22" cy="4" r="1.5" fill="#F8E6B8" />
        <circle cx="18" cy="-6" r="1.8" fill="#F8E6B8" />
      </g>

      {/* Clouds */}
      <Cloud x={286} y={96} scale={1.05} duration="32s" />
      <Cloud x={596} y={70} scale={0.82} opacity={0.72} duration="40s" delay="-10s" />
      <Cloud x={716} y={176} scale={0.68} opacity={0.6} duration="36s" delay="-18s" />
      <Cloud x={108} y={212} scale={0.6} opacity={0.55} duration="44s" delay="-6s" />

      {/* Birds */}
      <g fill="none" stroke="#5E6D60" strokeWidth="2.6" strokeLinecap="round" opacity="0.65">
        <path d="M338 196 Q346 188 354 196 Q362 188 370 196" />
        <path d="M384 220 Q390 214 396 220 Q402 214 408 220" />
        <path d="M520 160 Q527 153 534 160 Q541 153 548 160" />
      </g>

      {/* Far hills */}
      <path d="M0 372 C110 316 208 328 310 360 C414 300 524 314 636 354 C740 304 830 316 900 344 V520 H0Z" fill={p.hillFar} />
      <path d="M0 424 C128 374 232 392 348 426 C464 368 584 384 704 420 C790 386 856 394 900 412 V560 H0Z" fill={p.hillMid} />
      <path d="M0 478 C150 432 288 446 432 482 C584 428 734 448 900 470 V640 H0Z" fill={p.hillNear} opacity="0.9" />

      {/* Tiny distant village on the far hill */}
      <g transform="translate(486 352)" opacity="0.85">
        <rect x="0" y="26" width="36" height="24" rx="2" fill={p.wall} />
        <path d="M-5 28 L18 10 L41 28Z" fill={p.roof} />
        <rect x="48" y="34" width="28" height="18" rx="2" fill={p.wall} />
        <path d="M44 36 L62 22 L80 36Z" fill={p.roofAlt} />
        <circle cx="92" cy="22" r="12" fill={p.foliage[2]} />
        <rect x="90" y="30" width="4" height="22" fill={p.trunk} />
      </g>

      {/* Meadow ground */}
      <path d="M0 512 C180 482 342 512 500 524 C652 536 792 494 900 506 V1125 H0Z" fill="url(#vmap-meadow)" />

      {/* Patchwork fields */}
      <g opacity="0.72">
        <path d="M0 610 C112 568 232 580 330 612 C286 674 200 722 84 738 C38 700 12 654 0 610Z" fill={p.patch} />
        <path d="M0 812 C112 788 228 804 300 842 C250 894 140 930 0 922Z" fill={p.patchAlt} />
        <path d="M520 614 C640 574 772 574 900 602 V726 C762 700 636 700 544 668Z" fill={p.patch} />
        <path d="M566 886 C670 844 792 854 900 890 V1004 C782 978 664 972 592 950Z" fill={p.patchAlt} />
        <path d="M260 908 C332 876 430 904 488 946 C428 1006 322 1022 238 986Z" fill={p.patch} />
        {/* Furrow lines */}
        <g fill="none" stroke={p.pathEdge} strokeWidth="2" strokeLinecap="round" opacity="0.55">
          <path d="M28 646 C116 606 218 612 296 634" />
          <path d="M46 680 C120 646 190 642 258 654" />
          <path d="M568 638 C670 604 786 606 874 622" />
          <path d="M604 662 C692 638 782 640 850 650" />
          <path d="M600 916 C686 886 782 890 872 912" />
          <path d="M608 936 C686 912 766 914 848 932" />
        </g>
      </g>

      {/* Big winding path connecting all nine places */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M168 178 C280 88 512 76 652 154 C764 208 842 296 778 386 C726 454 620 430 574 520 C528 604 390 444 252 472 C154 492 72 618 154 716 C218 796 320 756 410 764 C516 772 604 694 696 752 C812 810 644 946 462 986 C396 1026 384 1092 408 1125"
          stroke={p.pathEdge}
          strokeWidth="52"
          opacity="0.55"
        />
        <path
          d="M168 178 C280 88 512 76 652 154 C764 208 842 296 778 386 C726 454 620 430 574 520 C528 604 390 444 252 472 C154 492 72 618 154 716 C218 796 320 756 410 764 C516 772 604 694 696 752 C812 810 644 946 462 986 C396 1026 384 1092 408 1125"
          stroke="url(#vmap-path)"
          strokeWidth="42"
        />
        <path
          d="M168 178 C280 88 512 76 652 154 C764 208 842 296 778 386 C726 454 620 430 574 520 C528 604 390 444 252 472 C154 492 72 618 154 716 C218 796 320 756 410 764 C516 772 604 694 696 752 C812 810 644 946 462 986 C396 1026 384 1092 408 1125"
          stroke="#B98543"
          strokeWidth="3.2"
          strokeDasharray="2 20"
          opacity="0.55"
        />
      </g>

      {/* Orchard trees near Gwan-sik's garden */}
      <SmallTree x={72} y={262} scale={1.02} palette={p} fruit blossom={blossom} snow={snowy} />
      <SmallTree x={254} y={246} scale={1.12} palette={p} fruit blossom={blossom} snow={snowy} />
      <SmallTree x={66} y={342} scale={0.82} palette={p} fruit blossom={blossom} snow={snowy} />
      <SmallTree x={318} y={300} scale={0.72} palette={p} blossom={blossom} snow={snowy} />
      <g className="animate-sway" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animationDuration: '6s' }}>
        <SmallTree x={30} y={112} scale={0.66} palette={p} fruit={false} blossom={blossom} snow={snowy} />
      </g>

      {/* Rare glowing tangerine hidden among the orchard leaves (Easter egg button sits above it) */}
      <g transform="translate(253 214)">
        <circle cx="0" cy="0" r="19" fill="#FFE08E" opacity="0.45" className="animate-pulse" />
        <g className="animate-floaty" style={{ animationDuration: '3.6s' }}>
          <circle cx="0" cy="0" r="12" fill="#F6B24F" stroke="#FFF1C7" strokeWidth="2.2" />
          <ellipse cx="-3.5" cy="-4" rx="3.6" ry="2.2" fill="#FFE5AC" transform="rotate(-28 -3.5 -4)" />
          <path d="M3 -12 C5 -17 10 -18 13 -15 C10 -12 7 -11 3 -12Z" fill="#5F7C52" />
          <path d="M12 -18 L14 -14 L18 -12 L14 -10 L12 -6 L10 -10 L6 -12 L10 -14Z" fill="#FFF2C9" />
        </g>
      </g>

      {/* Food cart near Pavii's Foodie Adventure */}
      <g transform="translate(772 132)">
        <ellipse cx="0" cy="62" rx="58" ry="9" fill="#5C6B4D" opacity="0.25" />
        <rect x="-46" y="6" width="92" height="44" rx="7" fill={p.wall} stroke="#7A5039" strokeWidth="2.4" />
        <path d="M-54 6 L-42 -18 H42 L54 6Z" fill={p.roof} stroke="#7A5039" strokeWidth="2.2" />
        <path d="M-36 -18 L-28 6 M-18 -18 L-12 6 M2 -18 L0 6 M22 -18 L14 6 M40 -18 L28 6" stroke="#FFF3DF" strokeWidth="5" opacity="0.85" />
        <rect x="-28" y="16" width="34" height="22" rx="4" fill="#F6D7A8" stroke="#7A5039" strokeWidth="1.8" />
        <circle cx="26" cy="30" r="13" fill="#5E4332" stroke="#3E2C25" strokeWidth="4" />
        <circle cx="26" cy="30" r="4" fill="#D6A16A" />
        <circle cx="-8" cy="25" r="7" fill="#E99A40" />
        <circle cx="2" cy="24" r="6" fill="#E58F39" />
        <path d="M-14 28 C-8 33 12 33 16 27" fill="none" stroke="#87A06F" strokeWidth="3" strokeLinecap="round" />
        <path d="M-60 58 H60" stroke="#7A5039" strokeWidth="4" strokeLinecap="round" />
        <g className="animate-steam" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d="M-14 0 C-18 -8 -8 -12 -12 -20" fill="none" stroke="#FFF9EE" strokeWidth="3.2" strokeLinecap="round" opacity="0.9" />
        </g>
        <g className="animate-steam" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%', animationDelay: '1.1s' }}>
          <path d="M2 -2 C-2 -10 8 -13 4 -21" fill="none" stroke="#FFF9EE" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </g>
      </g>
      <MusicNote x={700} y={224} color="#C97835" scale={0.72} delay="0.4s" />

      {/* Soundtrack corner: little kiosk with a spinning record and floating notes */}
      <g transform="translate(250 494)">
        <ellipse cx="0" cy="48" rx="62" ry="10" fill="#5C6B4D" opacity="0.25" />
        <path d="M-42 46 V4 C-42 -20 42 -20 42 4 V46Z" fill={p.wall} stroke="#7A5039" strokeWidth="2.4" />
        <path d="M-52 8 C-36 -24 36 -24 52 8 C34 -2 -34 -2 -52 8Z" fill={p.roofAlt} stroke="#7A5039" strokeWidth="2.2" />
        <circle cx="0" cy="20" r="22" fill="#2A3A4C" stroke="#1D2A38" strokeWidth="2" />
        <circle cx="0" cy="20" r="14" fill="none" stroke="#465C70" strokeWidth="1.4" />
        <circle cx="0" cy="20" r="7" fill="#E99A40" />
        <circle cx="0" cy="20" r="2" fill="#FFF5E4" />
        <path d="M24 10 V28 M24 10 C29 10 32 12 32 17" fill="none" stroke="#E99A40" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="21" cy="28" r="3" fill="#E99A40" />
        <path d="M-26 42 C-14 38 14 38 26 42" fill="none" stroke="#D6A19A" strokeWidth="3.4" strokeLinecap="round" />
      </g>
      <MusicNote x={188} y={440} color="#45634A" scale={0.9} delay="0.1s" duration="5.4s" />
      <MusicNote x={318} y={438} color="#C97835" scale={0.8} delay="1.4s" duration="6s" />
      <MusicNote x={306} y={536} color="#D6A19A" scale={0.64} delay="2.2s" duration="5s" />

      {/* Royal Café building */}
      <g transform="translate(802 532)">
        <ellipse cx="0" cy="72" rx="82" ry="12" fill="#5C6B4D" opacity="0.3" />
        {/* chimney */}
        <rect x="38" y="-100" width="20" height="42" rx="3" fill="#9B6248" stroke="#6E4536" strokeWidth="2" />
        {snowy && <path d="M35 -100 H61 V-92 H35Z" fill={p.snowCap ?? '#fff'} />}
        <g className="animate-steam" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
          <path d="M48 -106 C42 -118 56 -122 50 -136" fill="none" stroke="#FFF8EA" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        </g>
        {/* body */}
        <rect x="-68" y="-66" width="136" height="130" rx="8" fill={p.wall} stroke="#7A5039" strokeWidth="2.8" />
        {/* roof */}
        <path d="M-86 -62 L-56 -104 H56 L86 -62Z" fill={p.roof} stroke="#7A5039" strokeWidth="2.8" strokeLinejoin="round" />
        {snowy && <path d="M-86 -62 L-56 -104 H56 L86 -62 C50 -72 -50 -72 -86 -62Z" fill={p.snowCap ?? '#fff'} />}
        {/* sign */}
        <rect x="-42" y="-54" width="84" height="26" rx="13" fill="#FFF3DF" stroke="#7A5039" strokeWidth="2" />
        <text x="0" y="-36" textAnchor="middle" fontFamily="Playfair Display, Georgia, serif" fontWeight="800" fontSize="14" fill="#795139">
          Royal Café
        </text>
        {/* awning */}
        <path d="M-76 -24 H76 L64 -4 H-64Z" fill="#D6A19A" stroke="#7A5039" strokeWidth="2" />
        <path d="M-52 -24 L-46 -4 M-26 -24 L-22 -4 M0 -24 V-4 M26 -24 L22 -4 M52 -24 L46 -4" stroke="#FFF3DF" strokeWidth="6" opacity="0.8" />
        {/* windows */}
        <rect x="-52" y="6" width="32" height="34" rx="4" fill={p.window} stroke="#7A5039" strokeWidth="2.4" />
        <rect x="20" y="6" width="32" height="34" rx="4" fill={p.window} stroke="#7A5039" strokeWidth="2.4" />
        <path d="M-36 6 V40 M-52 23 H-20 M36 6 V40 M20 23 H52" stroke="#7A5039" strokeWidth="1.8" />
        {/* door */}
        <rect x="-14" y="6" width="28" height="58" rx="5" fill="#8D5B3F" stroke="#6E4536" strokeWidth="2.4" />
        <circle cx="8" cy="37" r="2.4" fill="#F6D28A" />
        <rect x="-11" y="10" width="22" height="18" rx="3" fill={p.window} opacity="0.8" />
        {/* flower box */}
        <rect x="-58" y="41" width="42" height="9" rx="3" fill="#9B6B4A" />
        <circle cx="-50" cy="39" r="4.5" fill="#E99A40" />
        <circle cx="-38" cy="38" r="5" fill="#F6D9D2" />
        <circle cx="-26" cy="39" r="4.5" fill="#D6A19A" />
        {/* steps */}
        <path d="M-24 64 H24 L32 74 H-32Z" fill="#D9BE95" stroke="#7A5039" strokeWidth="2" />
      </g>

      {/* Those Little Steps: a small college arch and staircase */}
      <g transform="translate(572 552)">
        <ellipse cx="0" cy="88" rx="86" ry="12" fill="#5C6B4D" opacity="0.25" />
        <rect x="-58" y="-26" width="116" height="74" rx="6" fill={p.wall} stroke="#7A5039" strokeWidth="2.6" />
        <path d="M-72 -24 L0 -64 L72 -24Z" fill={p.roofAlt} stroke="#7A5039" strokeWidth="2.6" strokeLinejoin="round" />
        {snowy && <path d="M-72 -24 L0 -64 L72 -24 C42 -34 -42 -34 -72 -24Z" fill={p.snowCap ?? '#fff'} />}
        <circle cx="0" cy="-8" r="15" fill="#FFF3DF" stroke="#7A5039" strokeWidth="2.2" />
        <path d="M0 -18 V-6 L8 -2" fill="none" stroke="#795139" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="-48" y="12" width="16" height="22" rx="3" fill={p.window} stroke="#7A5039" strokeWidth="1.8" />
        <rect x="32" y="12" width="16" height="22" rx="3" fill={p.window} stroke="#7A5039" strokeWidth="1.8" />
        <rect x="-13" y="8" width="26" height="40" rx="3" fill="#8D5B3F" stroke="#6E4536" strokeWidth="2" />
        {/* staircase */}
        <g fill="#E4CBA3" stroke="#7A5039" strokeWidth="2">
          <rect x="-58" y="48" width="116" height="12" rx="2" />
          <rect x="-66" y="60" width="132" height="12" rx="2" />
          <rect x="-74" y="72" width="148" height="13" rx="2" />
        </g>
        <path d="M-68 48 V24 M-68 28 C-48 26 -44 36 -44 48 M68 48 V24 M68 28 C48 26 44 36 44 48" fill="none" stroke="#7A5039" strokeWidth="2.6" strokeLinecap="round" />
        <SmallTree x={-100} y={72} scale={0.58} palette={p} blossom={blossom} snow={snowy} />
        <SmallTree x={98} y={66} scale={0.62} palette={p} blossom={blossom} snow={snowy} />
      </g>

      {/* Kothamalli's flower nook */}
      <g transform="translate(150 742)">
        <ellipse cx="0" cy="36" rx="84" ry="20" fill={p.foliage[2]} opacity="0.35" />
        <path d="M-72 32 C-58 -6 -18 -18 0 -18 C20 -18 58 -4 72 32 C44 48 -42 48 -72 32Z" fill={p.foliage[1]} opacity="0.85" />
        <g>
          <FlowerDot x={-54} y={2} color="#F6E3CA" center="#E99A40" scale={1.1} />
          <FlowerDot x={-32} y={18} color="#D6A19A" center="#F7D78F" scale={0.9} />
          <FlowerDot x={-8} y={6} color="#FFF3DF" center="#C97835" scale={1.05} />
          <FlowerDot x={20} y={16} color="#E99A40" center="#FFF3DF" scale={0.92} />
          <FlowerDot x={44} y={0} color="#F3C9C0" center="#F5D38D" scale={1.08} />
          <FlowerDot x={62} y={18} color="#F6E3CA" center="#E99A40" scale={0.82} />
          <FlowerDot x={-66} y={22} color="#F4C9BF" center="#FFF3DF" scale={0.78} />
          <FlowerDot x={6} y={28} color="#FFF3DF" center="#E99A40" scale={0.72} />
        </g>
        <g fill="none" stroke={p.foliage[3]} strokeWidth="3" strokeLinecap="round">
          <path d="M-46 36 C-48 22 -42 12 -36 4 M46 36 C50 22 46 12 40 2 M0 38 C2 26 -2 16 -6 8" />
        </g>
      </g>

      {/* Letters cottage */}
      <g transform="translate(410 844)">
        <ellipse cx="0" cy="50" rx="76" ry="11" fill="#5C6B4D" opacity="0.28" />
        <rect x="28" y="-84" width="18" height="38" rx="3" fill="#9B6248" stroke="#6E4536" strokeWidth="2" />
        {snowy && <path d="M25 -84 H49 V-76 H25Z" fill={p.snowCap ?? '#fff'} />}
        <path d="M37 -92 C31 -103 43 -107 39 -117" fill="none" stroke="#FFF8EA" strokeWidth="4" strokeLinecap="round" opacity="0.8" className="animate-steam" style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }} />
        <rect x="-56" y="-50" width="112" height="96" rx="8" fill={p.wall} stroke="#7A5039" strokeWidth="2.6" />
        <path d="M-72 -48 L0 -92 L72 -48Z" fill={p.roof} stroke="#7A5039" strokeWidth="2.6" strokeLinejoin="round" />
        {snowy && <path d="M-72 -48 L0 -92 L72 -48 C40 -58 -40 -58 -72 -48Z" fill={p.snowCap ?? '#fff'} />}
        <rect x="-13" y="-10" width="26" height="56" rx="4" fill="#8D5B3F" stroke="#6E4536" strokeWidth="2" />
        <circle cx="7" cy="20" r="2.2" fill="#F6D28A" />
        <rect x="-45" y="-18" width="24" height="24" rx="3" fill={p.window} stroke="#7A5039" strokeWidth="2" />
        <rect x="21" y="-18" width="24" height="24" rx="3" fill={p.window} stroke="#7A5039" strokeWidth="2" />
        <path d="M-33 -18 V6 M-45 -6 H-21 M33 -18 V6 M21 -6 H45" stroke="#7A5039" strokeWidth="1.6" />
        {/* envelope mailbox */}
        <g transform="translate(66 18)">
          <rect x="-3" y="-6" width="6" height="36" fill="#7A5039" />
          <rect x="-17" y="-26" width="34" height="24" rx="4" fill="#FFF3DF" stroke="#7A5039" strokeWidth="2" />
          <path d="M-17 -25 L0 -12 L17 -25" fill="none" stroke="#C97835" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="0" cy="-15" r="3.4" fill="#D6A19A" />
        </g>
        <SmallTree x={-84} y={40} scale={0.64} palette={p} fruit blossom={blossom} snow={snowy} />
      </g>

      {/* Memory Lane: polaroids and a little camera on a picnic cloth */}
      <g transform="translate(700 840)">
        <ellipse cx="0" cy="36" rx="76" ry="18" fill={p.foliage[2]} opacity="0.35" />
        <path d="M-64 26 C-42 8 40 8 66 24 C48 48 -44 50 -64 26Z" fill={p.roofAlt} opacity="0.75" />
        {/* polaroid one */}
        <g transform="translate(-28 2) rotate(-7)">
          <rect x="-25" y="-34" width="50" height="60" rx="3" fill="#FFFCF6" stroke="#7A5039" strokeWidth="1.8" />
          <rect x="-20" y="-29" width="40" height="34" rx="2" fill={p.hillFar} />
          <circle cx="9" cy="-20" r="5" fill={p.sun} />
          <path d="M-20 -2 C-10 -10 -2 -6 5 -12 C12 -17 17 -10 20 -15 V5 H-20Z" fill={p.foliage[1]} />
          <path d="M-14 16 H8" stroke="#B79A7A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="-10" y="-39" width="20" height="8" rx="1.5" fill="#E9C786" opacity="0.9" />
        </g>
        {/* polaroid two */}
        <g transform="translate(28 10) rotate(6)">
          <rect x="-24" y="-32" width="48" height="58" rx="3" fill="#FFFCF6" stroke="#7A5039" strokeWidth="1.8" />
          <rect x="-19" y="-27" width="38" height="32" rx="2" fill="#E6C7B6" />
          <circle cx="0" cy="-8" r="9" fill="#D97F72" />
          <path d="M-3 -4 C-7 -7 -8 -10 -6 -12 C-4 -14 -1 -13 0 -10 C1 -13 4 -14 6 -12 C8 -10 7 -7 3 -4Z" fill="#FFF3DF" transform="translate(0 -2)" />
          <path d="M-12 16 H10" stroke="#B79A7A" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="-8" y="-37" width="18" height="8" rx="1.5" fill="#E9C786" opacity="0.9" />
        </g>
        {/* camera */}
        <g transform="translate(2 34)">
          <rect x="-20" y="-13" width="40" height="27" rx="6" fill="#3E4C5A" stroke="#25323D" strokeWidth="2" />
          <circle cx="0" cy="0" r="10" fill="#7C9189" stroke="#FFF3DF" strokeWidth="2.4" />
          <circle cx="0" cy="0" r="4.2" fill="#25323D" />
          <rect x="-15" y="-18" width="12" height="6" rx="2" fill="#E99A40" />
          <circle cx="14" cy="-8" r="2" fill="#F6D28A" />
        </g>
      </g>
      <MusicNote x={640} y={796} color="#D6A19A" scale={0.58} delay="0.6s" />

      {/* Four Seasons tree */}
      <g transform="translate(462 1050)">
        <ellipse cx="0" cy="46" rx="96" ry="15" fill="#5C6B4D" opacity="0.3" />
        <path d="M-12 46 C-10 14 -12 -12 -16 -42 H16 C12 -12 10 14 12 46Z" fill={p.trunk} />
        <path d="M-22 -14 C-42 -26 -54 -36 -64 -52 M22 -18 C42 -28 52 -40 62 -56" fill="none" stroke={p.trunk} strokeWidth="9" strokeLinecap="round" />
        {/* Four seasonal canopy lobes */}
        <circle cx="-34" cy="-62" r="34" fill="#E8B7B0" />
        <circle cx="34" cy="-62" r="34" fill={p.foliage[1]} />
        <circle cx="-34" cy="-10" r="26" fill="#D99A4D" />
        <circle cx="34" cy="-10" r="26" fill="#B9CED1" />
        <circle cx="0" cy="-58" r="36" fill={p.foliage[2]} />
        <circle cx="0" cy="-20" r="27" fill={p.foliage[3]} opacity="0.55" />
        {/* Spring blossom dots */}
        <g fill="#FFF3DF">
          <circle cx="-44" cy="-76" r="5" />
          <circle cx="-24" cy="-84" r="4.4" />
          <circle cx="-50" cy="-52" r="4" />
          <circle cx="-18" cy="-52" r="3.8" />
        </g>
        {/* Summer tangerines */}
        <g fill="#E99A40" stroke="#B9622D" strokeWidth="1.2">
          <circle cx="24" cy="-76" r="5.4" />
          <circle cx="46" cy="-56" r="5" />
          <circle cx="18" cy="-50" r="4.6" />
        </g>
        {/* Autumn leaves */}
        <g fill="#C97835">
          <ellipse cx="-44" cy="-18" rx="5" ry="3" transform="rotate(-30 -44 -18)" />
          <ellipse cx="-28" cy="-4" rx="5" ry="3" transform="rotate(24 -28 -4)" />
          <ellipse cx="-50" cy="-4" rx="4" ry="2.6" transform="rotate(12 -50 -4)" />
        </g>
        {/* Winter snow */}
        <g fill="#FFFFFF">
          <circle cx="24" cy="-8" r="5" />
          <circle cx="44" cy="-16" r="4.4" />
          <circle cx="36" cy="2" r="4" />
          <path d="M14 -36 C24 -50 44 -50 54 -36 C42 -42 26 -42 14 -36Z" />
        </g>
        {/* Little bench */}
        <g transform="translate(66 18)">
          <rect x="-24" y="-6" width="48" height="7" rx="3" fill="#9B6B4A" />
          <rect x="-24" y="-16" width="48" height="5" rx="2.5" fill="#B17D58" />
          <path d="M-19 1 V14 M19 1 V14" stroke="#7A5039" strokeWidth="3.4" strokeLinecap="round" />
        </g>
      </g>

      {/* Scattered bushes, rocks and tiny flowers */}
      <g>
        <ellipse cx="366" cy="676" rx="34" ry="14" fill={p.foliage[2]} opacity="0.8" />
        <ellipse cx="388" cy="670" rx="24" ry="12" fill={p.foliage[1]} opacity="0.86" />
        <ellipse cx="640" cy="676" rx="30" ry="12" fill={p.foliage[2]} opacity="0.8" />
        <ellipse cx="626" cy="670" rx="22" ry="11" fill={p.foliage[3]} opacity="0.8" />
        <ellipse cx="58" cy="598" rx="28" ry="12" fill={p.foliage[2]} opacity="0.8" />
        <ellipse cx="840" cy="758" rx="34" ry="14" fill={p.foliage[1]} opacity="0.75" />
        <ellipse cx="848" cy="690" rx="22" ry="10" fill={p.foliage[2]} opacity="0.75" />
        <ellipse cx="300" cy="1020" rx="30" ry="12" fill={p.foliage[2]} opacity="0.7" />
        <ellipse cx="678" cy="1028" rx="34" ry="13" fill={p.foliage[1]} opacity="0.65" />
      </g>
      <g>
        <FlowerDot x={866} y={690} color="#F6E3CA" center="#E99A40" scale={0.8} />
        <FlowerDot x={884} y={676} color="#D6A19A" center="#FFF3DF" scale={0.65} />
        <FlowerDot x={334} y={1038} color="#F6E3CA" center="#E99A40" scale={0.8} />
        <FlowerDot x={720} y={1048} color="#E99A40" center="#FFF3DF" scale={0.78} />
        <FlowerDot x={742} y={1060} color="#D6A19A" center="#F5D38D" scale={0.62} />
        <FlowerDot x={230} y={1070} color="#F6D9D2" center="#E99A40" scale={0.7} />
        <FlowerDot x={120} y={884} color="#F6E3CA" center="#C97835" scale={0.8} />
        <FlowerDot x={92} y={902} color="#E99A40" center="#FFF3DF" scale={0.62} />
      </g>

      {/* Snowy season: a few warm sparkles and frosty patches */}
      {snowy && (
        <g fill="#FFFFFF" opacity="0.8">
          <circle cx="180" cy="218" r="3" />
          <circle cx="212" cy="294" r="2.2" />
          <circle cx="704" cy="318" r="2.8" />
          <circle cx="808" cy="672" r="2.4" />
          <circle cx="346" cy="782" r="2.6" />
          <circle cx="640" cy="700" r="2" />
          <circle cx="100" cy="1010" r="2.6" />
          <circle cx="800" cy="980" r="2.2" />
        </g>
      )}
    </svg>
  );
}

import { useState } from 'react';
import type { Season } from '../types';
import { personalConfig } from '../config/personal';
import { eggMessages } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

const SEASON_ORDER: Season[] = ['spring', 'summer', 'autumn', 'winter'];

const SEASON_META: Record<Season, { emoji: string; accent: string; tint: string; button: string; aria: string }> = {
  spring: {
    emoji: '🌷',
    accent: '#D6A19A',
    tint: '#FDF1EC',
    button: 'Make it spring',
    aria: 'Illustration of spring: blossoms, butterflies and soft sunlight over green hills.',
  },
  summer: {
    emoji: '🌻',
    accent: '#E99A40',
    tint: '#FFF4E0',
    button: 'Make it summer',
    aria: 'Illustration of summer: a golden sun, green trees, birds and a campus building.',
  },
  autumn: {
    emoji: '🍂',
    accent: '#C97835',
    tint: '#FBEFDD',
    button: 'Make it autumn',
    aria: 'Illustration of autumn: a tangerine tree with ripe fruit and golden falling leaves.',
  },
  winter: {
    emoji: '❄️',
    accent: '#45634A',
    tint: '#EDF2F4',
    button: 'Make it winter',
    aria: 'Illustration of winter: a snowy cottage with a glowing window, a warm moon and falling snow.',
  },
};

const PALETTES: Record<
  Season,
  { sky: [string, string]; sun: string; far: string; near: string; ground: string }
> = {
  spring: { sky: ['#FBE8E3', '#F8DAC9'], sun: '#FFE4AE', far: '#C8D6AC', near: '#B0C594', ground: '#9BB584' },
  summer: { sky: ['#FFE6B8', '#FBD09A'], sun: '#FFE08A', far: '#BCCF98', near: '#9FB982', ground: '#8CAB74' },
  autumn: { sky: ['#FADCB2', '#F2BC86'], sun: '#FFE0A0', far: '#D9A06A', near: '#C08455', ground: '#A9734B' },
  winter: { sky: ['#2D4059', '#4A617C'], sun: '#F1E2B8', far: '#E3EBEE', near: '#D4E0E6', ground: '#F4F8F9' },
};

/* Small original seasonal landscape, used on each season card. */
function SeasonScene({ season }: { season: Season }) {
  const p = PALETTES[season];
  const skyId = `season-sky-${season}`;

  return (
    <svg viewBox="0 0 400 220" className="block h-auto w-full select-none" role="img" aria-label={SEASON_META[season].aria}>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.sky[0]} />
          <stop offset="100%" stopColor={p.sky[1]} />
        </linearGradient>
        <radialGradient id={`${skyId}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={season === 'winter' ? '#F3E6C2' : '#FFE9B5'} stopOpacity="0.9" />
          <stop offset="100%" stopColor={season === 'winter' ? '#F3E6C2' : '#FFE9B5'} stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect width="400" height="220" fill={`url(#${skyId})`} />

      {/* Sky details */}
      {season === 'winter' ? (
        <>
          {Array.from({ length: 20 }).map((_, index) => {
            const x = (index * 67 + 23) % 400;
            const y = (index * 29 + 9) % 105;
            return <circle key={index} cx={x} cy={y} r={index % 5 === 0 ? 1.9 : 1.1} fill="#FFF3D6" opacity={0.5 + (index % 4) * 0.13} />;
          })}
          <circle cx="332" cy="44" r="34" fill="url(#season-sky-winter-glow)" />
          <circle cx="332" cy="44" r="20" fill="#F1E2B8" />
          <circle cx="341" cy="38" r="17" fill="#334862" />
        </>
      ) : (
        <>
          <circle cx="318" cy="52" r="72" fill={`url(#${skyId}-glow)`} />
          <circle cx="318" cy="52" r="24" fill={p.sun} />
          {season === 'summer' && (
            <g stroke="#F5B95C" strokeWidth="3" strokeLinecap="round" opacity="0.8">
              {Array.from({ length: 8 }).map((_, index) => {
                const angle = (index * Math.PI) / 4;
                return (
                  <line
                    key={index}
                    x1={318 + Math.cos(angle) * 31}
                    y1={52 + Math.sin(angle) * 31}
                    x2={318 + Math.cos(angle) * 40}
                    y2={52 + Math.sin(angle) * 40}
                  />
                );
              })}
            </g>
          )}
          <g fill="#FFF9EE" opacity="0.8">
            <ellipse cx="244" cy="38" rx="34" ry="10" />
            <ellipse cx="270" cy="31" rx="20" ry="11" />
            <ellipse cx="64" cy="48" rx="28" ry="8" opacity="0.7" />
          </g>
          {season !== 'spring' && (
            <g fill="none" stroke="#795139" strokeWidth="1.8" strokeLinecap="round" opacity="0.65">
              <path d="M224 70 Q230 64 236 70 Q242 64 248 70" />
              <path d="M258 82 Q262 77 266 82 Q270 77 274 82" />
            </g>
          )}
        </>
      )}

      {/* Hills */}
      <path d="M0 158 Q90 122 198 150 Q300 120 400 152 L400 220 L0 220 Z" fill={p.far} />
      <path d="M0 180 Q120 150 236 176 Q322 154 400 176 L400 220 L0 220 Z" fill={p.near} />
      <path d="M0 198 Q160 182 300 198 Q360 190 400 194 L400 220 L0 220 Z" fill={p.ground} />

      {/* Spring: blossom tree, flowers and butterflies */}
      {season === 'spring' && (
        <>
          <g>
            <path d="M58 200 C64 178 64 158 60 138 L72 136 C74 158 76 178 82 200 Z" fill="#8B623F" stroke="#5F4128" strokeWidth="2.4" />
            <path d="M66 160 C54 150 44 144 34 140 M68 154 C80 144 92 140 102 136" fill="none" stroke="#7C5637" strokeWidth="5.5" strokeLinecap="round" />
            <g fill="#F1BFC0">
              <circle cx="44" cy="126" r="28" />
              <circle cx="92" cy="118" r="30" />
              <circle cx="68" cy="100" r="28" />
              <circle cx="112" cy="140" r="20" />
              <circle cx="28" cy="146" r="18" />
            </g>
            <g fill="#F8D9D8" opacity="0.9">
              <circle cx="60" cy="102" r="20" />
              <circle cx="94" cy="126" r="16" />
              <circle cx="36" cy="130" r="12" />
            </g>
            <g fill="#FFF4EE">
              <circle cx="76" cy="112" r="3" />
              <circle cx="48" cy="140" r="3" />
              <circle cx="102" cy="108" r="2.6" />
            </g>
          </g>
          {/* Flowers on the ground */}
          {[
            [196, 200, '#F6D7DA'],
            [218, 206, '#FFF3B0'],
            [244, 198, '#F1BFC0'],
            [322, 204, '#FFF3B0'],
            [352, 198, '#F6D7DA'],
            [374, 207, '#F6D7DA'],
          ].map(([x, y, color], index) => (
            <g key={index} transform={`translate(${Number(x)} ${Number(y)})`}>
              <line x1="0" y1="0" x2="0" y2="-12" stroke="#4E6E44" strokeWidth="2.2" strokeLinecap="round" />
              {Array.from({ length: 5 }).map((_, petal) => (
                <circle
                  key={petal}
                  cx={Math.cos((petal / 5) * Math.PI * 2) * 4.4}
                  cy={-12 + Math.sin((petal / 5) * Math.PI * 2) * 4.4}
                  r="3.4"
                  fill={String(color)}
                  stroke="#C58F8A"
                  strokeWidth="0.8"
                />
              ))}
              <circle cx="0" cy="-12" r="2.4" fill="#E9B94F" />
            </g>
          ))}
          {/* Butterflies */}
          <g className="animate-gentle-bounce">
            <g transform="translate(176 116) rotate(-12)">
              <ellipse cx="-6" cy="0" rx="7" ry="5" fill="#F3C4C1" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="6" cy="0" rx="7" ry="5" fill="#F3C4C1" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="-5" cy="6" rx="5" ry="4" fill="#E99A40" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="5" cy="6" rx="5" ry="4" fill="#E99A40" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="0" cy="3" rx="1.6" ry="6" fill="#5F4128" />
            </g>
          </g>
          <g className="animate-gentle-bounce" style={{ animationDelay: '0.9s' }}>
            <g transform="translate(262 92) rotate(14) scale(0.85)">
              <ellipse cx="-6" cy="0" rx="7" ry="5" fill="#F8E0B5" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="6" cy="0" rx="7" ry="5" fill="#F8E0B5" stroke="#B77A74" strokeWidth="1.4" />
              <ellipse cx="0" cy="3" rx="1.6" ry="6" fill="#5F4128" />
            </g>
          </g>
        </>
      )}

      {/* Summer: green tree and a little campus building */}
      {season === 'summer' && (
        <>
          <g>
            <path d="M58 202 C64 180 64 160 60 140 L72 138 C74 160 76 180 82 202 Z" fill="#8B623F" stroke="#5F4128" strokeWidth="2.4" />
            <g fill="#6F9560">
              <circle cx="46" cy="126" r="28" />
              <circle cx="94" cy="120" r="30" />
              <circle cx="68" cy="100" r="28" />
              <circle cx="112" cy="142" r="18" />
              <circle cx="28" cy="146" r="16" />
            </g>
            <g fill="#8DB676" opacity="0.92">
              <circle cx="62" cy="100" r="20" />
              <circle cx="96" cy="126" r="16" />
              <circle cx="38" cy="128" r="12" />
            </g>
          </g>
          {/* Campus building */}
          <g>
            <rect x="252" y="128" width="92" height="58" rx="5" fill="#F4E2C6" stroke="#B58A5E" strokeWidth="2.4" />
            <polygon points="246,130 298,104 350,130" fill="#C97835" stroke="#9D5F30" strokeWidth="2.4" strokeLinejoin="round" />
            <circle cx="298" cy="126" r="7" fill="#FFF6E2" stroke="#9D5F30" strokeWidth="2" />
            <g fill="#8299AC" stroke="#7A5638" strokeWidth="1.8">
              <rect x="264" y="142" width="16" height="20" rx="7" />
              <rect x="290" y="142" width="16" height="20" rx="7" />
              <rect x="316" y="142" width="16" height="20" rx="7" />
            </g>
            <rect x="288" y="168" width="20" height="18" rx="3" fill="#B98A5E" stroke="#7A4E2B" strokeWidth="1.8" />
            <rect x="258" y="186" width="80" height="7" rx="2" fill="#E3C59C" stroke="#A9835B" strokeWidth="1.6" />
            <rect x="266" y="193" width="64" height="6" rx="2" fill="#D6B387" stroke="#A9835B" strokeWidth="1.6" />
          </g>
        </>
      )}

      {/* Autumn: tangerine tree and falling leaves */}
      {season === 'autumn' && (
        <>
          <g>
            <path d="M60 202 C66 180 66 158 62 136 L76 134 C78 158 80 180 86 202 Z" fill="#7C5637" stroke="#5F4128" strokeWidth="2.4" />
            <path d="M70 160 C58 150 48 146 38 142 M72 154 C84 146 96 142 108 138" fill="none" stroke="#6F4A30" strokeWidth="5.5" strokeLinecap="round" />
            <g fill="#D98F45">
              <circle cx="46" cy="126" r="28" />
              <circle cx="96" cy="120" r="30" />
              <circle cx="70" cy="100" r="28" />
              <circle cx="114" cy="142" r="19" />
              <circle cx="28" cy="146" r="17" />
            </g>
            <g fill="#F0B05E" opacity="0.92">
              <circle cx="62" cy="100" r="20" />
              <circle cx="98" cy="126" r="16" />
              <circle cx="36" cy="128" r="12" />
            </g>
            {[
              [56, 118],
              [86, 104],
              [104, 134],
              [40, 140],
              [74, 132],
            ].map(([x, y], index) => (
              <g key={index}>
                <circle cx={x} cy={y} r="6.5" fill="#E99A40" stroke="#A9642C" strokeWidth="1.8" />
                <path d={`M${x - 1} ${y - 6} C ${x + 1} ${y - 9}, ${x + 5} ${y - 9}, ${x + 7} ${y - 7} C ${x + 4} ${y - 4}, ${x + 1} ${y - 4}, ${x - 1} ${y - 6} Z`} fill="#5F8254" />
              </g>
            ))}
          </g>
          {/* Falling leaves */}
          <g className="animate-gentle-bounce">
            <ellipse cx="158" cy="150" rx="7" ry="3.4" fill="#D98F45" transform="rotate(28 158 150)" />
            <ellipse cx="196" cy="118" rx="6" ry="3" fill="#C97835" transform="rotate(-24 196 118)" />
            <ellipse cx="238" cy="166" rx="6.5" ry="3.2" fill="#E9B94F" transform="rotate(40 238 166)" />
          </g>
          <g className="animate-gentle-bounce" style={{ animationDelay: '1s' }}>
            <ellipse cx="300" cy="132" rx="6" ry="3" fill="#C97835" transform="rotate(16 300 132)" />
            <ellipse cx="344" cy="166" rx="7" ry="3.2" fill="#D98F45" transform="rotate(-30 344 166)" />
          </g>
          {/* Tangerines resting on the ground */}
          <g>
            <circle cx="204" cy="204" r="9" fill="#E99A40" stroke="#A9642C" strokeWidth="2.2" />
            <path d="M203 195 C206 191 211 191 213 193 C210 196 206 197 203 195Z" fill="#5F8254" />
            <circle cx="332" cy="206" r="8" fill="#E99A40" stroke="#A9642C" strokeWidth="2.2" />
            <path d="M331 198 C334 194 338 194 340 196 C337 199 334 200 331 198Z" fill="#5F8254" />
            <circle cx="352" cy="201" r="7" fill="#E9B94F" stroke="#A9642C" strokeWidth="2" />
          </g>
        </>
      )}

      {/* Winter: cozy cottage, snowy tree and snowflakes */}
      {season === 'winter' && (
        <>
          {/* Snow hills highlight */}
          <path d="M0 180 Q120 150 236 176 Q322 154 400 176" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.55" />

          {/* Snowy tree on the right */}
          <g>
            <path d="M300 202 C304 186 304 172 302 158 L310 158 C310 172 312 186 316 202 Z" fill="#7C5637" stroke="#5F4128" strokeWidth="2.2" />
            <g fill="#5F7F73">
              <circle cx="290" cy="148" r="20" />
              <circle cx="322" cy="146" r="22" />
              <circle cx="306" cy="128" r="21" />
            </g>
            <g fill="#FFF9EF">
              <path d="M276 140 Q290 124 305 136 Q314 126 328 134 Q318 142 306 140 Q292 146 276 140Z" />
              <path d="M292 118 Q306 106 322 118 Q312 124 306 121 Q300 124 292 118Z" />
            </g>
          </g>

          {/* Cozy cottage */}
          <g>
            {/* warm glow */}
            <circle cx="152" cy="160" r="56" fill="#FFD98A" opacity="0.2" />
            {/* chimney */}
            <rect x="176" y="88" width="15" height="34" fill="#A26B48" stroke="#7A4E2B" strokeWidth="2.2" />
            <rect x="173" y="84" width="21" height="8" rx="3" fill="#FFF9EF" stroke="#B7C4CC" strokeWidth="1.8" />
            {/* rising smoke */}
            <g className="animate-gentle-bounce" style={{ animationDuration: '4s' }}>
              <circle cx="186" cy="74" r="6" fill="#F4F8FA" opacity="0.65" />
              <circle cx="192" cy="62" r="8" fill="#F4F8FA" opacity="0.45" />
              <circle cx="184" cy="48" r="9" fill="#F4F8FA" opacity="0.3" />
            </g>
            {/* walls */}
            <rect x="102" y="124" width="102" height="70" rx="4" fill="#BE8E65" stroke="#7A4E2B" strokeWidth="2.6" />
            {/* door */}
            <rect x="112" y="156" width="24" height="38" rx="4" fill="#7A4E2B" stroke="#5F3D24" strokeWidth="2.2" />
            <circle cx="131" cy="177" r="2.2" fill="#F2C669" />
            {/* glowing window */}
            <rect x="148" y="140" width="40" height="32" rx="5" fill="#FFD98A" stroke="#7A4E2B" strokeWidth="3" />
            <line x1="168" y1="141" x2="168" y2="171" stroke="#7A4E2B" strokeWidth="2.2" />
            <line x1="149" y1="156" x2="187" y2="156" stroke="#7A4E2B" strokeWidth="2.2" />
            <rect x="152" y="144" width="11" height="8" rx="2" fill="#FFF1C4" opacity="0.8" />
            {/* snow roof */}
            <polygon points="92,128 153,86 214,128" fill="#FFF9EF" stroke="#B7C4CC" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M104 126 Q116 118 132 122 Q144 114 158 120 Q174 114 188 122 Q198 120 204 126" fill="none" stroke="#D6E0E6" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="153" cy="130" rx="54" ry="5" fill="#FFF9EF" />
            {/* snow at the base */}
            <path d="M88 194 Q120 184 154 192 Q190 184 224 194 L224 200 L88 200 Z" fill="#FFFFFF" opacity="0.92" />
          </g>

          {/* Snowflakes */}
          <g fill="#FFFFFF" opacity="0.9">
            {[
              [34, 54, 2.2],
              [78, 96, 1.8],
              [126, 46, 2],
              [212, 62, 2.2],
              [246, 118, 1.7],
              [274, 74, 2.4],
              [356, 112, 1.8],
              [372, 58, 2],
              [22, 132, 1.7],
              [226, 172, 1.6],
              [262, 190, 1.9],
              [344, 186, 2],
            ].map(([x, y, r], index) => (
              <circle key={index} cx={x} cy={y} r={r} className={index % 3 === 0 ? 'animate-gentle-bounce' : undefined} style={{ animationDelay: `${index * 0.2}s` }} />
            ))}
          </g>
        </>
      )}
    </svg>
  );
}

export default function SeasonsPage() {
  const { state, setSeason, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [wishFound, setWishFound] = useState(() => state.eggsFound.includes('star-wish'));
  const current = state.season;
  const currentMeta = SEASON_META[current];
  const currentCopy = personalConfig.seasons[current];

  const handleSelect = (season: Season) => {
    if (season === state.season) {
      playSfx('soft');
      return;
    }
    setSeason(season);
    playSfx('page');
  };

  const handleStar = () => {
    discoverEgg('star-wish');
    setWishFound(true);
    playSfx('magic');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="Spring, summer, autumn, winter — all ours"
        title="The Four Seasons of Us"
        subtitle={personalConfig.locations.seasons.description}
        glyph={<Glyph name="seasons" className="h-10 w-10" />}
        accent="olive"
      >
        <span className="chip px-3 py-2 text-sm">
          <span aria-hidden="true">{currentMeta.emoji}</span> Right now: {personalConfig.seasons[current].title}
        </span>
      </PageHeader>

      <div className="mb-5 rounded-2xl border border-olive/35 bg-[#F2F4E8] px-4 py-3 text-xs font-bold leading-relaxed text-brown sm:text-sm">
        Pick a season and the whole little world follows: the village map, our garden, the drifting particles and the
        ambience. <span className="font-extrabold text-forest">{currentCopy.note}</span>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {SEASON_ORDER.map((season) => {
          const copy = personalConfig.seasons[season];
          const meta = SEASON_META[season];
          const selected = state.season === season;
          return (
            <article
              key={season}
              className={`paper-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-3.5 transition duration-200 sm:p-4 ${
                selected ? 'border-2 border-tangerine shadow-lift ring-2 ring-tangerine/30' : 'hover:-translate-y-0.5 hover:shadow-lift'
              }`}
              style={selected ? { backgroundColor: meta.tint } : undefined}
            >
              <div className="relative overflow-hidden rounded-[1.3rem] border-2 border-brown/15 shadow-soft">
                <SeasonScene season={season} />

                {/* Season label */}
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border border-cream/60 bg-cream/90 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-brown shadow-soft">
                  <span aria-hidden="true">{meta.emoji}</span> {season}
                </span>

                {selected && (
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-tangerine px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-ink shadow-soft">
                    ✓ Our season now
                  </span>
                )}

                {/* Hidden twinkling star over the winter cottage (Easter egg) */}
                {season === 'winter' && (
                  <button
                    type="button"
                    onClick={handleStar}
                    className="scene-button-hotspot animate-soft-pulse absolute z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-cream/50 bg-night/25 backdrop-blur-[1px] transition hover:bg-night/40 active:scale-95"
                    style={{ right: '6%', top: '10%' }}
                    aria-label="A twinkling star above the winter cottage. Tap it and make a wish."
                    title="Make a wish on the winter star..."
                  >
                    <Glyph name="star" className="h-8 w-8" />
                    <span className="absolute -left-1 -top-1 text-[10px]" aria-hidden="true">✨</span>
                  </button>
                )}
              </div>

              <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5">
                <h2 className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{copy.title}</h2>
                <p className="mt-1.5 text-xs font-bold leading-relaxed text-brown sm:text-sm">{copy.subtitle}</p>
                <p className="mt-2.5 font-hand text-[1.45rem] leading-[1.2] text-ink">{copy.note}</p>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleSelect(season)}
                    aria-pressed={selected}
                    className={`${selected ? 'btn-secondary border-tangerine/60' : 'btn-primary'} min-h-[48px] flex-1 px-4 py-2.5 text-sm`}
                  >
                    {selected ? 'This is our season now ✓' : meta.button}
                  </button>
                </div>
                {selected && (
                  <p className="mt-2 text-center text-[11px] font-bold text-brown/80">
                    The map, garden, particles and ambience are wearing this season for you.
                  </p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Star wish result */}
      <div className="mt-5">
        {wishFound ? (
          <div className="paper-card flex flex-col items-center gap-2 rounded-[1.6rem] border-2 border-tangerine/35 p-4 text-center sm:flex-row sm:text-left" role="status">
            <span className="text-3xl" aria-hidden="true">🌟</span>
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-burnt">A wish on the winter star</p>
              <p className="font-hand text-2xl leading-snug text-ink">{eggMessages['star-wish']}</p>
            </div>
          </div>
        ) : (
          <p className="text-center text-[11px] font-semibold text-brown/75">
            Little secret: the winter sky keeps one small twinkling wish above the cottage. 🌟
          </p>
        )}
      </div>

      <p className="mt-5 text-center text-xs font-semibold leading-relaxed text-brown/80">
        All four seasons stay open forever, and you can switch between them as often as you like. None of them is an
        ending. Winter is just another reason to stay close and keep each other warm. 🤍
      </p>
    </div>
  );
}

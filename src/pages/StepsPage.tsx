import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { stepsCopy } from '../config/messages';
import { STEP_ATMOSPHERES, STEP_OBJECT_NOTES, STEP_QUIET_LINES, type StepAtmosphere, type StepObjectId } from '../config/steps';
import { useAudio } from '../context/AudioContext';
import { useMusic } from '../context/MusicContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

const heartPath = (x: number, y: number, size: number): string =>
  `M ${x} ${y + size} C ${x - size * 1.4} ${y + size * 0.1}, ${x - size} ${y - size * 0.9}, ${x} ${y - size * 0.26} C ${x + size} ${y - size * 0.9}, ${x + size * 1.4} ${y + size * 0.1}, ${x} ${y + size} Z`;

interface Palette {
  sky: string;
  sun: string;
  glow: string;
  building: string;
  roof: string;
  window: string;
  windowLit: string;
  beam: string;
  tree: [string, string, string];
  ground: string;
  stars: boolean;
}

const PALETTES: Record<StepAtmosphere, Palette> = {
  afternoon: {
    sky: 'linear-gradient(180deg, #FBE6C4 0%, #F7D8AF 55%, #F1CFA0 100%)',
    sun: '#FFE6AE',
    glow: '#FFE7AF',
    building: '#F1DDC0',
    roof: '#C97835',
    window: '#8299AC',
    windowLit: '#F7D591',
    beam: 'rgba(255,240,200,0.55)',
    tree: ['#5D8054', '#7FA06A', '#A3BE83'],
    ground: '#C7A279',
    stars: false,
  },
  sunset: {
    sky: 'linear-gradient(180deg, #F6B98F 0%, #F3A37F 52%, #E1896E 100%)',
    sun: '#FFC07A',
    glow: '#FFB36B',
    building: '#F0C9A8',
    roof: '#A85B34',
    window: '#8E7285',
    windowLit: '#FFD08A',
    beam: 'rgba(255,196,130,0.45)',
    tree: ['#5A6F4E', '#748A5E', '#96A673'],
    ground: '#B8896A',
    stars: false,
  },
  evening: {
    sky: 'linear-gradient(180deg, #24314F 0%, #3C4468 55%, #6B5A7A 100%)',
    sun: '#F4E7C3',
    glow: '#CFE0FF',
    building: '#B9A48E',
    roof: '#7C4E3E',
    window: '#3F4E70',
    windowLit: '#F6D489',
    beam: 'rgba(200,214,255,0.18)',
    tree: ['#354A44', '#46605A', '#5B756C'],
    ground: '#6C5A52',
    stars: true,
  },
};

function StepsScene({
  holding,
  kissing,
  atmosphere,
  onObject,
}: {
  holding: boolean;
  kissing: boolean;
  atmosphere: StepAtmosphere;
  onObject: (id: StepObjectId) => void;
}) {
  const p = PALETTES[atmosphere];
  const girlHand = holding ? { x: 371, y: 326 } : { x: 351, y: 331 };
  const boyHand = holding ? { x: 369, y: 327 } : { x: 385, y: 334 };
  const fade = { transition: 'fill 900ms ease, opacity 900ms ease' } as const;
  const lean = (direction: 1 | -1) => ({
    transform: kissing ? `translate(${direction * 8}px, 0px) rotate(${direction * 4}deg)` : 'translate(0px, 0px) rotate(0deg)',
    transformBox: 'fill-box' as const,
    transformOrigin: '50% 100%',
    transition: 'transform 650ms cubic-bezier(0.34, 1.3, 0.64, 1)',
  });

  return (
    <div className="relative w-full overflow-hidden" style={{ background: p.sky, transition: 'background 900ms ease' }}>
      <svg
        viewBox="0 0 720 460"
        className="block h-auto max-h-[60svh] w-full select-none"
        role="img"
        aria-label={
          kissing
            ? 'An illustrated college staircase in soft light. Two people sit close together on the steps and share a gentle kiss, with white hearts floating around them.'
            : holding
              ? 'An illustrated college staircase in soft light. Two people sit close together on the steps, holding hands, with a little heart floating above them.'
              : 'An illustrated college staircase in soft light. Two people sit next to each other on the steps.'
        }
      >
        <defs>
          <radialGradient id="steps-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={p.glow} stopOpacity="0.95" />
            <stop offset="100%" stopColor={p.glow} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="steps-beam" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={p.beam} />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>

        {/* Stars in the evening sky */}
        {p.stars && (
          <g fill="#FFF6D8" opacity="0.85">
            {[
              [120, 40, 1.8],
              [200, 74, 1.4],
              [280, 30, 1.6],
              [420, 52, 1.3],
              [470, 28, 1.7],
              [640, 60, 1.4],
              [80, 92, 1.2],
              [680, 120, 1.5],
            ].map(([x, y, r], index) => (
              <circle key={index} cx={x} cy={y} r={r} className="animate-twinkle" style={{ animationDelay: `${index * 0.4}s` }} />
            ))}
          </g>
        )}

        {/* Sun / moon */}
        <circle cx="568" cy="74" r="150" fill="url(#steps-glow)" style={fade} />
        <g className="animate-floaty" style={{ animationDuration: '9s' }}>
          <circle cx="568" cy="74" r="38" fill={p.sun} style={fade} />
          {atmosphere === 'evening' && <circle cx="582" cy="66" r="30" fill="rgba(60,68,104,0.75)" style={fade} />}
        </g>

        {/* Moving clouds */}
        <g fill="#FFF9EC" opacity={atmosphere === 'evening' ? 0.28 : 0.82}>
          <g className="animate-drift" style={{ animationDuration: '34s' }}>
            <ellipse cx="318" cy="54" rx="44" ry="14" />
            <ellipse cx="352" cy="45" rx="28" ry="15" />
          </g>
          <g className="animate-drift" style={{ animationDuration: '46s', animationDelay: '-14s' }}>
            <ellipse cx="614" cy="136" rx="36" ry="12" opacity="0.7" />
            <ellipse cx="644" cy="128" rx="22" ry="12" opacity="0.7" />
          </g>
          <g className="animate-drift" style={{ animationDuration: '40s', animationDelay: '-24s' }}>
            <ellipse cx="190" cy="118" rx="30" ry="10" opacity="0.65" />
            <ellipse cx="214" cy="110" rx="20" ry="11" opacity="0.65" />
          </g>
        </g>

        {/* Distant campus trees */}
        <g fill={p.tree[0]} style={fade}>
          <circle cx="40" cy="244" r="86" />
          <circle cx="150" cy="262" r="58" />
          <circle cx="696" cy="246" r="92" />
        </g>

        {/* College building */}
        <rect x="64" y="86" width="592" height="190" rx="14" fill={p.building} stroke="#CDA980" strokeWidth="3" style={fade} />
        <rect x="54" y="68" width="612" height="24" rx="9" fill={p.roof} stroke="#9D5F30" strokeWidth="2.4" style={fade} />
        <rect x="54" y="88" width="612" height="8" fill="#A9642C" opacity="0.35" />
        <rect x="64" y="236" width="592" height="22" fill="#DDBB90" opacity="0.6" />
        <g stroke="#D9BB93" strokeWidth="1.4" opacity="0.7">
          <line x1="64" y1="132" x2="656" y2="132" />
          <line x1="64" y1="178" x2="656" y2="178" />
          <line x1="180" y1="92" x2="180" y2="262" />
          <line x1="540" y1="92" x2="540" y2="262" />
        </g>

        {/* Arched classroom windows */}
        {[
          { x: 94, lit: false },
          { x: 196, lit: atmosphere !== 'afternoon' },
          { x: 486, lit: true },
          { x: 566, lit: false },
        ].map((win) => (
          <g key={win.x}>
            <rect x={win.x - 4} y="102" width="76" height="90" rx="30" fill="#FFF4E2" stroke="#A9835B" strokeWidth="2.6" />
            <rect
              x={win.x + 2}
              y="108"
              width="64"
              height="78"
              rx="26"
              fill={win.lit ? p.windowLit : p.window}
              stroke="#7A5638"
              strokeWidth="2.2"
              style={fade}
            />
            <line x1={win.x + 34} y1="110" x2={win.x + 34} y2="184" stroke="#F7E8CF" strokeWidth="3" opacity="0.8" />
            <line x1={win.x + 4} y1="148" x2={win.x + 64} y2="148" stroke="#F7E8CF" strokeWidth="3" opacity="0.8" />
            <rect x={win.x - 9} y="190" width="86" height="8" rx="3" fill="#D3AE82" stroke="#A9835B" strokeWidth="2" />
            {win.lit && <circle cx={win.x + 34} cy="146" r="26" fill="#FFE8B0" opacity="0.35" />}
          </g>
        ))}

        {/* Wall clock */}
        <g>
          <circle cx="372" cy="128" r="26" fill="#FFF8EA" stroke="#7A5638" strokeWidth="3.2" />
          <circle cx="372" cy="128" r="20" fill="none" stroke="#E3C9A2" strokeWidth="1.6" />
          <line x1="372" y1="128" x2="372" y2="113" stroke="#5F4128" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="372" y1="128" x2="384" y2="135" stroke="#5F4128" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="372" cy="128" r="3" fill="#C97835" />
        </g>

        {/* Notice board */}
        <g>
          <rect x="300" y="170" width="144" height="62" rx="6" fill="#C79E6E" stroke="#7A5638" strokeWidth="2.4" />
          <rect x="308" y="178" width="42" height="46" rx="3" fill="#FFF6E6" transform="rotate(-3 329 201)" />
          <rect x="358" y="176" width="36" height="28" rx="3" fill="#F8E2C2" transform="rotate(2 376 190)" />
          <rect x="400" y="180" width="34" height="42" rx="3" fill="#F3E7C9" transform="rotate(-2 417 201)" />
          <line x1="314" y1="188" x2="344" y2="188" stroke="#C9A77E" strokeWidth="2" />
          <line x1="314" y1="196" x2="340" y2="196" stroke="#C9A77E" strokeWidth="2" />
          <line x1="406" y1="190" x2="428" y2="190" stroke="#C9A77E" strokeWidth="2" />
          <circle cx="329" cy="181" r="2.6" fill="#D97F72" />
          <circle cx="376" cy="179" r="2.6" fill="#82946A" />
          <circle cx="417" cy="183" r="2.6" fill="#E99A40" />
        </g>

        {/* Soft sunbeams */}
        <polygon
          points="600,72 678,64 438,460 312,460"
          fill="url(#steps-beam)"
          opacity={atmosphere === 'evening' ? 0.4 : 0.9}
          style={{ transition: 'opacity 900ms ease' }}
        />

        {/* Tree on the left */}
        <g>
          <path d="M20 438 C40 372 50 312 50 250 C50 184 70 132 92 96 L112 102 C92 144 80 190 80 250 C80 316 74 376 60 438 Z" fill="#8B623F" stroke="#5F4128" strokeWidth="3" strokeLinejoin="round" />
          <path d="M66 250 C96 230 124 218 156 204" fill="none" stroke="#7C5637" strokeWidth="9" strokeLinecap="round" />
          <g className="animate-sway" style={{ transformBox: 'fill-box', transformOrigin: '30% 90%', animationDuration: '7s' }}>
            <g fill={p.tree[0]} style={fade}>
              <circle cx="34" cy="96" r="66" />
              <circle cx="132" cy="82" r="60" />
              <circle cx="88" cy="50" r="52" />
              <circle cx="176" cy="118" r="44" />
              <circle cx="20" cy="156" r="46" />
            </g>
            <g fill={p.tree[1]} opacity="0.92" style={fade}>
              <circle cx="70" cy="62" r="44" />
              <circle cx="142" cy="94" r="36" />
              <circle cx="34" cy="120" r="34" />
              <circle cx="102" cy="106" r="30" />
            </g>
            <g fill={p.tree[2]} opacity="0.8" style={fade}>
              <circle cx="82" cy="44" r="18" />
              <circle cx="140" cy="76" r="16" />
            </g>
            {[
              [118, 132],
              [52, 88],
              [164, 122],
            ].map(([x, y], index) => (
              <g key={index}>
                <circle cx={x} cy={y} r="8.5" fill="#E99A40" stroke="#A9642C" strokeWidth="2" />
                <path d={`M${x - 1} ${y - 8} C ${x + 2} ${y - 12}, ${x + 7} ${y - 12}, ${x + 9} ${y - 9} C ${x + 6} ${y - 6}, ${x + 2} ${y - 6}, ${x - 1} ${y - 8}Z`} fill="#5F8254" />
              </g>
            ))}
          </g>
        </g>

        {/* Staircase */}
        <g>
          <rect x="0" y="424" width="720" height="36" fill={p.ground} style={fade} />
          {[
            { x: 120, y: 256, w: 480, h: 34, fill: '#F1DAB9' },
            { x: 104, y: 290, w: 512, h: 34, fill: '#E9CEA8' },
            { x: 88, y: 324, w: 544, h: 34, fill: '#E0C198' },
            { x: 72, y: 358, w: 576, h: 34, fill: '#D6B389' },
            { x: 56, y: 392, w: 608, h: 34, fill: '#CCA87D' },
          ].map((step, index) => (
            <g key={index}>
              <rect x={step.x} y={step.y} width={step.w} height={step.h} fill={step.fill} stroke="#A9835B" strokeWidth="2.4" />
              <line x1={step.x + 6} y1={step.y + 3} x2={step.x + step.w - 6} y2={step.y + 3} stroke="#FFF3DC" strokeWidth="2" opacity="0.55" />
            </g>
          ))}
          <g fill="#8C6B49" opacity="0.14">
            <ellipse cx="182" cy="316" rx="66" ry="9" />
            <ellipse cx="560" cy="356" rx="52" ry="8" />
            <ellipse cx="238" cy="392" rx="70" ry="9" />
          </g>
          <g stroke="#7A4E2B" strokeLinecap="round" fill="none">
            <line x1="612" y1="292" x2="666" y2="398" strokeWidth="7" />
            <line x1="618" y1="306" x2="618" y2="354" strokeWidth="5" />
            <line x1="636" y1="342" x2="636" y2="390" strokeWidth="5" />
            <line x1="654" y1="378" x2="654" y2="424" strokeWidth="5" />
            <line x1="610" y1="282" x2="610" y2="326" strokeWidth="7" />
            <circle cx="610" cy="274" r="8" fill="#E99A40" stroke="#9D5F30" strokeWidth="2.6" />
          </g>
        </g>

        {/* Potted plant */}
        <g transform="translate(74 398)">
          <ellipse cx="0" cy="30" rx="30" ry="6" fill="rgba(60,35,18,0.16)" />
          {[-20, -8, 6, 18].map((angle, index) => (
            <ellipse key={index} cx="0" cy="-26" rx="9" ry="26" fill={index % 2 === 0 ? '#6F8C5E' : '#82946A'} transform={`rotate(${angle}) translate(0 -8)`} />
          ))}
          <path d="M-20 2 H20 L15 30 H-15 Z" fill="#C97835" stroke="#8A5228" strokeWidth="2.4" strokeLinejoin="round" />
          <rect x="-23" y="-4" width="46" height="10" rx="4" fill="#D98A45" stroke="#8A5228" strokeWidth="2.4" />
        </g>

        {/* Two people sitting on the steps */}
        <g>
          <ellipse cx="344" cy="388" rx="46" ry="8" fill="rgba(60,35,18,0.2)" />
          <ellipse cx="402" cy="390" rx="40" ry="8" fill="rgba(60,35,18,0.2)" />

          {/* Girl */}
          <g style={lean(1)}>
          <g className="animate-floaty" style={{ animationDuration: '7s' }}>
            <path d="M318 320 L316 374" stroke="#6B4A3A" strokeWidth="13" strokeLinecap="round" />
            <path d="M340 320 L340 376" stroke="#6B4A3A" strokeWidth="13" strokeLinecap="round" />
            <ellipse cx="315" cy="381" rx="10" ry="5.5" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
            <ellipse cx="341" cy="383" rx="10" ry="5.5" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
            <path d="M318 282 Q333 266 348 282 L357 326 Q334 335 310 326 Z" fill="#D97F72" stroke="#8F4A40" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M320 280 C328 300 342 314 355 324" fill="none" stroke="#F7E3C8" strokeWidth="8" strokeLinecap="round" opacity="0.92" />
            <path d="M318 288 Q303 302 307 316" fill="none" stroke="#C96E62" strokeWidth="12" strokeLinecap="round" />
            <path d="M307 316 Q318 327 332 329" fill="none" stroke="#F2C6A0" strokeWidth="8" strokeLinecap="round" />
            <path d="M347 288 Q359 300 361 312" fill="none" stroke="#C96E62" strokeWidth="12" strokeLinecap="round" />
            <path d={`M361 312 Q ${(361 + girlHand.x) / 2} ${(312 + girlHand.y) / 2 - 4} ${girlHand.x} ${girlHand.y}`} fill="none" stroke="#F2C6A0" strokeWidth="8" strokeLinecap="round" />
            <g transform={kissing ? 'rotate(11 332 282)' : holding ? 'rotate(6 332 282)' : undefined} style={{ transition: 'transform 600ms ease' }}>
              <circle cx="310" cy="252" r="10" fill="#35251C" />
              <circle cx="332" cy="264" r="21" fill="#F4CBA6" stroke="#8A5A3C" strokeWidth="2.2" />
              <path d="M311 264 C308 245 321 236 334 238 C347 238 355 248 353 264 C344 252 322 251 311 264 Z" fill="#35251C" />
              <path d="M350 252 C357 262 356 276 350 286" fill="none" stroke="#35251C" strokeWidth="7" strokeLinecap="round" />
              <circle cx="349" cy="244" r="6.5" fill="#E9A94F" stroke="#A9642C" strokeWidth="1.6" />
              <circle cx="349" cy="244" r="2.4" fill="#FFF1D8" />
              <path d="M323 264 Q327 260 331 264 M337 264 Q341 260 345 264" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M328 272 Q334 278 341 272" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="320" cy="271" rx="4.2" ry="2.5" fill="#D97F72" opacity="0.6" />
              <ellipse cx="347" cy="271" rx="4.2" ry="2.5" fill="#D97F72" opacity="0.6" />
            </g>
          </g>
          </g>

          {/* Boy */}
          <g style={lean(-1)}>
          <g className="animate-floaty" style={{ animationDuration: '7.6s', animationDelay: '-1.2s' }}>
            <path d="M394 320 L394 376" stroke="#3F5248" strokeWidth="14" strokeLinecap="round" />
            <path d="M418 320 L420 376" stroke="#3F5248" strokeWidth="14" strokeLinecap="round" />
            <ellipse cx="393" cy="383" rx="11" ry="6" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
            <ellipse cx="421" cy="383" rx="11" ry="6" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
            <path d="M391 280 Q408 262 425 280 L431 326 Q409 335 387 326 Z" fill="#82946A" stroke="#566946" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M399 270 L408 282 L417 270" fill="none" stroke="#F7E3C8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M392 288 Q379 300 377 312" fill="none" stroke="#6F8260" strokeWidth="12" strokeLinecap="round" />
            <path d={`M377 312 Q ${(377 + boyHand.x) / 2} ${(312 + boyHand.y) / 2 - 4} ${boyHand.x} ${boyHand.y}`} fill="none" stroke="#EFC8A6" strokeWidth="8" strokeLinecap="round" />
            <path d="M425 288 Q439 304 431 322" fill="none" stroke="#6F8260" strokeWidth="12" strokeLinecap="round" />
            <path d="M431 322 Q422 331 412 332" fill="none" stroke="#EFC8A6" strokeWidth="8" strokeLinecap="round" />
            <g transform={kissing ? 'rotate(-11 406 280)' : holding ? 'rotate(-6 406 280)' : undefined} style={{ transition: 'transform 600ms ease' }}>
              <circle cx="406" cy="260" r="21" fill="#EFC8A6" stroke="#8A5A3C" strokeWidth="2.2" />
              <path d="M385 260 C382 241 395 232 408 234 C422 235 431 246 428 262 C420 249 397 248 388 260 Z" fill="#2F2119" />
              <circle cx="398" cy="260" r="2.4" fill="#3B2A20" />
              <circle cx="413" cy="260" r="2.4" fill="#3B2A20" />
              <path d="M400 270 Q406 275 413 270" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
              <ellipse cx="393" cy="268" rx="4" ry="2.3" fill="#D97F72" opacity="0.5" />
              <ellipse cx="419" cy="268" rx="4" ry="2.3" fill="#D97F72" opacity="0.5" />
            </g>
          </g>
          </g>

          {kissing && (
            <g>
              <g className="animate-gentle-bounce">
                <path d={heartPath(370, 222, 12)} fill="#FFFFFF" stroke="#E9B7A6" strokeWidth="2.2" />
              </g>
              <g className="cafe-heart-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: '0.25s' }}>
                <path d={heartPath(340, 190, 7)} fill="#FFFFFF" stroke="#E9B7A6" strokeWidth="1.4" />
              </g>
              <g className="cafe-heart-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center', animationDelay: '0.55s' }}>
                <path d={heartPath(402, 188, 8)} fill="#FFFFFF" stroke="#E9B7A6" strokeWidth="1.4" />
              </g>
            </g>
          )}

          <circle cx={girlHand.x} cy={girlHand.y} r="6" fill="#F2C6A0" stroke="#8A5A3C" strokeWidth="1.8" style={{ transition: 'cx 500ms ease, cy 500ms ease' }} />
          <circle cx={boyHand.x} cy={boyHand.y} r="6.2" fill="#EFC8A6" stroke="#8A5A3C" strokeWidth="1.8" style={{ transition: 'cx 500ms ease, cy 500ms ease' }} />

          {holding && (
            <>
              <g className="animate-gentle-bounce">
                <path d={heartPath(370, 226, 12)} fill="#FFF8EA" stroke="#C97835" strokeWidth="2.2" />
              </g>
              <g className="cafe-heart-pop" style={{ transformBox: 'fill-box', transformOrigin: 'center' }}>
                <path d={heartPath(336, 196, 6)} fill="#FFF8EA" stroke="#C97835" strokeWidth="1.4" />
              </g>
            </>
          )}
        </g>

        {/* Occasional falling leaves and petals */}
        <g aria-hidden="true">
          {[
            { x: 228, y: 190, d: '0s', c: '#C97835' },
            { x: 470, y: 150, d: '2.2s', c: '#D6A19A' },
            { x: 650, y: 176, d: '4.4s', c: '#E99A40' },
            { x: 380, y: 120, d: '1.4s', c: '#D6A19A' },
          ].map((leaf, index) => (
            <g key={index} style={{ animation: `stepLeafFall 9s linear ${leaf.d} infinite` }}>
              <ellipse cx={leaf.x} cy={leaf.y} rx="6.5" ry="3.2" fill={leaf.c} opacity="0.85" transform={`rotate(${28 + index * 40} ${leaf.x} ${leaf.y})`} />
            </g>
          ))}
        </g>
      </svg>

      {/* Interactive object hotspots */}
      {STEP_OBJECT_NOTES.map((item) => {
        const spots: Record<StepObjectId, { left: string; top: string; w: string; h: string }> = {
          tree: { left: '2%', top: '10%', w: '28%', h: '42%' },
          window: { left: '24%', top: '21%', w: '13%', h: '23%' },
          noticeboard: { left: '41%', top: '36%', w: '21%', h: '15%' },
          stairs: { left: '12%', top: '74%', w: '80%', h: '18%' },
          beside: { left: '59%', top: '56%', w: '13%', h: '30%' },
        };
        const spot = spots[item.id];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onObject(item.id)}
            className="scene-button-hotspot absolute z-10 rounded-2xl hover:bg-cream/15 focus-visible:bg-cream/25"
            style={{ left: spot.left, top: spot.top, width: spot.w, height: spot.h }}
            aria-label={`${item.label}. Tap for a little note.`}
            title={item.label}
          >
            <span className="sr-only">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function StepsPage() {
  const { playSfx } = useAudio();
  const music = useMusic();
  const [atmosphere, setAtmosphere] = useState<StepAtmosphere>('afternoon');
  const [holding, setHolding] = useState(false);
  const [kissing, setKissing] = useState(false);
  const kissTimerRef = useRef<number | null>(null);
  const [selected, setSelected] = useState<StepObjectId | null>(null);
  const [heartBurst, setHeartBurst] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [quietLine, setQuietLine] = useState(0);

  const activeNote = selected ? STEP_OBJECT_NOTES.find((item) => item.id === selected) ?? null : null;

  useEffect(() => {
    if (!quiet) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setQuiet(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [quiet]);

  useEffect(
    () => () => {
      if (kissTimerRef.current !== null) window.clearTimeout(kissTimerRef.current);
    },
    [],
  );

  const sit = () => {
    setHolding((value) => !value);
    setHeartBurst((value) => value + 1);
    playSfx('hug');
  };

  const kiss = () => {
    if (kissing) return;
    setKissing(true);
    playSfx('hug');
    if (kissTimerRef.current !== null) window.clearTimeout(kissTimerRef.current);
    kissTimerRef.current = window.setTimeout(() => {
      kissTimerRef.current = null;
      setKissing(false);
    }, 2400);
  };

  const pickAtmosphere = (next: StepAtmosphere) => {
    setAtmosphere(next);
    playSfx('soft');
  };

  const handleObject = (id: StepObjectId) => {
    setSelected(id);
    playSfx('page');
  };

  const quietCycle = () => {
    setQuietLine((value) => (value + 1) % Math.max(1, STEP_QUIET_LINES.length));
    playSfx('heart');
  };

  return (
    <div className={`section-shell pb-8 pt-6 transition-opacity duration-500 sm:pt-9 ${holding ? 'opacity-[0.97]' : ''}`}>
      <PageHeader
        eyebrow="A quiet place, just for us"
        title="Those Little Steps"
        subtitle={`${stepsCopy.subtitle} Sit here as long as you like. Nothing to finish, nothing to earn.`}
        glyph={<Glyph name="steps" className="h-10 w-10" />}
        accent="tangerine"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>

      <section className="paper-card overflow-hidden rounded-[1.75rem] p-3 shadow-card sm:p-4" aria-label="Those little steps">
        <div className="relative overflow-hidden rounded-[1.35rem] border border-brown/15">
          <StepsScene holding={holding} kissing={kissing} atmosphere={atmosphere} onObject={handleObject} />

          {/* Floating white hearts during a little kiss */}
          {kissing && (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <span
                  key={`kiss-${index}`}
                  className="cafe-heart-pop absolute text-lg sm:text-2xl"
                  style={{
                    left: `${43 + (index % 3) * 6}%`,
                    top: `${30 + Math.floor(index / 3) * 8}%`,
                    animationDelay: `${index * 0.22}s`,
                  }}
                >
                  🤍
                </span>
              ))}
            </div>
          )}

          {/* Heart burst when they sit together */}
          {holding && heartBurst > 0 && (
            <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
              {[0, 1, 2, 3].map((index) => (
                <span
                  key={`${heartBurst}-${index}`}
                  className="cafe-heart-pop absolute text-xl sm:text-2xl"
                  style={{ left: `${47 + index * 4}%`, top: '42%', animationDelay: `${index * 0.18}s` }}
                >
                  🤍
                </span>
              ))}
            </div>
          )}

          {/* Handwritten note from an object */}
          <AnimatePresence>
            {activeNote && (
              <motion.div
                key={activeNote.id}
                initial={{ opacity: 0, y: 10, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute inset-x-3 bottom-3 z-30 mx-auto max-w-md rounded-2xl border border-brown/20 bg-[#FFF8EC] px-4 py-3 shadow-lift sm:bottom-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-burnt">{activeNote.label}</p>
                    <p className="mt-1 font-hand text-[1.5rem] leading-[1.2] text-ink">{activeNote.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brown/20 bg-cream text-lg font-bold text-brown"
                    aria-label="Close note"
                  >
                    ×
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controls under the scene */}
        <div className="mt-3 flex flex-col gap-3 px-1 pb-1">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={sit}
              aria-pressed={holding}
              className={`inline-flex min-h-[48px] items-center gap-2 rounded-full px-5 py-2.5 text-sm font-extrabold shadow-soft transition active:scale-[0.98] ${
                holding ? 'bg-burnt text-cream' : 'bg-tangerine text-ink hover:bg-[#f0a64e]'
              }`}
            >
              <span aria-hidden="true">🫶</span>
              {holding ? 'Sitting together 🤍' : 'Sit with me'}
            </button>
            <button
              type="button"
              onClick={kiss}
              disabled={kissing}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-rose/45 bg-[#F9E4DF] px-5 py-2.5 text-sm font-extrabold text-[#7E4139] shadow-soft transition hover:bg-[#f5d7cf] active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
            >
              <span aria-hidden="true">💋</span>
              Kiss me 🤍
            </button>
            <button
              type="button"
              onClick={() => {
                setQuiet(true);
                playSfx('soft');
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-2 border-olive/40 bg-[#F3F5EA] px-5 py-2.5 text-sm font-extrabold text-forest transition hover:bg-[#e9eedc] active:scale-[0.98]"
            >
              <span aria-hidden="true">🌿</span>
              Quiet together
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Atmosphere">
            {STEP_ATMOSPHERES.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => pickAtmosphere(option.id)}
                aria-pressed={atmosphere === option.id}
                className={`min-h-[44px] rounded-full border-2 px-4 py-2 text-sm font-extrabold transition active:scale-[0.98] ${
                  atmosphere === option.id
                    ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft'
                    : 'border-brown/15 bg-cream/80 text-brown hover:border-tangerine/50'
                }`}
              >
                <span aria-hidden="true">{option.icon}</span> {option.label}
              </button>
            ))}
          </div>

          <p className="text-center text-xs font-bold leading-relaxed text-brown/80">
            {kissing
              ? 'Oru chinna kiss. White hearts ellam nambalkaga. 🤍'
              : holding
                ? 'Kai pidichu konjam neram summa irundhom. 🤍'
                : 'Tap the tree, the window, the noticeboard, the stairs or the space beside Gwan-sik for a little note.'}
          </p>
        </div>
      </section>

      {/* Quiet together mode: immersive, nothing else on screen */}
      <AnimatePresence>
        {quiet && (
          <motion.div
            key="quiet-steps"
            className="fixed inset-0 z-[115] flex flex-col bg-night/90 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Quiet together mode"
          >
            <div className="safe-top flex items-center justify-between gap-3 px-3 py-2 text-cream sm:px-5">
              <div className="min-w-0">
                <p className="font-hand text-xl leading-none text-[#ffe7c2] sm:text-2xl">Quiet together</p>
                <p className="text-[11px] font-bold text-cream/75">
                  {music.currentTrack ? (music.isPlaying ? `♪ ${music.currentTrack.title}` : `${music.currentTrack.title} · paused`) : 'No song playing — open Our Soundtrack whenever you like'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuiet(false)}
                className="flex h-12 shrink-0 items-center gap-2 rounded-full border border-cream/30 bg-cream/15 px-4 text-sm font-extrabold text-cream transition hover:bg-cream/25 active:scale-95"
              >
                Leave quiet mode
              </button>
            </div>

            <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 overflow-y-auto px-3 pb-4">
              <div className="w-full max-w-4xl overflow-hidden rounded-[1.6rem] border-2 border-cream/20 shadow-lift">
                <StepsScene holding kissing={kissing} atmosphere={atmosphere} onObject={handleObject} />
              </div>

              <button type="button" onClick={quietCycle} className="max-w-xl rounded-2xl px-3 py-1 text-center">
                <p className="font-hand text-2xl leading-snug text-[#fff3df] sm:text-3xl">{STEP_QUIET_LINES[quietLine]}</p>
              </button>

              <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Atmosphere">
                {STEP_ATMOSPHERES.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => pickAtmosphere(option.id)}
                    aria-pressed={atmosphere === option.id}
                    className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-extrabold transition active:scale-[0.98] ${
                      atmosphere === option.id
                        ? 'border-[#ffe7c2] bg-[#ffe7c2] text-ink'
                        : 'border-cream/30 bg-cream/10 text-cream hover:bg-cream/20'
                    }`}
                  >
                    <span aria-hidden="true">{option.icon}</span> {option.label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={sit}
                  aria-pressed={holding}
                  className="min-h-[44px] rounded-full border border-cream/30 bg-cream/10 px-4 py-2 text-sm font-extrabold text-cream transition hover:bg-cream/20 active:scale-[0.98]"
                >
                  {holding ? 'Sitting together 🤍' : 'Sit with me'}
                </button>
                <button
                  type="button"
                  onClick={kiss}
                  disabled={kissing}
                  className="min-h-[44px] rounded-full border border-[#ffe7c2]/50 bg-[#ffe7c2]/20 px-4 py-2 text-sm font-extrabold text-[#fff3df] transition hover:bg-[#ffe7c2]/30 active:scale-[0.98] disabled:cursor-wait disabled:opacity-80"
                >
                  💋 Kiss me 🤍
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

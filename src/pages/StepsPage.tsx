import { useState } from 'react';
import { Link } from 'react-router-dom';
import { eggMessages, stepsCopy } from '../config/messages';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';

const heartPath = (x: number, y: number, size: number): string =>
  `M ${x} ${y + size} C ${x - size * 1.4} ${y + size * 0.1}, ${x - size} ${y - size * 0.9}, ${x} ${y - size * 0.26} C ${x + size} ${y - size * 0.9}, ${x + size * 1.4} ${y + size * 0.1}, ${x} ${y + size} Z`;

/* Original illustration: a quiet college staircase in the afternoon sun,
   with two people sitting together. When `holding` is true, their hands
   meet in the middle and a little heart floats above them. */
function StepsScene({ holding }: { holding: boolean }) {
  const girlHand = holding ? { x: 371, y: 326 } : { x: 351, y: 331 };
  const boyHand = holding ? { x: 369, y: 327 } : { x: 385, y: 334 };

  return (
    <svg
      viewBox="0 0 720 460"
      className="block h-auto w-full select-none"
      role="img"
      aria-label={
        holding
          ? 'An illustrated college staircase in warm afternoon light. Two people sit close together on the steps, holding hands, with a little heart floating above them.'
          : 'An illustrated college staircase in warm afternoon light. Two people sit next to each other on the steps.'
      }
    >
      <defs>
        <linearGradient id="steps-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FBE6C4" />
          <stop offset="55%" stopColor="#F7D8AF" />
          <stop offset="100%" stopColor="#F1CFA0" />
        </linearGradient>
        <radialGradient id="steps-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE7AF" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#FFE7AF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="steps-beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0C8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFF0C8" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="720" height="460" fill="url(#steps-sky)" />

      {/* Afternoon sun */}
      <circle cx="568" cy="74" r="150" fill="url(#steps-glow)" />
      <circle cx="568" cy="74" r="38" fill="#FFE6AE" />
      <g fill="#FFF9EC" opacity="0.82">
        <ellipse cx="318" cy="54" rx="44" ry="14" />
        <ellipse cx="352" cy="45" rx="28" ry="15" />
        <ellipse cx="614" cy="136" rx="36" ry="12" opacity="0.7" />
      </g>

      {/* Distant campus trees */}
      <g fill="#B4C695">
        <circle cx="40" cy="244" r="86" />
        <circle cx="150" cy="262" r="58" />
        <circle cx="696" cy="246" r="92" />
      </g>

      {/* College building */}
      <rect x="64" y="86" width="592" height="190" rx="14" fill="#F1DDC0" stroke="#CDA980" strokeWidth="3" />
      <rect x="54" y="68" width="612" height="24" rx="9" fill="#C97835" stroke="#9D5F30" strokeWidth="2.4" />
      <rect x="54" y="88" width="612" height="8" fill="#A9642C" opacity="0.35" />
      <rect x="64" y="236" width="592" height="22" fill="#DDBB90" opacity="0.85" />
      {/* stone lines */}
      <g stroke="#D9BB93" strokeWidth="1.4" opacity="0.7">
        <line x1="64" y1="132" x2="656" y2="132" />
        <line x1="64" y1="178" x2="656" y2="178" />
        <line x1="180" y1="92" x2="180" y2="262" />
        <line x1="540" y1="92" x2="540" y2="262" />
      </g>

      {/* Arched windows */}
      {[
        { x: 94, lit: false },
        { x: 196, lit: false },
        { x: 486, lit: true },
        { x: 566, lit: false },
      ].map((win) => (
        <g key={win.x}>
          <rect x={win.x - 4} y="102" width="76" height="90" rx="30" fill="#FFF4E2" stroke="#A9835B" strokeWidth="2.6" />
          <rect x={win.x + 2} y="108" width="64" height="78" rx="26" fill={win.lit ? '#F7D591' : '#8299AC'} stroke="#7A5638" strokeWidth="2.2" />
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
        {[0, 90, 180, 270].map((angle) => (
          <line
            key={angle}
            x1={372 + Math.cos((angle * Math.PI) / 180) * 16}
            y1={128 + Math.sin((angle * Math.PI) / 180) * 16}
            x2={372 + Math.cos((angle * Math.PI) / 180) * 20}
            y2={128 + Math.sin((angle * Math.PI) / 180) * 20}
            stroke="#7A5638"
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
        <line x1="372" y1="128" x2="372" y2="113" stroke="#5F4128" strokeWidth="2.8" strokeLinecap="round" />
        <line x1="372" y1="128" x2="384" y2="135" stroke="#5F4128" strokeWidth="2.8" strokeLinecap="round" />
        <circle cx="372" cy="128" r="3" fill="#C97835" />
      </g>

      {/* Notice board between the windows */}
      <g>
        <rect x="300" y="170" width="144" height="62" rx="6" fill="#C79E6E" stroke="#7A5638" strokeWidth="2.4" />
        <rect x="308" y="178" width="42" height="46" rx="3" fill="#FFF6E6" transform="rotate(-3 329 201)" />
        <rect x="358" y="176" width="36" height="28" rx="3" fill="#F8E2C2" transform="rotate(2 376 190)" />
        <rect x="400" y="180" width="34" height="42" rx="3" fill="#F3E7C9" transform="rotate(-2 417 201)" />
        <line x1="314" y1="188" x2="344" y2="188" stroke="#C9A77E" strokeWidth="2" />
        <line x1="314" y1="196" x2="340" y2="196" stroke="#C9A77E" strokeWidth="2" />
        <line x1="314" y1="204" x2="342" y2="204" stroke="#C9A77E" strokeWidth="2" />
        <line x1="365" y1="186" x2="387" y2="186" stroke="#C9A77E" strokeWidth="2" />
        <line x1="365" y1="194" x2="383" y2="194" stroke="#C9A77E" strokeWidth="2" />
        <line x1="406" y1="190" x2="428" y2="190" stroke="#C9A77E" strokeWidth="2" />
        <line x1="406" y1="198" x2="426" y2="198" stroke="#C9A77E" strokeWidth="2" />
        <line x1="406" y1="206" x2="424" y2="206" stroke="#C9A77E" strokeWidth="2" />
        <circle cx="329" cy="181" r="2.6" fill="#D97F72" />
        <circle cx="376" cy="179" r="2.6" fill="#82946A" />
        <circle cx="417" cy="183" r="2.6" fill="#E99A40" />
      </g>

      {/* Sunbeams */}
      <polygon points="600,72 678,64 438,460 312,460" fill="url(#steps-beam)" />
      <polygon points="618,84 660,80 548,460 480,460" fill="url(#steps-beam)" opacity="0.7" />

      {/* Tree on the left */}
      <g>
        <path
          d="M20 438 C40 372 50 312 50 250 C50 184 70 132 92 96 L112 102 C92 144 80 190 80 250 C80 316 74 376 60 438 Z"
          fill="#8B623F"
          stroke="#5F4128"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M66 250 C96 230 124 218 156 204" fill="none" stroke="#7C5637" strokeWidth="9" strokeLinecap="round" />
        <path d="M58 164 C40 144 30 128 22 108" fill="none" stroke="#7C5637" strokeWidth="7" strokeLinecap="round" />
        <g fill="#5D8054">
          <circle cx="34" cy="96" r="66" />
          <circle cx="132" cy="82" r="60" />
          <circle cx="88" cy="50" r="52" />
          <circle cx="176" cy="118" r="44" />
          <circle cx="20" cy="156" r="46" />
        </g>
        <g fill="#7FA06A" opacity="0.92">
          <circle cx="70" cy="62" r="44" />
          <circle cx="142" cy="94" r="36" />
          <circle cx="34" cy="120" r="34" />
          <circle cx="102" cy="106" r="30" />
        </g>
        <g fill="#A3BE83" opacity="0.8">
          <circle cx="82" cy="44" r="18" />
          <circle cx="140" cy="76" r="16" />
        </g>
        {/* a few ripe tangerines in the tree */}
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

      {/* Staircase */}
      <g>
        <rect x="0" y="424" width="720" height="36" fill="#C7A279" />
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
            <rect x={step.x} y={step.y + step.h - 7} width={step.w} height="7" fill="#9C774F" opacity="0.18" />
          </g>
        ))}
        {/* soft dappled shadows */}
        <g fill="#8C6B49" opacity="0.14">
          <ellipse cx="182" cy="316" rx="66" ry="9" />
          <ellipse cx="560" cy="356" rx="52" ry="8" />
          <ellipse cx="238" cy="392" rx="70" ry="9" />
        </g>

        {/* Railing on the right */}
        <g stroke="#7A4E2B" strokeLinecap="round" fill="none">
          <line x1="612" y1="292" x2="666" y2="398" strokeWidth="7" />
          <line x1="618" y1="306" x2="618" y2="354" strokeWidth="5" />
          <line x1="636" y1="342" x2="636" y2="390" strokeWidth="5" />
          <line x1="654" y1="378" x2="654" y2="424" strokeWidth="5" />
          <line x1="610" y1="282" x2="610" y2="326" strokeWidth="7" />
          <circle cx="610" cy="274" r="8" fill="#E99A40" stroke="#9D5F30" strokeWidth="2.6" />
        </g>
      </g>

      {/* Potted plant on the bottom-left */}
      <g transform="translate(74 398)">
        <ellipse cx="0" cy="30" rx="30" ry="6" fill="rgba(60,35,18,0.16)" />
        {[-20, -8, 6, 18].map((angle, index) => (
          <ellipse
            key={index}
            cx="0"
            cy="-26"
            rx="9"
            ry="26"
            fill={index % 2 === 0 ? '#6F8C5E' : '#82946A'}
            transform={`rotate(${angle}) translate(0 -8)`}
          />
        ))}
        <path d="M-20 2 H20 L15 30 H-15 Z" fill="#C97835" stroke="#8A5228" strokeWidth="2.4" strokeLinejoin="round" />
        <rect x="-23" y="-4" width="46" height="10" rx="4" fill="#D98A45" stroke="#8A5228" strokeWidth="2.4" />
      </g>

      {/* Two people sitting on the steps */}
      <g>
        <ellipse cx="344" cy="388" rx="46" ry="8" fill="rgba(60,35,18,0.2)" />
        <ellipse cx="402" cy="390" rx="40" ry="8" fill="rgba(60,35,18,0.2)" />

        {/* Girl */}
        <g>
          {/* legs */}
          <path d="M318 320 L316 374" stroke="#6B4A3A" strokeWidth="13" strokeLinecap="round" />
          <path d="M340 320 L340 376" stroke="#6B4A3A" strokeWidth="13" strokeLinecap="round" />
          <ellipse cx="315" cy="381" rx="10" ry="5.5" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
          <ellipse cx="341" cy="383" rx="10" ry="5.5" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
          {/* torso / kurta */}
          <path d="M318 282 Q333 266 348 282 L357 326 Q334 335 310 326 Z" fill="#D97F72" stroke="#8F4A40" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M329 268 Q334 276 340 268" fill="none" stroke="#F7E3C8" strokeWidth="3" strokeLinecap="round" />
          {/* dupatta */}
          <path d="M320 280 C328 300 342 314 355 324" fill="none" stroke="#F7E3C8" strokeWidth="8" strokeLinecap="round" opacity="0.92" />
          <path d="M321 281 C300 300 300 336 312 362" fill="none" stroke="#F7E3C8" strokeWidth="7" strokeLinecap="round" opacity="0.82" />
          {/* left arm (viewer left) */}
          <path d="M318 288 Q303 302 307 316" fill="none" stroke="#C96E62" strokeWidth="12" strokeLinecap="round" />
          <path d="M307 316 Q318 327 332 329" fill="none" stroke="#F2C6A0" strokeWidth="8" strokeLinecap="round" />
          <circle cx="334" cy="329" r="5.5" fill="#F2C6A0" stroke="#8A5A3C" strokeWidth="1.6" />
          {/* right arm reaches toward him */}
          <path d="M347 288 Q359 300 361 312" fill="none" stroke="#C96E62" strokeWidth="12" strokeLinecap="round" />
          <path d={`M361 312 Q ${(361 + girlHand.x) / 2} ${(312 + girlHand.y) / 2 - 4} ${girlHand.x} ${girlHand.y}`} fill="none" stroke="#F2C6A0" strokeWidth="8" strokeLinecap="round" />
          {/* head */}
          <g transform={holding ? 'rotate(6 332 282)' : undefined}>
            <circle cx="310" cy="252" r="10" fill="#35251C" />
            <circle cx="332" cy="264" r="21" fill="#F4CBA6" stroke="#8A5A3C" strokeWidth="2.2" />
            <path d="M311 264 C308 245 321 236 334 238 C347 238 355 248 353 264 C344 252 322 251 311 264 Z" fill="#35251C" />
            <path d="M350 252 C357 262 356 276 350 286" fill="none" stroke="#35251C" strokeWidth="7" strokeLinecap="round" />
            {/* flower clip */}
            <circle cx="349" cy="244" r="6.5" fill="#E9A94F" stroke="#A9642C" strokeWidth="1.6" />
            <circle cx="349" cy="244" r="2.4" fill="#FFF1D8" />
            {/* face */}
            <path d="M323 264 Q327 260 331 264 M337 264 Q341 260 345 264" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
            <path d="M328 272 Q334 278 341 272" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="320" cy="271" rx="4.2" ry="2.5" fill="#D97F72" opacity="0.6" />
            <ellipse cx="347" cy="271" rx="4.2" ry="2.5" fill="#D97F72" opacity="0.6" />
          </g>
        </g>

        {/* Boy */}
        <g>
          {/* legs */}
          <path d="M394 320 L394 376" stroke="#3F5248" strokeWidth="14" strokeLinecap="round" />
          <path d="M418 320 L420 376" stroke="#3F5248" strokeWidth="14" strokeLinecap="round" />
          <ellipse cx="393" cy="383" rx="11" ry="6" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
          <ellipse cx="421" cy="383" rx="11" ry="6" fill="#F7E6D2" stroke="#795139" strokeWidth="2" />
          {/* torso / shirt */}
          <path d="M391 280 Q408 262 425 280 L431 326 Q409 335 387 326 Z" fill="#82946A" stroke="#566946" strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M399 270 L408 282 L417 270" fill="none" stroke="#F7E3C8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="408" y1="282" x2="408" y2="326" stroke="#566946" strokeWidth="2" opacity="0.7" />
          <rect x="414" y="298" width="11" height="10" rx="2.5" fill="none" stroke="#6C8060" strokeWidth="2" />
          {/* his left arm reaches toward her */}
          <path d="M392 288 Q379 300 377 312" fill="none" stroke="#6F8260" strokeWidth="12" strokeLinecap="round" />
          <path d={`M377 312 Q ${(377 + boyHand.x) / 2} ${(312 + boyHand.y) / 2 - 4} ${boyHand.x} ${boyHand.y}`} fill="none" stroke="#EFC8A6" strokeWidth="8" strokeLinecap="round" />
          {/* right arm resting */}
          <path d="M425 288 Q439 304 431 322" fill="none" stroke="#6F8260" strokeWidth="12" strokeLinecap="round" />
          <path d="M431 322 Q422 331 412 332" fill="none" stroke="#EFC8A6" strokeWidth="8" strokeLinecap="round" />
          <circle cx="410" cy="332" r="5.8" fill="#EFC8A6" stroke="#8A5A3C" strokeWidth="1.6" />
          {/* head */}
          <g transform={holding ? 'rotate(-6 406 280)' : undefined}>
            <circle cx="406" cy="260" r="21" fill="#EFC8A6" stroke="#8A5A3C" strokeWidth="2.2" />
            <path d="M385 260 C382 241 395 232 408 234 C422 235 431 246 428 262 C420 249 397 248 388 260 Z" fill="#2F2119" />
            <path d="M388 252 Q398 242 410 244" fill="none" stroke="#4B372B" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
            {/* face */}
            <circle cx="398" cy="260" r="2.4" fill="#3B2A20" />
            <circle cx="413" cy="260" r="2.4" fill="#3B2A20" />
            <path d="M400 270 Q406 275 413 270" fill="none" stroke="#3B2A20" strokeWidth="2.2" strokeLinecap="round" />
            <ellipse cx="393" cy="268" rx="4" ry="2.3" fill="#D97F72" opacity="0.5" />
            <ellipse cx="419" cy="268" rx="4" ry="2.3" fill="#D97F72" opacity="0.5" />
          </g>
        </g>

        {/* Hands together (or resting apart) */}
        <circle cx={girlHand.x} cy={girlHand.y} r="6" fill="#F2C6A0" stroke="#8A5A3C" strokeWidth="1.8" />
        <circle cx={boyHand.x} cy={boyHand.y} r="6.2" fill="#EFC8A6" stroke="#8A5A3C" strokeWidth="1.8" />

        {holding && (
          <>
            <g className="animate-gentle-bounce">
              <path d={heartPath(370, 226, 12)} fill="#D97F72" stroke="#8F4A40" strokeWidth="2.2" />
              <ellipse cx="365" cy="221" rx="3" ry="1.8" fill="#FFD7C9" opacity="0.8" transform="rotate(-24 365 221)" />
            </g>
            <path d={heartPath(371, 305, 5)} fill="#E99A40" opacity="0.9" />
            <g stroke="#8F4A40" strokeWidth="1.6" strokeLinecap="round" opacity="0.5">
              <line x1="337" y1="222" x2="337" y2="230" />
              <line x1="333" y1="226" x2="341" y2="226" />
              <line x1="403" y1="232" x2="403" y2="238" />
              <line x1="400" y1="235" x2="406" y2="235" />
            </g>
          </>
        )}
      </g>

      {/* Falling leaves */}
      <g fill="#C97835" opacity="0.8">
        <ellipse cx="228" cy="196" rx="7" ry="3.4" transform="rotate(28 228 196)" />
        <ellipse cx="266" cy="242" rx="6" ry="3" transform="rotate(-24 266 242)" />
        <ellipse cx="474" cy="242" rx="6" ry="3" transform="rotate(40 474 242)" />
        <ellipse cx="640" cy="176" rx="6" ry="3" transform="rotate(-18 640 176)" />
      </g>
    </svg>
  );
}

export default function StepsPage() {
  const { state, discoverEgg } = useProgress();
  const { playSfx } = useAudio();
  const [holding, setHolding] = useState(() => state.eggsFound.includes('hold-hands'));
  const [heartOpen, setHeartOpen] = useState(() => state.eggsFound.includes('steps-heart'));
  const [burst, setBurst] = useState(0);
  const [note, setNote] = useState(() =>
    state.eggsFound.includes('hold-hands')
      ? eggMessages['hold-hands']
      : 'Two people are sitting on the steps. Tap them and see what happens.',
  );

  const handleSit = () => {
    discoverEgg('hold-hands');
    setHolding(true);
    setBurst((value) => value + 1);
    setNote(eggMessages['hold-hands']);
    playSfx('hug');
  };

  const handleHeart = () => {
    discoverEgg('steps-heart');
    setHeartOpen(true);
    playSfx('heart');
  };

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="A quiet place in the afternoon light"
        title={stepsCopy.title}
        subtitle={stepsCopy.subtitle}
        glyph={<Glyph name="steps" className="h-10 w-10" />}
        accent="tangerine"
      >
        <Link to="/village" className="btn-secondary min-h-[44px] px-4 py-2 text-sm">
          ← Village map
        </Link>
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        {/* Illustrated scene */}
        <section className="paper-card overflow-hidden rounded-[1.75rem] p-3 shadow-card sm:p-4" aria-label="Those little steps">
          <div className="relative overflow-hidden rounded-[1.35rem] border border-brown/15">
            <StepsScene holding={holding} />

            {/* Two people — tap to make them hold hands */}
            <button
              type="button"
              onClick={handleSit}
              className="scene-button-hotspot absolute z-10 rounded-[46%] hover:bg-cream/10 focus-visible:bg-cream/20"
              style={{ left: '39%', top: '50%', width: '26%', height: '40%' }}
              aria-label={
                holding
                  ? 'The two of them are holding hands. Tap for another little heart.'
                  : 'Two people are sitting together on the steps. Tap them.'
              }
              title={holding ? 'Tap for another little heart 🤍' : 'Tap the two of them'}
            >
              <span className="sr-only">Tap the two people sitting together</span>
            </button>

            {/* Floating hearts when they hold hands */}
            {holding && burst > 0 && (
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={`${burst}-${index}`}
                    className="cafe-heart-pop absolute text-xl sm:text-2xl"
                    style={{
                      left: `${47 + index * 4}%`,
                      top: '46%',
                      animationDelay: `${index * 0.18}s`,
                    }}
                  >
                    {index % 2 === 0 ? '🤍' : '💗'}
                  </span>
                ))}
              </div>
            )}

            {/* Hidden heart near the staircase (Easter egg) */}
            <button
              type="button"
              onClick={handleHeart}
              className="scene-button-hotspot animate-soft-pulse absolute z-10 inline-flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream/70 bg-cream/65 p-2 shadow-lift backdrop-blur-[1px] hover:bg-cream active:scale-95"
              style={{ left: '84%', top: '86%' }}
              aria-label="A tiny heart resting near the bottom of the steps. Tap it."
              title="A tiny heart near the steps..."
            >
              <Glyph name="heart" className="h-8 w-8 drop-shadow-sm" />
              <span className="absolute -right-1 -top-1 text-xs" aria-hidden="true">✨</span>
            </button>
          </div>

          <div className="px-1 pb-1 pt-3 text-center">
            <p className="font-hand text-2xl leading-snug text-ink" role="status" aria-live="polite">
              {note}
            </p>
            <p className="mt-1 text-[11px] font-bold text-brown/75">
              Tap the two of them on the steps, and keep an eye out for something small and pink near the stairs.
            </p>
          </div>
        </section>

        {/* Reflection / secret */}
        <aside className="flex flex-col gap-4">
          <section className="paper-card rounded-[1.6rem] p-4 sm:p-5" aria-labelledby="steps-secret-title">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-burnt">
              {heartOpen ? 'A little secret on the steps' : 'Something to find'}
            </p>
            <h2 id="steps-secret-title" className="mt-1 font-display text-xl font-extrabold">
              {heartOpen ? 'You found the little heart.' : 'There is a tiny heart near the stairs.'}
            </h2>

            {heartOpen ? (
              <>
                <blockquote className="mt-3 rounded-2xl border-l-4 border-tangerine bg-[#FFF4E1] px-4 py-3 font-hand text-[1.7rem] leading-[1.2] text-ink">
                  “{stepsCopy.reveal}”
                </blockquote>
                <ul className="mt-3 space-y-2">
                  {stepsCopy.messages.map((line, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 rounded-2xl border border-brown/12 bg-cream/75 px-3.5 py-2.5"
                    >
                      <span className="mt-0.5 shrink-0 text-base" aria-hidden="true">
                        {index === 0 ? '🌤️' : index === 1 ? '🍊' : '🤍'}
                      </span>
                      <span className="font-hand text-[1.45rem] leading-[1.2] text-ink">{line}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs font-bold leading-relaxed text-brown/80">
                  You can sit here as long as you like. The afternoon light is not going anywhere.
                </p>
              </>
            ) : (
              <div className="mt-3">
                <div className="flex items-center justify-center rounded-2xl border border-dashed border-brown/25 bg-cream/70 px-4 py-6 text-center">
                  <div>
                    <span className="animate-gentle-bounce inline-block text-4xl" aria-hidden="true">
                      🤫
                    </span>
                    <p className="mt-2 text-xs font-bold leading-relaxed text-brown">
                      Somewhere near the bottom of the staircase, a tiny pink heart is waiting for a gentle tap.
                    </p>
                  </div>
                </div>
                <p className="mt-3 font-hand text-2xl leading-snug text-brown">
                  Some places become special quietly, before we even notice.
                </p>
              </div>
            )}
          </section>

          <section className="paper-card rounded-[1.6rem] p-4 sm:p-5">
            <h2 className="font-display text-lg font-extrabold">A note about this place</h2>
            <p className="mt-1.5 text-xs font-semibold leading-relaxed text-brown">
              This is a quiet, original illustration of the kind of afternoon that feels important later: warm
              light, a staircase, and the right person sitting beside you. Nothing more, nothing less. Just ours.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="chip px-2.5 py-1 text-[11px]">🌤️ Afternoon light</span>
              <span className="chip px-2.5 py-1 text-[11px]">🤫 2 little secrets</span>
              <span className="chip px-2.5 py-1 text-[11px]">💗 Hold hands</span>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

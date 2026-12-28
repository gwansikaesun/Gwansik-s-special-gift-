import { useEffect, useMemo, useRef, useState } from 'react';
import type { TreeState, TreeTheme } from '../types';
import { personalConfig } from '../config/personal';
import { getLetterById, letters } from '../config/letters';
import { getRewardUnlockText, isRewardUnlocked, rewards } from '../config/rewards';
import { useProgress } from '../context/ProgressContext';
import { useAudio } from '../context/AudioContext';
import { useToast } from '../context/ToastContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Glyph } from '../components/illustrations/Glyphs';
import { LetterReader } from '../features/letters/LetterReader';
import { toDateKey } from '../utils/date';
import {
  MAX_GROWTH,
  TREE_BUTTERFLIES,
  TREE_FLOWERS,
  TREE_HEART_LIMIT,
  TREE_STAGES,
  TREE_THEMES,
  getButterfly,
  getFlower,
  getTreeStage,
} from '../utils/tree';

const pick = <T,>(items: T[], fallback: T): T =>
  items.length > 0 ? items[Math.floor(Math.random() * items.length)] : fallback;

/* ───────────────────────────── Original tree illustration ───────────────────────────── */

const SKIES: Record<TreeTheme, [string, string, string, string, string, string]> = {
  // top, middle, bottom, far hill, near hill, ground
  countryside: ['#FFF3DC', '#FBE1BA', '#F6D6A8', '#C8D3AC', '#A9BD8A', '#8FAA78'],
  sunset: ['#F6B98F', '#F8D2AE', '#EFC59A', '#D59A80', '#B97B64', '#A9765C'],
  starry: ['#1F2D42', '#2C3E58', '#3E5069', '#445977', '#55698A', '#3E526B'],
  rainy: ['#A7B6B8', '#C4CEC7', '#DDE1D2', '#8FA58D', '#7B947C', '#6E8A6C'],
  blossom: ['#FBE5DF', '#F9D6C8', '#F5D9B4', '#D9C1A8', '#B7C49A', '#93AA7C'],
};

const TANGERINE_SPOTS = [
  [-58, -22],
  [48, -46],
  [12, 8],
  [-30, 34],
  [64, 6],
  [-72, 22],
  [22, -72],
  [-8, -54],
  [82, -34],
  [-44, -64],
  [40, 44],
  [-6, 56],
];

const BLOSSOM_SPOTS = [
  [-48, -30],
  [34, -48],
  [58, 4],
  [-22, 28],
  [-70, 8],
  [8, -64],
  [66, -44],
  [-34, -58],
];

const HEART_SPOTS = [
  [-84, 8, 20],
  [-62, 38, 26],
  [-30, 56, 22],
  [0, 66, 28],
  [30, 56, 22],
  [62, 38, 26],
  [84, 8, 20],
  [-48, -22, 16],
  [48, -22, 16],
  [0, -10, 18],
  [-72, 32, 18],
  [72, 32, 18],
];

function leafHeart(x: number, y: number, size: number): string {
  return `M ${x} ${y + size * 0.9} C ${x - size * 1.3} ${y + size * 0.05}, ${x - size} ${y - size * 0.9}, ${x} ${y - size * 0.25} C ${x + size} ${y - size * 0.9}, ${x + size * 1.3} ${y + size * 0.05}, ${x} ${y + size * 0.9} Z`;
}

function TreeScene({ tree, growth }: { tree: TreeState; growth: number }) {
  const theme = tree.theme;
  const sky = SKIES[theme];
  const g = 0.62 + 0.38 * Math.max(0, Math.min(1, growth / MAX_GROWTH));
  const stage = getTreeStage(growth);
  const showBlossoms = growth >= 50 && stage.key !== 'forever';
  const showFruit = growth >= 70;
  const ripe = tree.ripe;
  const fruitCount = showFruit ? Math.max(2, Math.min(11, 2 + Math.min(7, ripe) + (growth >= 90 ? 2 : 0))) : 0;
  const hasDecor = (id: string): boolean => tree.activeDecor.includes(id);

  const plantedSpots = useMemo(() => {
    const spots: Record<string, { x: number; y: number }[]> = {
      daisy: [
        { x: 178, y: 392 },
        { x: 438, y: 394 },
      ],
      rose: [
        { x: 150, y: 404 },
        { x: 465, y: 382 },
      ],
      sunflower: [
        { x: 212, y: 408 },
        { x: 398, y: 402 },
      ],
    };
    return spots;
  }, []);

  return (
    <svg
      viewBox="0 0 600 430"
      className="block h-auto w-full select-none"
      role="img"
      aria-label={`Illustrated tree in a ${theme} garden. Growth stage: ${stage.name}. ${tree.butterflies.length} butterflies, ${tree.flowers.length} kinds of flowers, ${tree.hearts} hanging hearts.`}
    >
      <defs>
        <linearGradient id="tree-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={sky[0]} />
          <stop offset="55%" stopColor={sky[1]} />
          <stop offset="100%" stopColor={sky[2]} />
        </linearGradient>
        <radialGradient id="tree-sun-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE8B0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#FFE8B0" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sky */}
      <rect width="600" height="430" fill="url(#tree-sky)" />

      {/* Theme atmosphere */}
      {theme === 'countryside' && (
        <>
          <circle cx="478" cy="76" r="88" fill="url(#tree-sun-glow)" />
          <circle cx="478" cy="76" r="28" fill="#FFE7A8" />
          <g fill="#FFFBF2" opacity="0.85">
            <ellipse cx="112" cy="78" rx="40" ry="16" />
            <ellipse cx="142" cy="68" rx="28" ry="18" />
            <ellipse cx="84" cy="86" rx="24" ry="12" />
            <ellipse cx="488" cy="146" rx="34" ry="13" opacity="0.7" />
          </g>
        </>
      )}
      {theme === 'sunset' && (
        <>
          <circle cx="466" cy="126" r="108" fill="url(#tree-sun-glow)" />
          <circle cx="466" cy="126" r="42" fill="#FFE4A6" />
          <g fill="#F8DCC2" opacity="0.65">
            <ellipse cx="128" cy="96" rx="54" ry="14" />
            <ellipse cx="486" cy="70" rx="42" ry="11" />
          </g>
        </>
      )}
      {theme === 'starry' && (
        <>
          {Array.from({ length: 34 }).map((_, index) => {
            const x = (index * 83 + 19) % 600;
            const y = (index * 37 + 11) % 210;
            return <circle key={index} cx={x} cy={y} r={index % 6 === 0 ? 2 : 1.2} fill="#FFF0D0" opacity={0.45 + (index % 4) * 0.14} />;
          })}
          <circle cx="480" cy="72" r="30" fill="#FFEFC2" />
          <circle cx="493" cy="64" r="26" fill="#263650" />
        </>
      )}
      {theme === 'rainy' && (
        <g>
          <g fill="#E9EEEA" opacity="0.85">
            <ellipse cx="120" cy="76" rx="66" ry="24" />
            <ellipse cx="168" cy="62" rx="42" ry="24" />
            <ellipse cx="452" cy="88" rx="72" ry="24" />
            <ellipse cx="506" cy="72" rx="42" ry="22" />
          </g>
          <g stroke="#F2F8F6" strokeWidth="2" strokeLinecap="round" opacity="0.5">
            {Array.from({ length: 30 }).map((_, index) => {
              const x = (index * 53 + 14) % 600;
              const y = 30 + ((index * 41) % 160);
              return <line key={index} x1={x} y1={y} x2={x - 8} y2={y + 20} />;
            })}
          </g>
        </g>
      )}
      {theme === 'blossom' && (
        <>
          <circle cx="480" cy="76" r="84" fill="url(#tree-sun-glow)" opacity="0.8" />
          <circle cx="480" cy="76" r="26" fill="#FFF0D8" />
          <g fill="#FFF1EC" opacity="0.85">
            <ellipse cx="118" cy="84" rx="42" ry="15" />
            <ellipse cx="150" cy="74" rx="28" ry="17" />
          </g>
          <g fill="#F3BDB5" opacity="0.75">
            {[
              [76, 132],
              [204, 102],
              [392, 120],
              [536, 164],
              [302, 84],
              [146, 192],
              [508, 240],
            ].map(([x, y], index) => (
              <ellipse key={index} cx={x} cy={y} rx="5" ry="3" transform={`rotate(${index * 31} ${x} ${y})`} />
            ))}
          </g>
        </>
      )}

      {/* Hills and ground */}
      <path d={`M0 318 Q120 270 260 306 Q420 262 600 312 L600 430 L0 430 Z`} fill={sky[3]} />
      <path d={`M0 352 Q160 312 320 344 Q470 312 600 346 L600 430 L0 430 Z`} fill={sky[4]} />
      <path d="M0 380 Q160 360 320 376 Q470 360 600 374 L600 430 L0 430 Z" fill={sky[5]} />

      {/* Picnic blanket decoration */}
      {hasDecor('decor-picnic') && (
        <g transform="translate(438 388) rotate(-5)">
          <ellipse cx="0" cy="8" rx="78" ry="24" fill="rgba(60,35,18,0.16)" />
          {Array.from({ length: 8 }).map((_, index) => {
            const col = index % 4;
            const row = Math.floor(index / 4);
            return (
              <rect
                key={index}
                x={-70 + col * 35}
                y={-20 + row * 20}
                width="35"
                height="20"
                rx="3"
                fill={(col + row) % 2 === 0 ? '#D6A19A' : '#F7E6D2'}
              />
            );
          })}
          <rect x="-72" y="-22" width="144" height="44" rx="7" fill="none" stroke="#9C6B63" strokeWidth="2.4" />
          <rect x="-22" y="-34" width="46" height="22" rx="6" fill="#C89A5C" stroke="#7A4E2B" strokeWidth="2.4" />
          <path d="M-22 -24 C-2 -32 20 -24 24 -24" fill="none" stroke="#7A4E2B" strokeWidth="2.4" />
          <circle cx="38" cy="-28" r="9" fill="#E99A40" stroke="#A9642C" strokeWidth="2.2" />
          <path d="M38 -37 C41 -42 47 -42 50 -40 C47 -36 42 -35 38 -37Z" fill="#6F8C5E" />
        </g>
      )}

      {/* Sunflower patch decoration */}
      {hasDecor('decor-sunflowers') && (
        <g>
          {[
            [52, 392, 0.95],
            [84, 400, 1.05],
            [118, 392, 0.92],
            [150, 402, 1],
          ].map(([x, y, scale], index) => (
            <g key={index} transform={`translate(${x} ${y}) scale(${scale})`}>
              <line x1="0" y1="0" x2="0" y2="-34" stroke="#4E6E44" strokeWidth="4" strokeLinecap="round" />
              <ellipse cx="9" cy="-16" rx="10" ry="5" fill="#6F8C5E" transform="rotate(-24 9 -16)" />
              {Array.from({ length: 8 }).map((_, petal) => (
                <ellipse
                  key={petal}
                  cx="0"
                  cy="-16"
                  rx="5"
                  ry="14"
                  fill="#E9B94F"
                  transform={`translate(0 -34) rotate(${petal * 45}) translate(0 -10)`}
                />
              ))}
              <circle cx="0" cy="-49" r="9" fill="#7A4E2B" />
              <circle cx="-3" cy="-50" r="1.4" fill="#FFF1DC" />
              <circle cx="3" cy="-50" r="1.4" fill="#FFF1DC" />
            </g>
          ))}
        </g>
      )}

      {/* Planted flowers */}
      {TREE_FLOWERS.map((flower) => {
        if (!tree.flowers.includes(flower.id)) return null;
        const spots = plantedSpots[flower.id] ?? [];
        return (
          <g key={flower.id}>
            {spots.map((spot, index) => (
              <g key={index} transform={`translate(${spot.x} ${spot.y})`}>
                <line x1="0" y1="0" x2="0" y2="-28" stroke="#4E6E44" strokeWidth="3.6" strokeLinecap="round" />
                <ellipse cx="8" cy="-12" rx="9" ry="4" fill="#6F8C5E" transform="rotate(-26 8 -12)" />
                <ellipse cx="-8" cy="-18" rx="8" ry="4" fill="#6F8C5E" transform="rotate(24 -8 -18)" />
                {Array.from({ length: flower.id === 'sunflower' ? 9 : 6 }).map((_, petal) => {
                  const count = flower.id === 'sunflower' ? 9 : 6;
                  return (
                    <ellipse
                      key={petal}
                      cx="0"
                      cy="-34"
                      rx={flower.id === 'sunflower' ? 4.5 : 5.5}
                      ry={flower.id === 'sunflower' ? 10 : 9}
                      fill={flower.color}
                      stroke="#B58A5A"
                      strokeWidth="1.2"
                      transform={`translate(0 -28) rotate(${(petal * 360) / count}) translate(0 -6)`}
                    />
                  );
                })}
                <circle cx="0" cy="-34" r={flower.id === 'sunflower' ? 7.5 : 6} fill={flower.id === 'rose' ? '#D98F7D' : '#B98552'} />
              </g>
            ))}
          </g>
        );
      })}

      {/* Tree shadow */}
      <ellipse cx="302" cy="374" rx={64 + 42 * g} ry="14" fill="rgba(50,35,20,0.18)" />

      {/* Trunk and branches */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d={`M${286 - 4 * g} 370 C ${290 - 2 * g} 336, ${290 - 2 * g} 300, ${292 - 2 * g} 250 L ${312 + 2 * g} 250 C ${312 + 2 * g} 300, ${314 + 2 * g} 336, ${318 + 4 * g} 370 Z`}
          fill="#8B623F"
          stroke="#5F4128"
          strokeWidth="3"
        />
        <path d="M296 286 C272 262 250 250 226 236" fill="none" stroke="#7C5637" strokeWidth={10 + 4 * g} />
        <path d="M306 270 C334 244 360 232 386 218" fill="none" stroke="#7C5637" strokeWidth={10 + 4 * g} />
        <path d="M296 318 C286 302 278 292 268 284" fill="none" stroke="#7C5637" strokeWidth="7" />
        <path d="M292 300 C285 320 280 340 276 354" fill="none" stroke="#9A6E47" strokeWidth="3" opacity="0.5" />
      </g>

      {/* Canopy */}
      <g transform={`translate(300 232) scale(${g}) translate(-300 -232)`}>
        <g fill="#4E7B52">
          <circle cx="226" cy="206" r="68" />
          <circle cx="374" cy="200" r="72" />
          <circle cx="300" cy="176" r="98" />
          <circle cx="256" cy="246" r="52" />
          <circle cx="346" cy="242" r="54" />
        </g>
        <g fill="#6C9A62">
          <circle cx="248" cy="188" r="66" />
          <circle cx="352" cy="186" r="66" />
          <circle cx="300" cy="148" r="72" />
          <circle cx="300" cy="222" r="76" />
        </g>
        <g fill="#8DB676" opacity="0.9">
          <circle cx="262" cy="148" r="34" />
          <circle cx="336" cy="136" r="32" />
          <circle cx="242" cy="208" r="28" />
          <circle cx="362" cy="214" r="26" />
          <circle cx="296" cy="184" r="36" />
        </g>
        <g fill="#A7CB8C" opacity="0.7">
          <circle cx="278" cy="128" r="16" />
          <circle cx="334" cy="160" r="14" />
          <circle cx="232" cy="188" r="12" />
        </g>

        {/* Blossoms on the blossom stage */}
        {showBlossoms &&
          BLOSSOM_SPOTS.map(([dx, dy], index) => (
            <g key={index} transform={`translate(${300 + dx} ${232 + dy})`}>
              {Array.from({ length: 5 }).map((_, petal) => (
                <circle
                  key={petal}
                  cx={Math.cos((petal / 5) * Math.PI * 2) * 6}
                  cy={Math.sin((petal / 5) * Math.PI * 2) * 6}
                  r="4.6"
                  fill={index % 3 === 0 ? '#F6D7DA' : '#FFF1EC'}
                  stroke="#D6A19A"
                  strokeWidth="1"
                />
              ))}
              <circle r="3.4" fill="#F4C66E" />
            </g>
          ))}

        {/* Ripe tangerines */}
        {showFruit &&
          TANGERINE_SPOTS.slice(0, fruitCount).map(([dx, dy], index) => (
            <g key={index} transform={`translate(${300 + dx} ${232 + dy})`}>
              <circle r="11" fill="#E99A40" stroke="#A9642C" strokeWidth="2.4" />
              <ellipse cx="-3.5" cy="-4" rx="3.6" ry="2" fill="#FFD58F" opacity="0.85" transform="rotate(-24 -3.5 -4)" />
              <path d="M2 -10 C5 -15 11 -15 14 -12 C10 -8 5 -8 2 -10Z" fill="#5F8254" />
              <circle cx="-3" cy="1" r="1.3" fill="#4A2E1F" />
              <circle cx="4" cy="1" r="1.3" fill="#4A2E1F" />
              <path d="M-1.5 4 Q0.5 6.2 2.5 4" fill="none" stroke="#4A2E1F" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          ))}
      </g>

      {/* Hanging heart garland decoration */}
      {hasDecor('decor-garland') && (
        <g>
          <path d={`M ${300 - 84 * g} 250 Q 300 ${300 + 8 * g} ${300 + 84 * g} 250`} fill="none" stroke="#795139" strokeWidth="2" opacity="0.7" />
          {[-62, -31, 0, 31, 62].map((dx, index) => {
            const x = 300 + dx * g;
            const y = 250 + (1 - (dx * dx) / (84 * 84)) * (50 + 8 * g) + 6;
            return <path key={index} d={leafHeart(x, y, 8)} fill="#D97F72" stroke="#A9554D" strokeWidth="1.4" />;
          })}
        </g>
      )}

      {/* Warm lantern string decoration */}
      {hasDecor('decor-lanterns') && (
        <g>
          <path d="M 86 54 Q 300 126 514 50" fill="none" stroke="#6F4A30" strokeWidth="2.4" />
          {[130, 206, 300, 394, 470].map((x, index) => {
            const t = x / 600;
            const y = (1 - t) * (1 - t) * 54 + 2 * (1 - t) * t * 126 + t * t * 50 + 6;
            return (
              <g key={index} transform={`translate(${x} ${y})`}>
                <circle cx="0" cy="12" r="20" fill="#FFD98A" opacity="0.32" />
                <line x1="0" y1="0" x2="0" y2="4" stroke="#6F4A30" strokeWidth="2" />
                <rect x="-9" y="4" width="18" height="20" rx="7" fill={index % 2 === 0 ? '#E99A40' : '#F0B760'} stroke="#9D5F30" strokeWidth="2" />
                <line x1="-9" y1="10" x2="9" y2="10" stroke="#FFE3A8" strokeWidth="1.6" opacity="0.8" />
                <line x1="0" y1="24" x2="0" y2="30" stroke="#9D5F30" strokeWidth="2" strokeLinecap="round" />
              </g>
            );
          })}
        </g>
      )}

      {/* Little hanging hearts */}
      {HEART_SPOTS.slice(0, Math.min(TREE_HEART_LIMIT, tree.hearts)).map(([dx, dy, drop], index) => {
        const x = 300 + dx * g;
        const y = 232 + dy * g;
        const dropLength = 12 + (drop % 12);
        return (
          <g key={index}>
            <line x1={x} y1={y} x2={x} y2={y + dropLength} stroke="#795139" strokeWidth="1.6" opacity="0.75" />
            <path d={leafHeart(x, y + dropLength + 6, 7.5)} fill={index % 3 === 0 ? '#E99A40' : '#D97F72'} stroke="#8F4A40" strokeWidth="1.4" />
          </g>
        );
      })}

      {/* Butterflies */}
      {TREE_BUTTERFLIES.map((butterfly, index) => {
        if (!tree.butterflies.includes(butterfly.id)) return null;
        const spot = [
          [138, 226, -14],
          [468, 186, 12],
          [418, 104, -8],
        ][index] ?? [160, 160, 0];
        return (
          <g
            key={butterfly.id}
            className="animate-gentle-bounce"
            style={{ animationDelay: `${index * 0.7}s` }}
            transform={`translate(${spot[0]} ${spot[1]}) rotate(${spot[2]})`}
          >
            <ellipse cx="-9" cy="-3" rx="11" ry="8" fill={butterfly.color} stroke={butterfly.accent} strokeWidth="2" transform="rotate(-18 -9 -3)" />
            <ellipse cx="9" cy="-3" rx="11" ry="8" fill={butterfly.color} stroke={butterfly.accent} strokeWidth="2" transform="rotate(18 9 -3)" />
            <ellipse cx="-7" cy="7" rx="8" ry="6" fill={butterfly.accent} stroke={butterfly.color} strokeWidth="2" />
            <ellipse cx="7" cy="7" rx="8" ry="6" fill={butterfly.accent} stroke={butterfly.color} strokeWidth="2" />
            <ellipse cx="0" cy="2" rx="2.4" ry="9" fill="#795139" />
            <path d="M0 -7 C-4 -14 -8 -15 -10 -15 M0 -7 C4 -14 8 -15 10 -15" fill="none" stroke="#795139" strokeWidth="1.6" strokeLinecap="round" />
          </g>
        );
      })}

      {/* Tiny grass tufts */}
      <g stroke={theme === 'starry' ? '#5C7490' : '#5F8254'} strokeWidth="2.2" strokeLinecap="round" opacity="0.8">
        {[96, 254, 342, 520, 562].map((x, index) => (
          <g key={x}>
            <line x1={x} y1={414} x2={x - 5} y2={404 - (index % 2) * 3} />
            <line x1={x + 2} y1={414} x2={x + 4} y2={402 + (index % 2) * 2} />
            <line x1={x + 4} y1={414} x2={x + 10} y2={406} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/* ───────────────────────────── Page ───────────────────────────── */

export default function TreePage() {
  const {
    state,
    visitTree,
    waterTree,
    harvestTree,
    toggleFlower,
    addTreeHeart,
    setTreeTheme,
    toggleGardenDecor,
    discoverEgg,
    openLetter,
  } = useProgress();
  const { playSfx } = useAudio();
  const { addToast } = useToast();
  const tree = state.tree;
  const growth = tree.growth;
  const stage = getTreeStage(growth);
  const today = toDateKey();
  const wateredToday = tree.lastWatered === today;
  const treeMessages = personalConfig.messages;
  const [note, setNote] = useState<string>('Our little tree is happy to see you. 🤍');
  const [readingLetterId, setReadingLetterId] = useState<string | null>(null);
  const visitedRef = useRef(false);

  // A gentle welcome when she comes back, especially after a few days away.
  useEffect(() => {
    if (visitedRef.current) return;
    visitedRef.current = true;
    const result = visitTree();
    if (result.welcomeBack) {
      const base = pick(treeMessages.treeWelcome, 'Welcome back. Our little tree kept your seat warm. 🤍');
      const extra = result.bonusTangerines > 0 ? ` ${result.bonusTangerines} extra ripe tangerines are waiting for you.` : '';
      setNote(`${base}${extra}`);
      addToast(`${base}${extra}`, { tone: 'love', duration: 6200 });
    } else if (result.daysAway > 0) {
      setNote('Our little tree is glad you are here. She kept your seat warm. 🤍');
    }
    // visitTree is stable; run only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleWater = () => {
    const result = waterTree();
    if (result.watered) {
      const base = pick(treeMessages.treeWatered, 'A little water, a little love. Our tree is growing.');
      const butterflyNames = result.newButterflies
        .map((id) => getButterfly(id)?.name)
        .filter((name): name is string => Boolean(name));
      const extra = butterflyNames.length > 0 ? ` A ${butterflyNames.join(' and ')} came to say hello! 🦋` : '';
      setNote(`${base}${extra} +${result.lovePointsEarned} Love Points`);
      playSfx('pour');
    } else {
      setNote(pick(treeMessages.treeAlreadyWatered, 'She has had her drink today. She is happily soaking up the sun.'));
      playSfx('soft');
    }
  };

  const handleHarvest = () => {
    const result = harvestTree();
    if (result.harvested > 0) {
      const base = pick(treeMessages.treeHarvest, 'Fresh tangerines, picked with love.');
      setNote(`${base} You collected ${result.harvested} ${result.harvested === 1 ? 'tangerine' : 'tangerines'} (+${result.lovePointsEarned} Love Points).`);
      playSfx('golden');
    } else {
      setNote('No ripe tangerines just now. She will grow more for you soon. No rush at all. 🤍');
      playSfx('soft');
    }
  };

  const handleHeart = () => {
    const added = addTreeHeart();
    if (added) {
      setNote(`A little heart is hanging on our tree (${tree.hearts + 1} of ${TREE_HEART_LIMIT}). It will swing whenever you visit. 🤍`);
      playSfx('heart');
    } else {
      setNote('Every branch already has its little heart. Our tree is full of them. 🤍');
      playSfx('soft');
    }
  };

  const handleFlower = (flowerId: string) => {
    const flower = getFlower(flowerId);
    if (!flower) return;
    const planted = tree.flowers.includes(flowerId);
    const changed = toggleFlower(flowerId);
    if (changed) {
      setNote(planted ? `Picked up the ${flower.name.toLowerCase()}. They will wait for you in the garden shed.` : `${flower.name} planted around our tree. 🌼`);
      playSfx('page');
    } else {
      setNote(`${flower.name} can be planted once our tree reaches ${flower.minGrowth}% growth. She is growing steadily. 🤍`);
      playSfx('soft');
    }
  };

  const handleTheme = (theme: TreeTheme) => {
    setTreeTheme(theme);
    playSfx('click');
    const option = TREE_THEMES.find((item) => item.id === theme);
    if (option) setNote(`Garden theme changed to ${option.label}. ${option.description}`);
  };

  const handleDecor = (decorId: string) => {
    const reward = rewards.find((item) => item.id === decorId);
    const changed = toggleGardenDecor(decorId);
    if (changed && reward) {
      const nowOn = !tree.activeDecor.includes(decorId);
      setNote(nowOn ? `${reward.title} is now part of our garden. ${reward.description}` : `${reward.title} was put away for now.`);
      playSfx('soft');
    }
  };

  const handleEnvelope = () => {
    const letter = getLetterById('to-my-ae-sun');
    if (!letter) return;
    discoverEggAndOpen(letter.id);
  };

  const discoverEggAndOpen = (letterId: string) => {
    discoverEgg('tree-envelope');
    openLetter(letterId);
    playSfx('magic');
    setReadingLetterId(letterId);
  };

  const readingLetter = readingLetterId ? letters.find((letter) => letter.id === readingLetterId) ?? null : null;
  const decorations = rewards.filter((reward) => reward.type === 'decoration');
  const nextStage = TREE_STAGES.find((item) => item.min > growth) ?? null;
  const nextButterfly = TREE_BUTTERFLIES.find((item) => !tree.butterflies.includes(item.id)) ?? null;

  return (
    <div className="section-shell pb-8 pt-6 sm:pt-9">
      <PageHeader
        eyebrow="Growing slowly, never in a hurry"
        title="Our Little Tree"
        subtitle="Water her, hang a little heart, plant flowers and change the view around her. She never wilts and never asks you to hurry. Our little tree will always be here, waiting for you."
        glyph={<Glyph name="garden" className="h-10 w-10" />}
        accent="olive"
      >
        <span className="chip px-3 py-2 text-sm">
          <Glyph name="heart" className="h-4 w-4" /> {state.lovePoints} Love Points
        </span>
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        {/* Tree scene */}
        <section className="paper-card overflow-hidden rounded-[1.75rem] p-3 shadow-card sm:p-4" aria-label="Our little tree">
          <div className="flex flex-wrap items-end justify-between gap-2 px-1 pb-2">
            <div>
              <p className="font-hand text-xl leading-none text-burnt">Stage {TREE_STAGES.findIndex((item) => item.key === stage.key) + 1} of {TREE_STAGES.length}</p>
              <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight">{stage.name}</h2>
              <p className="text-xs font-semibold text-brown">{stage.blurb}</p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="chip px-2.5 py-1 text-[11px]">🍊 Ripe: {tree.ripe}</span>
              <span className="chip px-2.5 py-1 text-[11px]">🦋 {tree.butterflies.length}</span>
              <span className="chip px-2.5 py-1 text-[11px]">💗 {tree.hearts}</span>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[1.35rem] border border-brown/15">
            <TreeScene tree={tree} growth={growth} />
            {/* Hidden envelope under the tree (Easter egg) */}
            <button
              type="button"
              onClick={handleEnvelope}
              className="scene-button-hotspot absolute bottom-[7%] left-[17%] z-10 inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-cream/70 bg-cream/70 p-2 shadow-lift backdrop-blur-[1px] transition hover:bg-cream active:scale-95"
              aria-label="A little sealed envelope tucked beneath the branches. Open it."
              title="What is this tucked under the tree?"
            >
              <Glyph name="letter" className="h-10 w-10 drop-shadow-sm" />
              <span className="absolute -right-1.5 -top-1.5 text-sm" aria-hidden="true">✨</span>
            </button>
          </div>

          <div className="px-1 pb-1 pt-3">
            <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-brown">
              <span>Tiny sprout</span>
              <span>Growth {growth}%</span>
              <span>Forever tree</span>
            </div>
            <div
              className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-brown/10"
              role="progressbar"
              aria-label="Tree growth"
              aria-valuemin={0}
              aria-valuemax={MAX_GROWTH}
              aria-valuenow={growth}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-olive via-tangerine to-burnt transition-[width] duration-700"
                style={{ width: `${Math.max(3, growth)}%` }}
              />
            </div>
            <p className="mt-2 text-center font-hand text-2xl leading-snug text-ink">
              Our little tree will always be here, waiting for you.
            </p>
            <p className="mt-1 text-center text-[11px] font-bold text-brown/80">
              {nextStage ? `Next stage around ${nextStage.min}% growth: ${nextStage.name}.` : 'She has reached her forever stage. She will keep blooming for you.'}
            </p>
          </div>
        </section>

        {/* Care actions */}
        <aside className="flex flex-col gap-4">
          <section className="paper-card rounded-[1.6rem] p-4 sm:p-5" aria-labelledby="tree-care-title">
            <h2 id="tree-care-title" className="font-display text-xl font-extrabold">A little care for her</h2>
            <p className="mt-1 text-xs font-semibold leading-relaxed text-brown">
              Come by whenever you like. Watering once a day helps her grow; everything else can be done any time.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              <button type="button" onClick={handleWater} className="btn-primary w-full">
                {wateredToday ? 'Water our tree again 💧' : 'Water our tree 💧'}
                <span className="text-xs font-bold opacity-80">once a day</span>
              </button>
              <button type="button" onClick={handleHarvest} className="btn-secondary w-full">
                Collect ripe tangerines 🍊
                <span className="text-xs font-bold opacity-80">({tree.ripe} ready)</span>
              </button>
              <button type="button" onClick={handleHeart} className="btn-secondary w-full">
                Hang a little heart 💗
                <span className="text-xs font-bold opacity-80">({tree.hearts}/{TREE_HEART_LIMIT})</span>
              </button>
            </div>
            <div className="mt-3 rounded-2xl border border-brown/15 bg-cream/75 px-4 py-3" role="status" aria-live="polite">
              <p className="font-hand text-xl leading-snug text-ink">{note}</p>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-1.5 text-center text-[11px] font-extrabold text-brown">
              <div className="rounded-xl border border-brown/10 bg-cream/70 px-1 py-1.5">
                <dt className="text-[9px] uppercase tracking-wider text-brown/70">Watered</dt>
                <dd className="mt-0.5 text-sm text-ink">{tree.waterCount}</dd>
              </div>
              <div className="rounded-xl border border-brown/10 bg-cream/70 px-1 py-1.5">
                <dt className="text-[9px] uppercase tracking-wider text-brown/70">Tangerines</dt>
                <dd className="mt-0.5 text-sm text-ink">{tree.fruitsCollected}</dd>
              </div>
              <div className="rounded-xl border border-brown/10 bg-cream/70 px-1 py-1.5">
                <dt className="text-[9px] uppercase tracking-wider text-brown/70">Harvests</dt>
                <dd className="mt-0.5 text-sm text-ink">{tree.harvestCount}</dd>
              </div>
            </dl>
            <p className="mt-2.5 text-[11px] font-semibold leading-snug text-brown/80">
              {wateredToday
                ? 'She has had her drink today. She is happily soaking up the sun.'
                : nextButterfly
                  ? `At ${nextButterfly.minGrowth}% growth, a ${nextButterfly.name} will visit our garden.`
                  : 'Every butterfly already visits our garden. 🦋'}
            </p>
          </section>
        </aside>
      </div>

      {/* Themes, flowers and decorations */}
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <section className="paper-card rounded-[1.6rem] p-4" aria-labelledby="tree-theme-title">
          <h2 id="tree-theme-title" className="font-display text-lg font-extrabold">Garden theme</h2>
          <p className="mt-1 text-xs font-semibold text-brown">Change the view around our tree whenever you like.</p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {TREE_THEMES.map((option) => {
              const active = tree.theme === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => handleTheme(option.id)}
                  className={`flex min-h-[48px] items-center gap-2.5 rounded-2xl border-2 px-3 py-2 text-left text-xs transition active:scale-[0.99] ${
                    active
                      ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft'
                      : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50'
                  }`}
                >
                  <span className="text-lg" aria-hidden="true">{option.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-extrabold text-ink">{option.label}</span>
                    <span className="block text-[10px] font-semibold leading-snug text-brown/80">{option.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="paper-card rounded-[1.6rem] p-4" aria-labelledby="tree-flowers-title">
          <h2 id="tree-flowers-title" className="font-display text-lg font-extrabold">Plant flowers</h2>
          <p className="mt-1 text-xs font-semibold text-brown">Little blossoms for the ground around her.</p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {TREE_FLOWERS.map((flower) => {
              const planted = tree.flowers.includes(flower.id);
              const locked = growth < flower.minGrowth;
              return (
                <button
                  key={flower.id}
                  type="button"
                  aria-pressed={planted}
                  disabled={locked}
                  onClick={() => handleFlower(flower.id)}
                  className={`flex min-h-[48px] items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left text-xs transition ${
                    locked
                      ? 'cursor-not-allowed border-brown/10 bg-cream/40 text-brown/55'
                      : planted
                        ? 'border-olive/60 bg-[#EEF3E7] text-ink shadow-soft active:scale-[0.99]'
                        : 'border-brown/15 bg-cream/70 text-brown hover:border-olive/50 active:scale-[0.99]'
                  }`}
                >
                  <span className="flex items-center gap-2 font-extrabold">
                    <span className="text-lg" aria-hidden="true">{flower.icon}</span>
                    {flower.name}
                  </span>
                  <span className="text-[10px] font-extrabold leading-tight text-brown/80">
                    {locked ? `Needs ${flower.minGrowth}% growth` : planted ? 'Planted ✓' : 'Plant'}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] font-semibold leading-relaxed text-brown/80">
            Tap a planted flower again to pick it up. Nothing is lost; you can replant it any time.
          </p>
          <p className="mt-2 rounded-2xl border border-brown/10 bg-cream/70 px-3 py-2 text-[11px] font-bold leading-snug text-brown">
            Butterflies move in on their own as she grows: sky at 25%, golden at 50%, rose at 75%.
          </p>
        </section>

        <section className="paper-card rounded-[1.6rem] p-4" aria-labelledby="tree-decor-title">
          <h2 id="tree-decor-title" className="font-display text-lg font-extrabold">Garden decorations</h2>
          <p className="mt-1 text-xs font-semibold text-brown">
            Earned with Love Points and achievements in our little world.
          </p>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {decorations.map((reward) => {
              const unlocked = isRewardUnlocked(reward, state);
              const active = tree.activeDecor.includes(reward.id);
              const hint = unlocked ? 'Tap to place or put away' : getRewardUnlockText(reward);
              return (
                <button
                  key={reward.id}
                  type="button"
                  aria-pressed={active}
                  disabled={!unlocked}
                  onClick={() => handleDecor(reward.id)}
                  title={hint}
                  className={`flex min-h-[52px] items-start justify-between gap-2 rounded-2xl border-2 px-3 py-2 text-left transition ${
                    !unlocked
                      ? 'cursor-not-allowed border-brown/10 bg-cream/40 text-brown/60'
                      : active
                        ? 'border-tangerine bg-[#FFF0D4] text-ink shadow-soft active:scale-[0.99]'
                        : 'border-brown/15 bg-cream/70 text-brown hover:border-tangerine/50 active:scale-[0.99]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 text-xs font-extrabold text-ink">
                      <span className="text-base" aria-hidden="true">{reward.icon}</span>
                      {reward.title}
                    </span>
                    <span className="mt-0.5 block text-[10px] font-semibold leading-snug text-brown/80">
                      {unlocked ? reward.description : getRewardUnlockText(reward)}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full bg-cream/90 px-2 py-0.5 text-[10px] font-extrabold text-brown">
                    {!unlocked ? '🔒' : active ? 'On tree ✓' : 'Place'}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 text-[11px] font-semibold leading-relaxed text-brown/80">
            More decorations unlock as you play. They live in your garden permanently once earned.
          </p>
        </section>
      </div>

      {readingLetter && <LetterReader letter={readingLetter} onClose={() => setReadingLetterId(null)} />}
    </div>
  );
}

/* Original vector artwork for Our Royal Café: fictional customers and cups. */

import type { CupId, DrinkId } from '../../types';
import type { CustomerAvatarKind } from './logic';

export type AvatarMood = 'idle' | 'happy' | 'neutral' | 'sad';

interface AvatarLook {
  skin: string;
  hair: string;
  shirt: string;
  accent: string;
}

const LOOKS: Record<CustomerAvatarKind, AvatarLook> = {
  krishna: { skin: '#E6B28B', hair: '#3D2A22', shirt: '#E99A40', accent: '#F6D8A8' },
  ananya: { skin: '#F1C7A4', hair: '#2F2622', shirt: '#D6A19A', accent: '#F8E4DC' },
  meera: { skin: '#E9C2A2', hair: '#6B4A3A', shirt: '#82946A', accent: '#E7EEDD' },
  kavin: { skin: '#D9A47C', hair: '#2B211C', shirt: '#45634A', accent: '#DDEADF' },
  diya: { skin: '#F0C6A6', hair: '#35261F', shirt: '#C97835', accent: '#F8E3CE' },
  ravi: { skin: '#C9946D', hair: '#241C18', shirt: '#5F7F95', accent: '#E1EBF1' },
  nila: { skin: '#EAC3A4', hair: '#3A2B24', shirt: '#B98552', accent: '#F5E6D2' },
  vihaan: { skin: '#DCA982', hair: '#2D211D', shirt: '#6F8760', accent: '#E6EEDD' },
  thara: { skin: '#E6B691', hair: '#4B2F27', shirt: '#D98F7D', accent: '#F9E1DA' },
};

function Hair({ kind, hair }: { kind: CustomerAvatarKind; hair: string }) {
  switch (kind) {
    case 'krishna':
      return (
        <g fill={hair}>
          <path d="M27 43 C26 27 36 20 49 21 C63 21 71 29 69 44 C65 35 58 31 50 31 C42 31 34 35 27 43Z" />
          <path d="M45 24 C49 20 55 19 59 22 C55 25 50 26 45 24Z" fill="#4E372D" />
        </g>
      );
    case 'ananya':
      return (
        <g fill={hair}>
          <path d="M24 48 C22 28 33 19 48 19 C64 19 74 29 72 48 L75 76 C69 79 65 72 65 62 L64 42 C56 37 42 35 31 43 L30 64 C29 74 25 79 20 76Z" />
        </g>
      );
    case 'meera':
      return (
        <g fill={hair}>
          <circle cx="48" cy="15" r="10" />
          <path d="M28 44 C27 28 37 21 48 21 C60 21 69 29 68 44 C62 36 56 33 48 33 C40 33 34 37 28 44Z" />
          <path d="M66 34 C73 38 73 47 68 51" fill="none" stroke={hair} strokeWidth="5" strokeLinecap="round" />
        </g>
      );
    case 'kavin':
      return (
        <g fill={hair}>
          <path d="M28 42 C26 28 36 19 48 20 C61 19 71 28 68 43 C64 36 58 32 51 30 L54 25 L44 29 L46 24 L36 32 C33 35 30 38 28 42Z" />
        </g>
      );
    case 'diya':
      return (
        <g>
          <path d="M25 46 C24 30 35 21 48 21 C61 21 72 30 71 46 L72 56 C65 62 62 55 62 48 C55 44 40 44 32 48 C31 56 29 62 23 56Z" fill={hair} />
          <ellipse cx="48" cy="22" rx="22" ry="7" fill="#B85D54" transform="rotate(-8 48 22)" />
          <circle cx="59" cy="14" r="4" fill="#B85D54" />
        </g>
      );
    case 'ravi':
      return (
        <g fill={hair}>
          <path d="M28 41 C27 27 37 20 49 20 C61 20 70 28 68 41 C65 35 60 33 54 32 C49 36 37 36 32 34 C30 36 29 38 28 41Z" />
        </g>
      );
    case 'nila':
      return (
        <g fill={hair}>
          <path d="M25 46 C23 28 34 20 48 20 C62 20 73 29 71 46 L70 70 C66 72 63 67 63 60 L63 43 C55 38 40 38 32 43 L32 60 C32 67 30 72 26 70Z" />
          <path d="M67 55 C75 60 75 72 69 80" fill="none" stroke={hair} strokeWidth="8" strokeLinecap="round" />
        </g>
      );
    case 'vihaan':
      return (
        <g fill={hair}>
          {[
            [33, 31],
            [41, 24],
            [50, 22],
            [59, 25],
            [66, 32],
            [31, 40],
            [68, 41],
            [48, 29],
            [58, 33],
          ].map(([cx, cy], index) => (
            <circle key={index} cx={cx} cy={cy} r={index < 5 ? 7.5 : 6.5} />
          ))}
        </g>
      );
    case 'thara':
      return (
        <g fill={hair}>
          <path d="M27 44 C26 28 36 20 48 20 C61 20 70 29 68 44 C62 36 55 33 46 33 C39 33 33 37 27 44Z" />
          <path d="M66 32 C78 36 82 50 76 64 C74 55 70 49 63 46Z" />
          <circle cx="67" cy="31" r="4" fill="#E99A40" />
        </g>
      );
    default:
      return null;
  }
}

function Accessory({ kind }: { kind: CustomerAvatarKind }) {
  switch (kind) {
    case 'ananya':
      return (
        <g fill="none" stroke="#5B3B2C" strokeWidth="2.2">
          <circle cx="40" cy="48" r="7.5" fill="rgba(255,255,255,0.22)" />
          <circle cx="57" cy="48" r="7.5" fill="rgba(255,255,255,0.22)" />
          <path d="M47.5 48 Q48.5 46 49.5 48" />
        </g>
      );
    case 'ravi':
      return (
        <g fill="none" stroke="#3B2A20" strokeWidth="2.2">
          <rect x="32.5" y="42.5" width="15" height="10.5" rx="3" fill="rgba(255,255,255,0.18)" />
          <rect x="50" y="42.5" width="15" height="10.5" rx="3" fill="rgba(255,255,255,0.18)" />
          <path d="M47.5 47.5 H50 M32.5 47 L27 45 M65 47 L70 45" />
        </g>
      );
    case 'meera':
      return (
        <g>
          <circle cx="30" cy="56" r="2.4" fill="#E9B94F" />
          <circle cx="67" cy="56" r="2.4" fill="#E9B94F" />
        </g>
      );
    case 'vihaan':
      return (
        <g>
          <path d="M27 72 C27 88 69 88 69 72" fill="none" stroke="#243447" strokeWidth="6" strokeLinecap="round" />
          <rect x="22" y="68" width="10" height="15" rx="4" fill="#E99A40" stroke="#243447" strokeWidth="2" />
          <rect x="64" y="68" width="10" height="15" rx="4" fill="#E99A40" stroke="#243447" strokeWidth="2" />
        </g>
      );
    case 'krishna':
      return (
        <g>
          <path d="M48 84 C37 78 34 73 35.5 68.8 C36.8 65 42 65 48 69.5 C54 65 59.2 65 60.5 68.8 C62 73 59 78 48 84Z" fill="#FFF1DC" />
        </g>
      );
    case 'nila':
      return <circle cx="48" cy="38" r="2.2" fill="#C96058" />;
    case 'thara':
      return (
        <g>
          <circle cx="67" cy="31" r="2" fill="#FFF1DC" />
        </g>
      );
    default:
      return null;
  }
}

export function CafeAvatar({
  kind,
  mood = 'idle',
  className = 'h-16 w-16',
}: {
  kind: CustomerAvatarKind;
  mood?: AvatarMood;
  className?: string;
}) {
  const look = LOOKS[kind];

  const renderFace = () => {
    if (mood === 'happy') {
      return (
        <g>
          <path d="M36 49 Q40 44.5 44 49" fill="none" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M53 49 Q57 44.5 61 49" fill="none" stroke="#3B2A20" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M43 58 Q49 66 55 58Z" fill="#8F473A" stroke="#6E352C" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M45 59.5 Q49 61 53 59.5" fill="none" stroke="#FFF1E4" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'sad') {
      return (
        <g>
          <path d="M36 47 Q40 49.5 44 47" fill="none" stroke="#3B2A20" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M53 47 Q57 49.5 61 47" fill="none" stroke="#3B2A20" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M44 62 Q49 57.5 54 62" fill="none" stroke="#6E352C" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    }
    if (mood === 'neutral') {
      return (
        <g>
          <circle cx="40" cy="48" r="2.4" fill="#3B2A20" />
          <circle cx="57" cy="48" r="2.4" fill="#3B2A20" />
          <path d="M44 60 H54" fill="none" stroke="#6E352C" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      );
    }
    return (
      <g>
        <circle cx="40" cy="48" r="2.6" fill="#3B2A20" />
        <circle cx="57" cy="48" r="2.6" fill="#3B2A20" />
        <circle cx="41" cy="47" r="0.9" fill="#FFF8EE" />
        <circle cx="58" cy="47" r="0.9" fill="#FFF8EE" />
        <path d="M43 58 Q49 63.5 55 58" fill="none" stroke="#6E352C" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    );
  };

  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true" focusable="false">
      <circle cx="48" cy="48" r="46" fill={look.accent} />
      <circle cx="48" cy="48" r="46" fill="none" stroke="#795139" strokeOpacity="0.16" strokeWidth="2" />
      {/* Shoulders and shirt */}
      <path d="M17 94 C18 77 30 70 48 70 C66 70 78 77 79 94Z" fill={look.shirt} />
      <path d="M41 71 L48 80 L55 71" fill="none" stroke="rgba(255,245,228,0.65)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {/* Neck */}
      <rect x="43" y="61" width="10" height="12" rx="5" fill={look.skin} />
      <path d="M43 66 Q48 71 53 66" fill="rgba(121,81,57,0.14)" />
      {/* Head */}
      <ellipse cx="48" cy="46" rx="22" ry="24" fill={look.skin} />
      <ellipse cx="48" cy="46" rx="22" ry="24" fill="none" stroke="rgba(110,70,45,0.22)" strokeWidth="1.6" />
      {/* Ears */}
      <circle cx="26" cy="49" r="4" fill={look.skin} />
      <circle cx="70" cy="49" r="4" fill={look.skin} />
      {/* Hair behind/top */}
      <Hair kind={kind} hair={look.hair} />
      {/* Cheeks */}
      <ellipse cx="34" cy="56" rx="5" ry="3" fill="#D99582" opacity="0.5" />
      <ellipse cx="62" cy="56" rx="5" ry="3" fill="#D99582" opacity="0.5" />
      {renderFace()}
      <Accessory kind={kind} />
    </svg>
  );
}

/** Original little cup used for cup choices, previews, buttons and the shelf. */
export function CupArt({
  cup,
  drink = null,
  filled = false,
  className = 'h-16 w-16',
}: {
  cup: CupId | null;
  drink?: DrinkId | null;
  filled?: boolean;
  className?: string;
}) {
  const body = cup === 'orange' ? '#E99A40' : cup === 'cream' ? '#FFF1DC' : '#EADBC6';
  const bodyShade = cup === 'orange' ? '#C97835' : cup === 'cream' ? '#E2C9A6' : '#D2BEA4';
  const band = cup === 'orange' ? '#FFF1DC' : '#D6A19A';
  const hasLiquid = Boolean(drink && filled);
  const liquidColor = drink === 'tea' ? '#C47A3B' : '#6B4026';

  return (
    <svg viewBox="0 0 80 88" className={className} aria-hidden="true" focusable="false">
      <ellipse cx="38" cy="79" rx="29" ry="6.5" fill="#795139" opacity="0.16" />
      {/* Saucer */}
      <ellipse cx="38" cy="75" rx="29" ry="7" fill={body} stroke="#795139" strokeOpacity="0.5" strokeWidth="2.2" />
      <ellipse cx="38" cy="74" rx="17" ry="3.6" fill="rgba(121,81,57,0.12)" />
      {/* Handle */}
      <path d="M58 38 C73 35 75 58 57 60" fill="none" stroke="#795139" strokeWidth="8.5" strokeLinecap="round" />
      <path d="M58 38 C73 35 75 58 57 60" fill="none" stroke={body} strokeWidth="4.6" strokeLinecap="round" />
      {/* Cup body */}
      <path d="M13 29 H63 L58 62 C57 70 50 74 41 74 H35 C26 74 19 70 18 62Z" fill={body} stroke="#795139" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M17 50 C28 54 49 54 59 50 L58 62 C57 70 50 74 41 74 H35 C26 74 19 70 18 62Z" fill={bodyShade} opacity="0.35" />
      <path d="M15 44 C26 48 50 48 61 44" fill="none" stroke={band} strokeWidth="4.5" strokeLinecap="round" />
      {/* Rim */}
      <ellipse cx="38" cy="29" rx="25" ry="7.4" fill={hasLiquid ? bodyShade : body} stroke="#795139" strokeWidth="2.4" />
      <ellipse cx="38" cy="29.5" rx="20" ry="5.2" fill={hasLiquid ? liquidColor : '#F3E3CD'} />
      {hasLiquid && (
        <>
          <ellipse cx="31" cy="28" rx="7" ry="1.6" fill="rgba(255,236,205,0.45)" />
          <ellipse cx="45" cy="31" rx="3" ry="1.1" fill="rgba(255,236,205,0.3)" />
        </>
      )}
      {/* Tiny face */}
      <circle cx="31" cy="59" r="2" fill="#3B2A20" />
      <circle cx="45" cy="59" r="2" fill="#3B2A20" />
      <path d="M34 63.5 Q38 67 42 63.5" fill="none" stroke="#3B2A20" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="26" cy="63" rx="3" ry="1.8" fill="#D99582" opacity="0.55" />
      <ellipse cx="50" cy="63" rx="3" ry="1.8" fill="#D99582" opacity="0.55" />
    </svg>
  );
}

export function BiscuitArt({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <circle cx="32" cy="33" r="25" fill="#DBA65E" stroke="#9D6B34" strokeWidth="2.6" />
      <circle cx="32" cy="33" r="20" fill="#EAC07A" />
      {[
        [22, 23],
        [43, 22],
        [48, 39],
        [19, 42],
        [33, 47],
        [33, 17],
      ].map(([cx, cy], index) => (
        <circle key={index} cx={cx} cy={cy} r="2.2" fill="#9D6B34" opacity="0.65" />
      ))}
      <circle cx="27" cy="33" r="2" fill="#4A2E1F" />
      <circle cx="38" cy="33" r="2" fill="#4A2E1F" />
      <path d="M28 38 Q32.5 42 37 38" fill="none" stroke="#4A2E1F" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

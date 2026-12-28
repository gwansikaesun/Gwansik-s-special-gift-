/* Original hand-drawn style vector glyphs, shared across the whole site.
   No external images or copyrighted artwork. */

export type GlyphName =
  | 'tangerine'
  | 'coffee'
  | 'tea'
  | 'samosa'
  | 'headphones'
  | 'heart'
  | 'flower'
  | 'ticket'
  | 'letter'
  | 'icecream'
  | 'butterfly'
  | 'food'
  | 'garden'
  | 'steps'
  | 'soundtrack'
  | 'memories'
  | 'seasons'
  | 'winter'
  | 'sun'
  | 'moon'
  | 'star';

const C = {
  cream: '#FFF5E4',
  paper: '#F8E8CF',
  tangerine: '#E99A40',
  burnt: '#C97835',
  olive: '#82946A',
  forest: '#45634A',
  rose: '#D6A19A',
  brown: '#795139',
  night: '#243447',
  ink: '#3B2A20',
};

function Face({ x = 32, y = 36, spread = 6, color = C.ink }: { x?: number; y?: number; spread?: number; color?: string }) {
  return (
    <g fill={color} stroke="none">
      <ellipse cx={x - spread} cy={y} rx="1.7" ry="2.2" />
      <ellipse cx={x + spread} cy={y} rx="1.7" ry="2.2" />
      <path d={`M ${x - 4.5} ${y + 5} Q ${x} ${y + 9} ${x + 4.5} ${y + 5}`} fill="none" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
      <ellipse cx={x - spread - 5.5} cy={y + 3.6} rx="2.8" ry="1.6" fill={C.rose} opacity="0.8" />
      <ellipse cx={x + spread + 5.5} cy={y + 3.6} rx="2.8" ry="1.6" fill={C.rose} opacity="0.8" />
    </g>
  );
}

function Steam({ x = 32, y = 12, color = C.brown }: { x?: number; y?: number; color?: string }) {
  return (
    <g fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" opacity="0.65">
      <path d={`M ${x - 8} ${y + 8} C ${x - 13} ${y + 3}, ${x - 3} ${y}, ${x - 8} ${y - 6}`} />
      <path d={`M ${x + 2} ${y + 6} C ${x - 3} ${y + 1}, ${x + 7} ${y - 2}, ${x + 2} ${y - 8}`} />
      <path d={`M ${x + 11} ${y + 9} C ${x + 6} ${y + 4}, ${x + 16} ${y + 1}, ${x + 11} ${y - 5}`} />
    </g>
  );
}

export function Glyph({ name, className = '' }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      {renderGlyph(name)}
    </svg>
  );
}

function renderGlyph(name: GlyphName) {
  switch (name) {
    case 'tangerine':
      return (
        <g>
          <ellipse cx="32" cy="57" rx="17" ry="4" fill={C.brown} opacity="0.15" />
          <path d="M33 16 C36 7 47 6 51 9 C47 15 40 18 33 16Z" fill={C.olive} />
          <path d="M33 16 C31 10 33 7 36 5" fill="none" stroke={C.forest} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="32" cy="36" r="20.5" fill={C.tangerine} stroke={C.burnt} strokeWidth="2.4" />
          <ellipse cx="24" cy="27" rx="5.2" ry="3" fill="#FFD58F" opacity="0.8" transform="rotate(-28 24 27)" />
          <circle cx="45" cy="45" r="1.2" fill={C.burnt} opacity="0.5" />
          <circle cx="50" cy="33" r="1" fill={C.burnt} opacity="0.5" />
          <Face y={37} spread={7} />
        </g>
      );
    case 'coffee':
      return (
        <g>
          <Steam x={30} y={8} />
          <ellipse cx="31" cy="54" rx="24" ry="5" fill={C.brown} opacity="0.18" />
          <path d="M47 32 C59 30 60 46 48 46" fill="none" stroke={C.burnt} strokeWidth="4.5" strokeLinecap="round" />
          <path d="M11 27 H49 V43 C49 51 42 55 34 55 H26 C18 55 11 51 11 43Z" fill={C.cream} stroke={C.brown} strokeWidth="2.4" />
          <ellipse cx="30" cy="27" rx="19" ry="5.5" fill={C.brown} stroke={C.ink} strokeWidth="2" />
          <path d="M22 27 C25 24 34 24 38 27" fill="none" stroke="#D7A06E" strokeWidth="2" strokeLinecap="round" />
          <path d="M17 40 C22 37 38 37 43 40" fill="none" stroke={C.tangerine} strokeWidth="3" strokeLinecap="round" opacity="0.85" />
          <Face x={30} y={44} spread={5.5} />
        </g>
      );
    case 'tea':
      return (
        <g>
          <Steam x={31} y={8} color={C.forest} />
          <ellipse cx="32" cy="56" rx="22" ry="4.5" fill={C.brown} opacity="0.18" />
          <path d="M14 24 H49 L45 48 C44 53 40 55 35 55 H28 C23 55 19 53 18 48Z" fill={C.cream} stroke={C.brown} strokeWidth="2.4" />
          <path d="M17 30 H46 L43 46 C42 50 39 51 35 51 H28 C24 51 21 50 20 46Z" fill="#D98F4E" />
          <ellipse cx="31.5" cy="31" rx="14.3" ry="3" fill="#F1B56F" />
          <path d="M45 24 L52 16" stroke={C.brown} strokeWidth="2.2" strokeLinecap="round" />
          <rect x="49" y="11" width="9" height="9" rx="2" fill={C.olive} transform="rotate(22 53 15)" />
          <path d="M23 43 C26 40 37 40 40 43" fill="none" stroke={C.cream} strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
          <circle cx="26" cy="36" r="1.5" fill={C.ink} />
          <circle cx="37" cy="36" r="1.5" fill={C.ink} />
          <path d="M28 39.5 Q31.5 43 35 39.5" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'samosa':
      return (
        <g>
          <ellipse cx="32" cy="55" rx="21" ry="4" fill={C.brown} opacity="0.18" />
          <path d="M32 11 L56 50 C49 57 15 57 8 50Z" fill="#E7AC52" stroke={C.burnt} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 11 C30 22 25 34 22 45 M32 11 C35 23 40 35 43 46" fill="none" stroke="#F6CC80" strokeWidth="2.2" strokeLinecap="round" opacity="0.75" />
          <path d="M12 49 C19 44 45 44 52 49" fill="none" stroke={C.burnt} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M13 50 Q16 54 19 51 Q22 55 25 52 Q28 56 32 53 Q36 56 39 52 Q42 55 45 51 Q48 54 51 50" fill="none" stroke="#F6CC80" strokeWidth="2" strokeLinecap="round" />
          <Face x={32} y={34} spread={5.2} />
        </g>
      );
    case 'headphones':
      return (
        <g>
          <path d="M12 36 V30 C12 16 21 8 32 8 C43 8 52 16 52 30 V36" fill="none" stroke={C.night} strokeWidth="5.5" strokeLinecap="round" />
          <rect x="7" y="31" width="13" height="23" rx="6" fill={C.tangerine} stroke={C.night} strokeWidth="2.2" />
          <rect x="44" y="31" width="13" height="23" rx="6" fill={C.tangerine} stroke={C.night} strokeWidth="2.2" />
          <rect x="11" y="36" width="5" height="13" rx="2.5" fill={C.cream} opacity="0.8" />
          <rect x="48" y="36" width="5" height="13" rx="2.5" fill={C.cream} opacity="0.8" />
          <path d="M32 30 V42 C32 46 28 48 24 48" fill="none" stroke={C.rose} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="22" cy="48" r="3.4" fill={C.rose} stroke={C.night} strokeWidth="1.6" />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path d="M32 55 C14 43 7 33 9 22 C11 11 25 9 32 20 C39 9 53 11 55 22 C57 33 50 43 32 55Z" fill="#D97F72" stroke={C.brown} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M18 22 C20 17 25 16 28 20" fill="none" stroke="#FFD7C9" strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
          <circle cx="46" cy="38" r="2" fill={C.cream} opacity="0.6" />
        </g>
      );
    case 'flower':
      return (
        <g>
          <path d="M32 38 C31 48 32 55 32 60" fill="none" stroke={C.forest} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 52 C23 52 18 48 16 43 C24 42 30 45 32 52Z" fill={C.olive} />
          <path d="M32 48 C40 48 46 44 48 39 C40 38 34 41 32 48Z" fill={C.olive} />
          <g fill={C.rose} stroke={C.brown} strokeWidth="1.6">
            <ellipse cx="32" cy="15" rx="8" ry="10" />
            <ellipse cx="32" cy="15" rx="8" ry="10" transform="rotate(72 32 30)" />
            <ellipse cx="32" cy="15" rx="8" ry="10" transform="rotate(144 32 30)" />
            <ellipse cx="32" cy="15" rx="8" ry="10" transform="rotate(216 32 30)" />
            <ellipse cx="32" cy="15" rx="8" ry="10" transform="rotate(288 32 30)" />
          </g>
          <circle cx="32" cy="30" r="8.5" fill={C.tangerine} stroke={C.burnt} strokeWidth="2" />
          <circle cx="29" cy="28" r="1.4" fill={C.ink} />
          <circle cx="35" cy="28" r="1.4" fill={C.ink} />
          <path d="M29.5 32 Q32 34.5 34.5 32" fill="none" stroke={C.ink} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    case 'ticket':
      return (
        <g transform="rotate(-10 32 32)">
          <path d="M8 20 H56 V28 C51 28 51 36 56 36 V44 H8 V36 C13 36 13 28 8 28Z" fill={C.tangerine} stroke={C.burnt} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M32 21 V43" stroke={C.cream} strokeWidth="2" strokeDasharray="3 3" opacity="0.85" />
          <path d="M18 28 L20.6 33.2 L26.4 34 L22.2 38.1 L23.2 43.8 L18 41.1 L12.8 43.8 L13.8 38.1 L9.6 34 L15.4 33.2Z" fill={C.cream} transform="scale(0.84) translate(3 4)" />
          <path d="M37 32 H50 M37 37 H46" stroke={C.cream} strokeWidth="2.4" strokeLinecap="round" opacity="0.9" />
        </g>
      );
    case 'letter':
      return (
        <g>
          <rect x="8" y="18" width="48" height="34" rx="4" fill={C.cream} stroke={C.brown} strokeWidth="2.4" />
          <path d="M9 21 L32 37 L55 21" fill="none" stroke={C.brown} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 50 L25 37 M54 50 L39 37" fill="none" stroke={C.rose} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <circle cx="32" cy="37" r="6.5" fill={C.rose} stroke={C.brown} strokeWidth="1.8" />
          <path d="M32 41 C28.5 38.7 27.4 36.5 28.3 34.9 C29.1 33.5 31.2 33.6 32 35.2 C32.8 33.6 34.9 33.5 35.7 34.9 C36.6 36.5 35.5 38.7 32 41Z" fill={C.cream} />
        </g>
      );
    case 'icecream':
      return (
        <g>
          <path d="M22 31 L32 59 L42 31Z" fill="#D9A15F" stroke={C.brown} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M25 36 L36 43 M28 44 L39 50 M38 35 L29 42 M41 43 L32 49" stroke={C.brown} strokeWidth="1.4" opacity="0.55" />
          <circle cx="32" cy="24" r="12" fill={C.rose} stroke={C.brown} strokeWidth="2.2" />
          <path d="M20 25 C18 17 25 10 32 10 C39 10 46 17 44 25 C39 21 25 21 20 25Z" fill="#F2D7BA" stroke={C.brown} strokeWidth="2" />
          <circle cx="32" cy="8" r="4" fill="#C96058" stroke={C.brown} strokeWidth="1.6" />
          <path d="M33 4 C35 1 39 1 40 3" fill="none" stroke={C.forest} strokeWidth="2" strokeLinecap="round" />
          <circle cx="27.5" cy="26" r="1.5" fill={C.ink} />
          <circle cx="36.5" cy="26" r="1.5" fill={C.ink} />
          <path d="M29.5 30 Q32 32.5 34.5 30" fill="none" stroke={C.ink} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      );
    case 'butterfly':
      return (
        <g>
          <ellipse cx="18" cy="24" rx="13" ry="11" fill={C.rose} stroke={C.brown} strokeWidth="2" transform="rotate(-18 18 24)" />
          <ellipse cx="46" cy="24" rx="13" ry="11" fill={C.rose} stroke={C.brown} strokeWidth="2" transform="rotate(18 46 24)" />
          <ellipse cx="21" cy="41" rx="10" ry="8" fill={C.tangerine} stroke={C.brown} strokeWidth="2" transform="rotate(18 21 41)" />
          <ellipse cx="43" cy="41" rx="10" ry="8" fill={C.tangerine} stroke={C.brown} strokeWidth="2" transform="rotate(-18 43 41)" />
          <circle cx="17" cy="23" r="3.2" fill={C.cream} opacity="0.85" />
          <circle cx="47" cy="23" r="3.2" fill={C.cream} opacity="0.85" />
          <path d="M32 19 C29 27 29 42 32 51 C35 42 35 27 32 19Z" fill={C.brown} />
          <circle cx="32" cy="18" r="3.4" fill={C.brown} />
          <path d="M31 15 C28 10 25 9 23 9 M33 15 C36 10 39 9 41 9" fill="none" stroke={C.brown} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="23" cy="9" r="1.5" fill={C.brown} />
          <circle cx="41" cy="9" r="1.5" fill={C.brown} />
        </g>
      );
    case 'food':
      return (
        <g>
          <Steam x={32} y={8} />
          <path d="M8 34 H56 C55 47 46 55 32 55 C18 55 9 47 8 34Z" fill={C.burnt} stroke={C.ink} strokeWidth="2.4" />
          <path d="M14 34 C17 26 24 22 32 22 C40 22 47 26 50 34Z" fill={C.cream} stroke={C.brown} strokeWidth="2.2" />
          <circle cx="24" cy="29" r="3" fill={C.tangerine} />
          <circle cx="39" cy="28" r="2.6" fill={C.olive} />
          <circle cx="32" cy="26" r="2" fill={C.burnt} />
          <Face x={32} y={43} spread={6} color={C.cream} />
        </g>
      );
    case 'garden':
      return (
        <g>
          <ellipse cx="32" cy="58" rx="26" ry="4" fill={C.olive} opacity="0.35" />
          <path d="M28 56 C29 48 28 42 27 36 H37 C36 43 36 49 37 56Z" fill={C.brown} />
          <circle cx="20" cy="28" r="13" fill={C.olive} />
          <circle cx="44" cy="28" r="13" fill={C.forest} />
          <circle cx="32" cy="20" r="14" fill="#6F8760" />
          <circle cx="32" cy="33" r="13" fill={C.olive} />
          <circle cx="22" cy="27" r="3.2" fill={C.tangerine} />
          <circle cx="38" cy="22" r="3.2" fill={C.tangerine} />
          <circle cx="40" cy="36" r="3.2" fill={C.tangerine} />
          <circle cx="27" cy="40" r="2.8" fill={C.tangerine} />
          <path d="M9 59 C17 55 47 55 55 59" fill="none" stroke={C.forest} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 'steps':
      return (
        <g>
          <rect x="7" y="10" width="50" height="16" rx="3" fill={C.cream} stroke={C.brown} strokeWidth="2.2" />
          <path d="M6 26 H58 V36 H6Z" fill="#E8CFA9" stroke={C.brown} strokeWidth="2.2" />
          <path d="M6 36 H58 V46 H6Z" fill="#DDBD90" stroke={C.brown} strokeWidth="2.2" />
          <path d="M6 46 H58 V57 H6Z" fill="#CFA879" stroke={C.brown} strokeWidth="2.2" />
          <rect x="12" y="14" width="12" height="9" rx="1.5" fill={C.night} opacity="0.75" />
          <circle cx="44" cy="18" r="5" fill={C.tangerine} />
          <path d="M51 10 V45" stroke={C.brown} strokeWidth="3" strokeLinecap="round" />
          <path d="M51 16 C58 18 58 26 51 28" fill="none" stroke={C.brown} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'soundtrack':
      return (
        <g>
          <circle cx="32" cy="33" r="23" fill={C.night} stroke={C.ink} strokeWidth="2.2" />
          <circle cx="32" cy="33" r="18" fill="none" stroke="#40556E" strokeWidth="1.4" />
          <circle cx="32" cy="33" r="14" fill="none" stroke="#40556E" strokeWidth="1.4" />
          <circle cx="32" cy="33" r="9" fill={C.tangerine} />
          <circle cx="32" cy="33" r="2.5" fill={C.cream} />
          <path d="M42 19 A18 18 0 0 1 50 33" fill="none" stroke="#FFF5E4" strokeWidth="2" strokeLinecap="round" opacity="0.35" />
          <path d="M50 12 V26 M50 12 C54 12 57 14 57 18" fill="none" stroke={C.tangerine} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="47.5" cy="26" r="3" fill={C.tangerine} />
        </g>
      );
    case 'memories':
      return (
        <g transform="rotate(-6 32 32)">
          <rect x="11" y="10" width="42" height="48" rx="3" fill="#FFFDF7" stroke={C.brown} strokeWidth="2.2" />
          <rect x="15" y="14" width="34" height="29" rx="1.5" fill="#BFD3C1" />
          <circle cx="41" cy="21" r="4.5" fill={C.tangerine} />
          <path d="M15 38 C22 30 27 33 33 28 C38 24 44 30 49 26 V43 H15Z" fill={C.olive} />
          <circle cx="28" cy="29" r="6" fill={C.forest} />
          <circle cx="28" cy="30" r="1.7" fill={C.tangerine} />
          <circle cx="35" cy="31" r="1.7" fill={C.tangerine} />
          <path d="M19 50 H37" stroke={C.brown} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <rect x="20" y="5" width="24" height="9" rx="1.5" fill="#E9C786" opacity="0.85" transform="rotate(4 32 9)" />
        </g>
      );
    case 'seasons':
      return (
        <g>
          <circle cx="32" cy="32" r="24" fill={C.cream} stroke={C.brown} strokeWidth="2.4" />
          <path d="M32 8 A24 24 0 0 1 56 32 H32Z" fill="#F3C7B9" />
          <path d="M56 32 A24 24 0 0 1 32 56 V32Z" fill={C.tangerine} />
          <path d="M32 56 A24 24 0 0 1 8 32 H32Z" fill="#DDB77A" />
          <path d="M8 32 A24 24 0 0 1 32 8 V32Z" fill="#B9CFA6" />
          <circle cx="32" cy="32" r="6" fill={C.cream} stroke={C.brown} strokeWidth="2" />
          <circle cx="43" cy="19" r="2.8" fill={C.rose} />
          <circle cx="44" cy="43" r="3" fill="#E7B24C" />
          <path d="M20 43 C24 42 25 47 21 49 C19 46 18 44 20 43Z" fill={C.burnt} />
          <path d="M20 19 V25 M17 22 H23 M18 20 L22 24 M22 20 L18 24" stroke={C.forest} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 'winter':
      return (
        <g>
          <ellipse cx="32" cy="58" rx="24" ry="4" fill="#5F7F95" opacity="0.25" />
          <circle cx="32" cy="43" r="15" fill="#FFFDF7" stroke="#7A93A8" strokeWidth="2.2" />
          <circle cx="32" cy="24" r="11" fill="#FFFDF7" stroke="#7A93A8" strokeWidth="2.2" />
          <circle cx="28" cy="22" r="1.6" fill={C.ink} />
          <circle cx="36" cy="22" r="1.6" fill={C.ink} />
          <path d="M32 24 L38 26.5 L32 27.5Z" fill={C.tangerine} stroke={C.burnt} strokeWidth="0.6" />
          <path d="M28 29 Q32 32 36 29" fill="none" stroke={C.ink} strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="32" cy="39" r="1.6" fill={C.night} />
          <circle cx="32" cy="45" r="1.6" fill={C.night} />
          <path d="M17 37 L6 31 M17 39 L6 41 M47 37 L58 31 M47 39 L58 41" fill="none" stroke={C.brown} strokeWidth="2" strokeLinecap="round" />
          <path d="M22 14 C24 9 30 8 32 12" fill="none" stroke="#5F7F95" strokeWidth="2" strokeLinecap="round" />
          <path d="M42 14 C40 9 34 8 32 12" fill="none" stroke="#5F7F95" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 32 H42" stroke="#D6A19A" strokeWidth="4" strokeLinecap="round" />
          <path d="M38 33 L42 48" stroke="#D6A19A" strokeWidth="4" strokeLinecap="round" />
        </g>
      );
    case 'sun':
      return (
        <g>
          <circle cx="32" cy="32" r="14" fill="#F0B24E" />
          <circle cx="32" cy="32" r="10" fill="#F6C467" />
          {Array.from({ length: 8 }).map((_, index) => {
            const angle = (index * Math.PI) / 4;
            return (
              <line
                key={index}
                x1={32 + Math.cos(angle) * 18}
                y1={32 + Math.sin(angle) * 18}
                x2={32 + Math.cos(angle) * 25}
                y2={32 + Math.sin(angle) * 25}
                stroke="#E6A23A"
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            );
          })}
        </g>
      );
    case 'moon':
      return (
        <g>
          <path d="M42 10 C27 12 17 24 20 38 C22 48 31 55 42 55 C34 50 30 42 31 33 C32 24 36 16 42 10Z" fill="#F3D48B" stroke="#D9B66A" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="46" cy="22" r="2" fill="#F3D48B" />
          <path d="M14 18 L16 22 L20 24 L16 26 L14 30 L12 26 L8 24 L12 22Z" fill="#F6DFA6" />
        </g>
      );
    case 'star':
      return (
        <g>
          <path d="M32 7 L38.5 22.5 L55 24 L42.5 35.5 L46 52 L32 43.5 L18 52 L21.5 35.5 L9 24 L25.5 22.5Z" fill="#F2C669" stroke="#D9A445" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="28" cy="29" r="1.4" fill={C.ink} />
          <circle cx="36" cy="29" r="1.4" fill={C.ink} />
          <path d="M29 34 Q32 36.5 35 34" fill="none" stroke={C.ink} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

/** Small tangerine mascot that sits on the floating Krishna button. */
export function TangerineMascot({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M33 15 C35 7 44 5 49 8 C46 14 39 18 33 15Z" fill={C.forest} />
      <path d="M33 15 C31 10 32 7 35 5" fill="none" stroke={C.brown} strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="36" r="21" fill={C.tangerine} stroke={C.burnt} strokeWidth="2.6" />
      <ellipse cx="24" cy="27" rx="5.5" ry="3" fill="#FFD58F" opacity="0.85" transform="rotate(-28 24 27)" />
      <circle cx="45" cy="46" r="1.2" fill={C.burnt} opacity="0.5" />
      <Face x={32} y={37} spread={7.5} />
      <path d="M50 14 L52 18 L56 20 L52 22 L50 26 L48 22 L44 20 L48 18Z" fill="#FFE3A8" />
    </svg>
  );
}

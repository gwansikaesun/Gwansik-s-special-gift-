/* Original food characters for Pavii's Foodie Adventure.
   Each sprite is an inline SVG with a cute face. The same artwork is used in
   the canvas game and in the Foodie collection shelf. No external images. */

import type { FoodId } from '../../types';

export const FOOD_IDS_LIST: FoodId[] = [
  'biryani',
  'pizza',
  'burger',
  'momos',
  'samosa',
  'fries',
  'icecream',
  'chocolate',
  'dosa',
  'cake',
  'noodles',
  'strawberry',
];

export const FOOD_LABELS: Record<FoodId, string> = {
  biryani: 'Biryani',
  pizza: 'Pizza',
  burger: 'Burger',
  momos: 'Momos',
  samosa: 'Samosa',
  fries: 'French Fries',
  icecream: 'Ice Cream',
  chocolate: 'Chocolate',
  dosa: 'Dosa',
  cake: 'Cake',
  noodles: 'Noodles',
  strawberry: 'Strawberry',
};

const face = (cx = 50, cy = 56, color = '#3B2A20', size = 1): string => `
  <g transform="translate(${cx} ${cy}) scale(${size})" fill="${color}">
    <ellipse cx="-8" cy="0" rx="2.4" ry="3.1" />
    <ellipse cx="8" cy="0" rx="2.4" ry="3.1" />
    <circle cx="-7" cy="-1" r="0.9" fill="#FFF8EA" />
    <circle cx="7" cy="-1" r="0.9" fill="#FFF8EA" />
    <path d="M-5 7 Q0 12 5 7" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" />
    <ellipse cx="-15" cy="5" rx="4.2" ry="2.4" fill="#D99582" opacity="0.65" />
    <ellipse cx="15" cy="5" rx="4.2" ry="2.4" fill="#D99582" opacity="0.65" />
  </g>`;

const sparkle = (x: number, y: number, color = '#FFF2C4', s = 4): string =>
  `<path d="M${x} ${y - s} L${x + s * 0.28} ${y - s * 0.28} L${x + s} ${y} L${x + s * 0.28} ${y + s * 0.28} L${x} ${y + s} L${x - s * 0.28} ${y + s * 0.28} L${x - s} ${y} L${x - s * 0.28} ${y - s * 0.28}Z" fill="${color}"/>`;

const wrap = (content: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">${content}</svg>`;

const SPRITES: Record<FoodId, string> = {
  biryani: wrap(`
    <ellipse cx="50" cy="90" rx="38" ry="6" fill="#795139" opacity="0.16"/>
    <path d="M12 60 H88 C86 79 71 92 50 92 C29 92 14 79 12 60Z" fill="#C97835" stroke="#7A4A27" stroke-width="3"/>
    <path d="M16 65 C30 71 70 71 84 65" fill="none" stroke="#F2C987" stroke-width="3" opacity="0.7"/>
    <ellipse cx="50" cy="58" rx="34" ry="19" fill="#FFF3DD" stroke="#B98B5A" stroke-width="2.4"/>
    <path d="M28 56 C36 44 62 42 72 54" fill="#F1DFC0" opacity="0.8"/>
    <g fill="#E99A40"><ellipse cx="34" cy="52" rx="4" ry="1.6" transform="rotate(-24 34 52)"/><ellipse cx="64" cy="48" rx="4" ry="1.6" transform="rotate(20 64 48)"/><ellipse cx="58" cy="62" rx="3.6" ry="1.5" transform="rotate(-12 58 62)"/><ellipse cx="40" cy="64" rx="3.2" ry="1.4" transform="rotate(18 40 64)"/></g>
    <g fill="#7C9866"><circle cx="44" cy="48" r="2.4"/><circle cx="68" cy="58" r="2.2"/><circle cx="28" cy="61" r="2"/></g>
    <path d="M50 39 C54 33 62 33 64 36 C59 40 54 41 50 39Z" fill="#5F7C52"/>
    ${face(50, 58, '#463023', 0.95)}
    ${sparkle(80, 24, '#F4C66E', 4)}
  `),

  pizza: wrap(`
    <ellipse cx="50" cy="91" rx="34" ry="5" fill="#795139" opacity="0.15"/>
    <path d="M50 92 L12 32 C20 23 34 21 50 25 C66 21 80 23 88 32Z" fill="#F3C15E" stroke="#B8732F" stroke-width="3" stroke-linejoin="round"/>
    <path d="M12 32 C22 22 36 21 50 25 C64 21 78 22 88 32 C76 41 64 41 50 36 C36 41 24 41 12 32Z" fill="#DDA05A" stroke="#B8732F" stroke-width="2.6"/>
    <g fill="#D46B56" stroke="#A64A3A" stroke-width="1.4"><circle cx="35" cy="49" r="6.5"/><circle cx="64" cy="52" r="5.5"/><circle cx="50" cy="74" r="5"/></g>
    <g fill="#7C9866"><ellipse cx="56" cy="42" rx="4.5" ry="2.4" transform="rotate(-24 56 42)"/><ellipse cx="42" cy="66" rx="4" ry="2.2" transform="rotate(20 42 66)"/></g>
    <path d="M66 34 C68 29 74 29 76 32" fill="none" stroke="#FFF1D2" stroke-width="2.6" stroke-linecap="round" opacity="0.7"/>
    ${face(50, 56, '#4A2E1F', 0.9)}
    ${sparkle(83, 17, '#FFF0C2', 3.6)}
  `),

  burger: wrap(`
    <ellipse cx="50" cy="91" rx="36" ry="6" fill="#795139" opacity="0.15"/>
    <path d="M17 68 H83 C82 79 72 86 50 86 C28 86 18 79 17 68Z" fill="#E1A55E" stroke="#9D5F30" stroke-width="3"/>
    <path d="M14 58 C24 52 76 52 86 58 L84 66 C72 70 28 70 16 66Z" fill="#7B4B32" stroke="#4E2E1F" stroke-width="2.8"/>
    <path d="M13 52 C26 46 38 56 50 50 C63 44 75 55 87 50 L85 58 C72 64 28 64 15 58Z" fill="#8DAB6E" stroke="#5B7B4C" stroke-width="2.4"/>
    <path d="M20 50 L36 58 L38 45Z" fill="#F4C34E" stroke="#C9922F" stroke-width="1.8"/>
    <path d="M15 48 C15 22 85 22 85 48 C72 53 28 53 15 48Z" fill="#E8AC62" stroke="#9D5F30" stroke-width="3"/>
    <g fill="#FFF1D0"><ellipse cx="34" cy="34" rx="4" ry="2" transform="rotate(-18 34 34)"/><ellipse cx="58" cy="30" rx="4" ry="2" transform="rotate(12 58 30)"/><ellipse cx="72" cy="39" rx="3.4" ry="1.8" transform="rotate(-8 72 39)"/></g>
    ${face(50, 40, '#4A2E1F', 0.86)}
  `),

  momos: wrap(`
    <ellipse cx="50" cy="88" rx="42" ry="8" fill="#FBF0DD" stroke="#B98B5A" stroke-width="2.4"/>
    <ellipse cx="50" cy="86" rx="31" ry="5" fill="#EAD3AE" opacity="0.7"/>
    <g fill="#FFF8EA" stroke="#B78A5C" stroke-width="2.4" stroke-linejoin="round">
      <path d="M17 76 C13 58 25 44 36 44 C47 44 52 56 49 76 C38 81 27 81 17 76Z"/>
      <path d="M52 78 C49 61 59 48 70 48 C81 48 88 60 84 78 C74 82 61 82 52 78Z"/>
      <path d="M31 58 C31 40 42 28 52 28 C62 28 71 40 70 58 C58 64 43 64 31 58Z" fill="#FFFCF4"/>
    </g>
    <g fill="none" stroke="#C49A6E" stroke-width="1.8" stroke-linecap="round">
      <path d="M39 42 C36 36 33 33 28 31 M43 41 C43 35 43 31 42 27 M48 42 C51 36 55 33 59 31"/>
      <path d="M21 66 C21 60 20 56 17 53 M26 65 C27 59 29 55 32 52 M18 67 C28 70 38 70 47 67"/>
      <path d="M58 68 C58 62 61 58 66 55 M64 69 C66 63 70 61 75 59"/>
    </g>
    ${face(50, 53, '#3B2A20', 1.1)}
    ${sparkle(86, 25, '#F4C66E', 4)}
  `),

  samosa: wrap(`
    <ellipse cx="50" cy="89" rx="35" ry="6" fill="#795139" opacity="0.15"/>
    <path d="M50 10 L90 82 C78 92 22 92 10 82Z" fill="#E9AF55" stroke="#A9652C" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M50 10 C47 28 40 48 35 67 M50 10 C54 30 61 50 67 70" fill="none" stroke="#F7D48A" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    <path d="M15 80 Q20 86 25 81 Q30 88 36 82 Q42 89 50 84 Q58 89 64 82 Q70 88 75 81 Q80 86 85 80" fill="none" stroke="#F7D48A" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="79" cy="84" r="8" fill="#7C9866" stroke="#4E6849" stroke-width="2"/>
    ${face(50, 58, '#4A2E1F', 1.1)}
    ${sparkle(24, 24, '#F4C66E', 4)}
  `),

  fries: wrap(`
    <ellipse cx="50" cy="92" rx="28" ry="5" fill="#795139" opacity="0.15"/>
    <g fill="#F6CB61" stroke="#C9942F" stroke-width="2.4" stroke-linejoin="round">
      <path d="M29 48 L25 18 Q25 12 31 12 Q36 12 36 18 L39 48Z"/>
      <path d="M42 46 L41 10 Q41 4 47 4 Q53 4 53 10 L53 46Z"/>
      <path d="M57 47 L61 14 Q62 8 68 9 Q73 10 72 16 L67 48Z"/>
      <path d="M70 48 L80 24 Q82 19 87 21 Q91 23 89 28 L78 52Z"/>
      <path d="M22 48 L14 30 Q12 25 17 23 Q21 21 24 26 L32 46Z"/>
    </g>
    <path d="M29 44 H72 L67 88 Q50 94 33 88Z" fill="#D85745" stroke="#92362B" stroke-width="3" stroke-linejoin="round"/>
    <path d="M31 52 C40 56 60 56 69 52" fill="none" stroke="#F6D28A" stroke-width="3" opacity="0.75"/>
    <circle cx="50" cy="65" r="10" fill="#F6D28A" opacity="0.9"/>
    ${face(50, 66, '#5A2B22', 0.92)}
    ${sparkle(82, 16, '#FFF0C2', 3.4)}
  `),

  icecream: wrap(`
    <ellipse cx="50" cy="92" rx="24" ry="5" fill="#795139" opacity="0.15"/>
    <path d="M32 52 L50 92 L68 52Z" fill="#DDA461" stroke="#9B6A3B" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 60 L58 70 M42 70 L61 79 M60 60 L42 70 M64 70 L47 80" stroke="#9B6A3B" stroke-width="1.8" opacity="0.6"/>
    <circle cx="50" cy="44" r="22" fill="#D6A19A" stroke="#9C6B63" stroke-width="3"/>
    <path d="M29 40 C26 22 40 11 52 12 C64 13 76 24 72 41 C63 35 40 35 29 40Z" fill="#FFF1DC" stroke="#C6A27E" stroke-width="2.8"/>
    <circle cx="51" cy="13" r="7" fill="#CE6158" stroke="#8F3C36" stroke-width="2.2"/>
    <path d="M54 7 C57 2 63 2 65 5" fill="none" stroke="#5F7C52" stroke-width="3" stroke-linecap="round"/>
    ${face(50, 46, '#4A2E1F', 0.95)}
    ${sparkle(80, 26, '#FFF1C7', 4)}
  `),

  chocolate: wrap(`
    <ellipse cx="50" cy="92" rx="30" ry="5" fill="#795139" opacity="0.15"/>
    <rect x="23" y="12" width="54" height="72" rx="9" fill="#8B5737" stroke="#4D2D1D" stroke-width="3"/>
    <path d="M41 12 V84 M59 12 V84 M23 36 H77 M23 60 H77" stroke="#5D3924" stroke-width="2.6" opacity="0.75"/>
    <g fill="#A96D49"><rect x="27" y="16" width="11" height="16" rx="2"/><rect x="45" y="16" width="11" height="16" rx="2"/><rect x="63" y="16" width="10" height="16" rx="2"/><rect x="27" y="40" width="11" height="16" rx="2"/><rect x="45" y="40" width="11" height="16" rx="2"/><rect x="63" y="40" width="10" height="16" rx="2"/></g>
    <path d="M23 68 C36 62 64 62 77 68 V84 H23Z" fill="#E9B85D" stroke="#9B6A3B" stroke-width="2.6"/>
    <path d="M29 74 C39 70 61 70 71 74" fill="none" stroke="#FFF1CC" stroke-width="2.4" opacity="0.7"/>
    ${face(50, 39, '#FFF1D6', 0.95)}
    ${sparkle(82, 18, '#F4C66E', 4)}
  `),

  dosa: wrap(`
    <ellipse cx="50" cy="86" rx="43" ry="9" fill="#FBF0DD" stroke="#B98B5A" stroke-width="2.4"/>
    <ellipse cx="50" cy="84" rx="32" ry="5" fill="#EAD3AE" opacity="0.7"/>
    <path d="M20 82 C20 54 36 24 66 16 C72 34 68 62 52 82Z" fill="#E7B05A" stroke="#9D642C" stroke-width="3" stroke-linejoin="round"/>
    <path d="M29 74 C34 54 46 34 64 24 M35 75 C42 56 52 42 65 34 M42 75 C48 62 55 52 63 48" fill="none" stroke="#F7D28B" stroke-width="3" stroke-linecap="round" opacity="0.8"/>
    <path d="M25 80 C35 84 45 84 55 82" fill="none" stroke="#A9602F" stroke-width="2.4" stroke-linecap="round"/>
    <g transform="translate(78 76)"><ellipse cx="0" cy="0" rx="11" ry="7" fill="#FBF0DD" stroke="#B98B5A" stroke-width="2"/><ellipse cx="0" cy="-2" rx="8" ry="4" fill="#D96A4C"/></g>
    ${face(47, 56, '#4A2E1F', 1.02)}
    ${sparkle(80, 28, '#FFF0C2', 3.8)}
  `),

  cake: wrap(`
    <ellipse cx="50" cy="90" rx="36" ry="6" fill="#795139" opacity="0.15"/>
    <path d="M14 82 H86 V88 C86 90 84 91 82 91 H18 C16 91 14 90 14 88Z" fill="#D9B38B" stroke="#8D5E38" stroke-width="2.6"/>
    <path d="M19 44 H81 V84 H19Z" fill="#F4D6B5" stroke="#9B6B45" stroke-width="3"/>
    <path d="M19 54 C28 61 36 58 45 54 C54 50 63 52 71 56 C75 58 78 58 81 56 V44 H19Z" fill="#D98F7D" stroke="#9B5B4E" stroke-width="2.6"/>
    <path d="M19 68 C30 74 39 70 49 67 C59 64 68 68 81 70" fill="none" stroke="#FFF1DC" stroke-width="6" stroke-linecap="round"/>
    <path d="M20 44 C22 32 34 26 50 26 C66 26 78 32 80 44Z" fill="#FFF1DC" stroke="#B98B5A" stroke-width="2.8"/>
    <circle cx="52" cy="22" r="8" fill="#CE6158" stroke="#8F3C36" stroke-width="2.2"/>
    <path d="M56 15 C58 11 63 10 66 12 C64 16 60 17 56 15Z" fill="#5F7C52"/>
    <g fill="#F4C66E"><circle cx="34" cy="36" r="2.2"/><circle cx="47" cy="32" r="2"/><circle cx="66" cy="36" r="2.2"/></g>
    ${face(50, 66, '#4A2E1F', 1)}
    ${sparkle(82, 16, '#F4C66E', 4)}
  `),

  noodles: wrap(`
    <g stroke="#DDA05A" stroke-width="4.2" stroke-linecap="round"><path d="M60 44 L84 8"/><path d="M68 46 L92 12"/></g>
    <ellipse cx="50" cy="90" rx="36" ry="6" fill="#795139" opacity="0.15"/>
    <path d="M12 52 H88 C86 74 72 90 50 90 C28 90 14 74 12 52Z" fill="#D85745" stroke="#92362B" stroke-width="3"/>
    <path d="M17 60 C30 66 70 66 83 60" fill="none" stroke="#F6D28A" stroke-width="3" opacity="0.75"/>
    <ellipse cx="50" cy="52" rx="35" ry="9" fill="#F4C66E" stroke="#B4782C" stroke-width="2.6"/>
    <g fill="none" stroke="#E7A93F" stroke-width="4" stroke-linecap="round">
      <path d="M22 51 C28 40 36 56 43 46 C49 37 55 55 61 46 C66 39 72 50 78 48"/>
      <path d="M28 54 C34 46 41 58 48 50 C54 43 60 56 67 50"/>
    </g>
    <g fill="#7C9866"><circle cx="32" cy="49" r="2.8"/><circle cx="64" cy="47" r="2.6"/></g>
    <g fill="#F6D28A"><ellipse cx="44" cy="47" rx="3.4" ry="1.8" transform="rotate(-20 44 47)"/><ellipse cx="58" cy="55" rx="3.2" ry="1.6" transform="rotate(16 58 55)"/></g>
    ${face(50, 70, '#4A2A20', 1)}
  `),

  strawberry: wrap(`
    <ellipse cx="50" cy="91" rx="27" ry="5" fill="#795139" opacity="0.15"/>
    <path d="M50 88 C28 76 16 60 20 42 C24 26 38 22 50 30 C62 22 76 26 80 42 C84 60 72 76 50 88Z" fill="#D9584A" stroke="#93352C" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 31 C41 16 47 12 50 6 C53 12 59 16 62 31 C57 27 53 27 50 31 C47 27 43 27 38 31Z" fill="#6F8C5E" stroke="#46613F" stroke-width="2.2"/>
    <path d="M50 7 L50 2" stroke="#46613F" stroke-width="3" stroke-linecap="round"/>
    <g fill="#FFE3A8"><ellipse cx="30" cy="48" rx="2" ry="3"/><ellipse cx="70" cy="48" rx="2" ry="3"/><ellipse cx="36" cy="66" rx="2" ry="3" transform="rotate(-20 36 66)"/><ellipse cx="64" cy="66" rx="2" ry="3" transform="rotate(20 64 66)"/><ellipse cx="50" cy="76" rx="2" ry="3"/></g>
    <path d="M28 44 C31 35 38 32 43 35" fill="none" stroke="#FFB7A5" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
    ${face(50, 55, '#4A241F', 1.05)}
    ${sparkle(80, 20, '#FFF0C2', 4)}
  `),
};

export const foodSpriteSvg = (id: FoodId): string => SPRITES[id];

export const foodSpriteDataUri = (id: FoodId): string =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SPRITES[id])}`;

/** Load all sprites as images for canvas drawing. Resolves even if one fails. */
export async function loadFoodSprites(): Promise<Partial<Record<FoodId, HTMLImageElement>>> {
  if (typeof window === 'undefined') return {};
  const entries = await Promise.all(
    FOOD_IDS_LIST.map(
      (id) =>
        new Promise<[FoodId, HTMLImageElement | null]>((resolve) => {
          const image = new Image();
          image.decoding = 'async';
          image.onload = () => resolve([id, image]);
          image.onerror = () => resolve([id, null]);
          image.src = foodSpriteDataUri(id);
        }),
    ),
  );
  const result: Partial<Record<FoodId, HTMLImageElement>> = {};
  for (const [id, image] of entries) {
    if (image) result[id] = image;
  }
  return result;
}

import type { PersonalConfig } from '../../schema';

/* Private content: village location copy, seasons, soundtrack, scrapbook and coupons. */

export const privateLocations: PersonalConfig['locations'] = {
  garden: {
    title: "Gwan-sik's Tangerine Garden",
    description: 'Rows of ripe tangerines, a basket with your name on it, and Gwan-sik cheering for you from the shade.',
  },
  foodie: {
    title: "Pavii's Foodie Adventure",
    description: 'Three lanes of biryani, momos, samosas and more. My foodie madam’s dream runway.',
  },
  cafe: {
    title: 'Our Royal Café',
    description: 'Coffee, tea, hot samosas and rising steam. A cozy little version of our favourite corner, with our usual spot saved.',
  },
  steps: {
    title: 'Those Little Steps',
    description: 'Soft afternoon light on quiet stairs. The place where the rest of the world seemed to slow down.',
  },
  soundtrack: {
    title: 'Our Soundtrack',
    description: 'A vinyl and cassette corner for the six songs that sound like us.',
  },
  kothamalli: {
    title: "Kothamalli's Corner",
    description: 'A soft little garden of hugs, smiles and foodie thoughts for whenever you need me.',
  },
  letters: {
    title: 'Letters from Gwan-sik',
    description: 'A cottage full of sealed envelopes, including the words I gave you on your birthday and the letter I wrote when I made this world.',
  },
  memories: {
    title: 'Our Memory Lane',
    description: 'Polaroids, paper, tape and handwritten captions. Our story in ten little chapters.',
  },
  seasons: {
    title: 'The Four Seasons of Us',
    description: 'Spring, summer, autumn and winter. Pick the weather of our little world. Every season is ours.',
  },
  winter: {
    title: 'Our Little Winter',
    description: 'A moonlit winter garden under soft falling snow. Roll snowballs, build snowmen and spend a cozy little winter with me.',
  },
};

export const privateSeasons: PersonalConfig['seasons'] = {
  spring: {
    title: 'Spring — When We Began',
    subtitle: 'Flowers, butterflies, gentle sunlight and memories of the early days.',
    note: 'Everything felt soft and new. A little like the beginning of us.',
  },
  summer: {
    title: 'Summer — Our Little Adventures',
    subtitle: 'Warm evenings, college days, food, movies and playful moments.',
    note: 'Long evenings, shared snacks and conversations that never ran out.',
  },
  autumn: {
    title: 'Autumn — Our Tangerine Days',
    subtitle: 'Golden landscapes, ripe tangerines, falling leaves and warm memories.',
    note: 'The season that looks the most like us: warm, golden and full of tangerines.',
  },
  winter: {
    title: 'Winter — A Little Warmth',
    subtitle: 'A cozy cottage, warm drinks, blankets, snowfall and comforting messages.',
    note: 'Winter is not an ending here. It is just another reason to stay close and keep each other warm.',
  },
};

/* Our Soundtrack — the six real songs, in this exact order.
   Audio files live in public/audio/ for local development and testing.
   They are copyrighted recordings and stay out of Git and public deployments
   unless distribution rights are confirmed. Replace `audioUrl` with an
   authorized playback source for production. */
export const privateSongs: PersonalConfig['songs'] = [
  {
    id: 'song-1',
    title: 'Unna Nenachathum',
    movie: 'Vendhu Thanindhathu Kaadu',
    artist: 'A. R. Rahman, Shreya Ghoshal',
    special: 'Our First Special Song',
    note: 'Before all these memories, there was this song. The first song that felt like us.',
    audioUrl: '/audio/unna-nenachathum.m4a',
    link: '',
    artwork: '',
  },
  {
    id: 'song-2',
    title: 'Pularadha',
    movie: 'Dear Comrade',
    artist: 'Sid Sriram, Aishwarya Ravichandran',
    note: "Some songs make me wish time would slow down whenever I'm with you.",
    audioUrl: '/audio/pularaadha.m4a',
    link: '',
    artwork: '',
  },
  {
    id: 'song-3',
    title: 'Naan Un Aruginilae',
    movie: '24',
    artist: 'A. R. Rahman',
    note: 'Sometimes, all I want is to be beside you. Nothing more.',
    audioUrl: '/audio/naan-un-aruginilae.m4a',
    link: '',
    artwork: '',
  },
  {
    id: 'song-4',
    title: 'Kurumugil',
    movie: 'Sita Ramam',
    artist: 'Vishal Chandrashekhar',
    note: 'A little poetry, a little magic, a little bit of you.',
    audioUrl: '/audio/kurumugil.m4a',
    link: '',
    artwork: '',
  },
  {
    id: 'song-5',
    title: 'Oh Oh — The First Love of Tamizh',
    movie: 'Thanga Magan',
    artist: 'Dhanush',
    note: 'The butterflies, the shy smiles and all those little moments.',
    audioUrl: '/audio/oh-oh.m4a',
    link: '',
    artwork: '',
  },
  {
    id: 'song-6',
    title: 'Kaathalai Solla Mudiyatha',
    movie: 'Galatta Kalyanam',
    artist: 'Yazin Nizar, Shashaa Tirupati',
    note: "Sila feelings-ah words la solla mudiyathu... maybe that's why we have songs.",
    audioUrl: '/audio/kaathalai-solla-mudiyatha.m4a',
    link: '',
    artwork: '',
  },
];

const photo = (
  id: string,
  page: number,
  caption = '',
): PersonalConfig['memories'][number]['entries'][number] => ({
  id,
  photo: `/scrapbook/page-${String(page).padStart(2, '0')}.webp`,
  caption,
  art: 'heart',
  placeholder: false,
});

const chapter = (
  id: string,
  title: string,
  caption: string,
  pages: number[],
  extra: Partial<PersonalConfig['memories'][number]> = {},
): PersonalConfig['memories'][number] => ({
  id,
  title,
  intro: caption,
  entries: pages.map((page, index) => photo(`${id}-${index + 1}`, page)),
  ...extra,
});

/* Our Memory Lane — ten chapters extracted from the real photo album.
   PDF page 20 is blank, so Chapter 7 shows pages 18, 19 and 21.
   PDF page 10 is unassigned, and page 4 is reused in Chapter 8 on purpose. */
export const privateMemories: PersonalConfig['memories'] = [
  chapter('early-days', 'Our Early Days', "Back when we had no idea how much we'd mean to each other.", [1, 2]),
  chapter('where-it-all-started', 'Where It All Started', 'The day a little kiss changed everything.', [3, 4, 5], {
    meaning: 'Our first kiss day.',
  }),
  chapter('movies', 'Our Movie Dates', 'My favourite part of every movie was sitting beside you.', [6, 7]),
  chapter('cafe', 'Us at Royal Café', 'Coffee, tea, samosas and my favourite human.', [8, 9]),
  chapter('compliment-day', 'The Compliment Day', 'Enna ivlo azhaga rasichathu nee mattum tha. 🤍', [11, 12, 13]),
  chapter('little-kisses', 'Little Kisses', 'In those little moments, the rest of the world disappeared.', [14, 15, 16, 17]),
  chapter('signature-poses', 'Our Signature Poses', 'Same poses, different days, endless memories.', [18, 19, 21]),
  chapter('me-when-blue', 'Me When It\'s Blue', 'In every shade of blue, you were my favourite colour.', [4, 22, 23, 24]),
  chapter('ussss', 'Ussss 🤍', "Nothing extraordinary. Just us. And that's enough.", [25]),
  chapter('radha-krishna', 'Radha & Krishna', 'Some connections are beyond what words can describe.', [26], {
    finale: true,
  }),
];

export const privateCoupons: PersonalConfig['coupons'] = [
  {
    id: 'coupon-hugs',
    title: 'Unlimited virtual hugs.',
    description: 'No expiry date. No limit. Redeem any time you need one. A playful virtual gift of hugs.',
    emoji: '🫂',
    unlockLp: 0,
  },
  {
    id: 'coupon-coffee',
    title: 'One coffee date with Krishna.',
    description: 'A playful virtual coupon for one coffee together. Just ask him. This is a little gift, not a booking or a real purchase.',
    emoji: '☕',
    unlockLp: 30,
  },
  {
    id: 'coupon-samosa',
    title: 'One samosa treat.',
    description: 'Hot samosas, shared with you. A playful virtual coupon and not a financial promise or real transaction.',
    emoji: '🥟',
    unlockLp: 50,
  },
  {
    id: 'coupon-icecream',
    title: 'One ice cream date.',
    description: 'A sweet little outing with your favourite person. A playful coupon only, with no expiry pressure.',
    emoji: '🍦',
    unlockLp: 80,
  },
  {
    id: 'coupon-movie',
    title: 'One movie and snacks date.',
    description: 'A movie, snacks and you beside him. A playful virtual coupon, not a booking, commitment or payment.',
    emoji: '🎬',
    unlockLp: 120,
  },
];

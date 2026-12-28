import type { PersonalConfig } from '../../schema';

/* Private content: village location copy, seasons, placeholders and coupons. */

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
    description: 'A vinyl and cassette corner for the songs that sound like us. Our playlist is waiting for the real songs.',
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
    description: 'Polaroids, paper, tape and handwritten captions. A scrapbook waiting for our real photos and words.',
  },
  seasons: {
    title: 'The Four Seasons of Us',
    description: 'Spring, summer, autumn and winter. Pick the weather of our little world. Every season is ours.',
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

const emptySong = { placeholder: true, link: '', audioUrl: '', artwork: '' };

export const privateSongs: PersonalConfig['songs'] = [
  { ...emptySong, id: 'song-1', title: 'Add your first song here', artist: 'Artist name', note: 'Write a little note about why this song sounds like us...' },
  { ...emptySong, id: 'song-2', title: 'Add your second song here', artist: 'Artist name', note: 'A line about when you listened to it together...' },
  { ...emptySong, id: 'song-3', title: 'Add your third song here', artist: 'Artist name', note: 'A little memory for this one...' },
  { ...emptySong, id: 'song-4', title: 'Add your fourth song here', artist: 'Artist name', note: 'Another song that feels like us...' },
  { ...emptySong, id: 'song-5', title: 'Add your fifth song here', artist: 'Artist name', note: 'One more for our little soundtrack...' },
];

const memory = (
  id: string,
  title: string,
  intro: string,
  entries: [PersonalConfig['memories'][number]['entries'][number]['art'], PersonalConfig['memories'][number]['entries'][number]['art']],
): PersonalConfig['memories'][number] => ({
  id,
  title,
  intro,
  entries: entries.map((art, index) => ({
    id: `${id}-${index + 1}`,
    photo: '',
    caption: '',
    art,
    placeholder: true,
  })),
});

export const privateMemories: PersonalConfig['memories'] = [
  memory('early-days', 'Our early days', 'The first little pages of our story. Add real photos and captions here.', ['tangerine', 'flower']),
  memory('songs', 'Songs we shared', 'For the songs we shared in the early days, and the ones we still listen to. Add a photo, a screenshot, or leave the page decorated.', ['headphones', 'heart']),
  memory('cafe', 'Royal Café', 'Our Royal Café page: coffee, tea, samosas and our usual spot. Add real café photos later.', ['coffee', 'samosa']),
  memory('movies', 'Movie dates', 'A page for movie dates, tickets and snacks. Add photos and handwritten captions.', ['ticket', 'heart']),
  memory('steps', 'Our little steps', 'For our quiet moments on those little steps. Add a real photo when you are ready.', ['flower', 'letter']),
  memory('random', 'Random happy moments', 'A pocket for random happy moments: the small, silly, ordinary ones. Add photos and captions.', ['butterfly', 'tangerine']),
  memory('things-i-love', 'The things I love about you', 'Little notes for the things I love about you. Add your own words and photos here.', ['heart', 'flower']),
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

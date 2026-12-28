import type { PersonalConfig } from '../schema';
import { privateGames, privateSteps } from './content/gameCopy';
import { privateGardenNotes } from './content/gardenNotes';
import { privateLetters } from './content/letters';
import { privateMessages } from './content/messages';
import {
  privateCoupons,
  privateLocations,
  privateMemories,
  privateSeasons,
  privateSongs,
} from './content/world';

/* ────────────────────────────────────────────────────────────────────────────
   PRIVATE PERSONAL CONFIGURATION — for Pavii, from Krishna.
   This folder is ignored by Git. Edit content in ./content/*.ts.
   ──────────────────────────────────────────────────────────────────────────── */

export const personalConfig: PersonalConfig = {
  meta: {
    title: 'Our Tangerine Days — For My Pavii 🍊',
    description: 'A little universe handcrafted with love, by Krishna.',
    shortTitle: 'Our Tangerine Days',
    tagline: 'A little universe for my special person.',
  },
  people: {
    herName: 'Pavii',
    herRole: 'Ae-sun',
    hisName: 'Krishna',
    hisRole: 'Gwan-sik',
    nicknames: {
      pavii: 'Pavii',
      aesun: 'Ae-sun',
      kanmani: 'Kanmani',
      kothamalli: 'Kothamallii',
      kozhantha: 'Kozhantha',
    },
  },
  intro: {
    line1: 'Life was once a black and white film...',
    line2: 'Until someone came along and changed everything.',
    tapLabel: 'Tap to bring colours into my world.',
    revealLine1: 'And then, there was you.',
    revealLine2: 'Nee en life la vanthathuku aprm ellamae azhaga irunchu.',
    revealLine3: 'You added colors to my life, which was once looked like a Black and white film.',
    title: 'Our Tangerine Days',
    tagline: 'A little universe for my special person.',
    forLine: 'For Pavii, my Ae-sun.',
    madeByLine: 'Made with love, by your Krishna.',
    enterLabel: 'Enter Our Little World ♡',
  },
  greeting: {
    village: 'Heyyy, yen Pavii! Welcome to our little world. 🤍',
    footerSignature: 'Made with love, Krishna.',
    footerTagline: 'For Pavii, my Ae-sun. Forever special, always with love.',
  },
  locations: privateLocations,
  messages: privateMessages,
  games: privateGames,
  steps: privateSteps,
  letters: privateLetters,
  gardenNotes: privateGardenNotes,
  songs: privateSongs,
  memories: privateMemories,
  coupons: privateCoupons,
  seasons: privateSeasons,
};

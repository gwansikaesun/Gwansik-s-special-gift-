import type {
  AchievementId,
  AddIn,
  CupId,
  DrinkId,
  EggId,
  LocationId,
  Season,
} from '../types';

/* ────────────────────────────────────────────────────────────────────────────
   Editable content schema
   Every personal word, nickname, letter and placeholder lives in a config
   object that matches these types. Components never hardcode private content.
   ──────────────────────────────────────────────────────────────────────────── */

export interface PeopleConfig {
  herName: string;
  herRole: string;
  hisName: string;
  hisRole: string;
  nicknames: {
    pavii: string;
    aesun: string;
    kanmani: string;
    kothamalli: string;
  };
}

export interface IntroConfig {
  line1: string;
  line2: string;
  tapLabel: string;
  revealLine1: string;
  revealLine2: string;
  revealLine3: string;
  title: string;
  tagline: string;
  forLine: string;
  madeByLine: string;
  enterLabel: string;
}

export interface LocationCopy {
  title: string;
  description: string;
}

export interface CafeSnackOrder {
  samosa: number;
  biscuit: number;
}

export interface KrishnaOrderConfig {
  line: string;
  drink: DrinkId;
  ingredients: AddIn[];
  snacks: CafeSnackOrder;
  after: string;
}

export interface LetterConfig {
  id: string;
  kind: 'standard' | 'birthday' | 'special' | 'garden';
  /** Envelope label, e.g. "Open when you miss me." */
  title: string;
  /** Tiny line on the envelope flap. */
  hint: string;
  /** Full letter text. Rendered with whitespace preserved. */
  body: string;
  alwaysAvailable: boolean;
  unlockAchievement?: AchievementId;
  seal: string;
  accent: string;
}

export interface SongConfig {
  id: string;
  title: string;
  artist: string;
  /** Film the song is from, shown as the track's movie. */
  movie?: string;
  /** Optional special designation, e.g. "Our First Special Song". */
  special?: string;
  note: string;
  /** Optional external link (Spotify / YouTube). Opened only when tapped. */
  link?: string;
  /** Optional direct audio URL for original or properly licensed audio. */
  audioUrl?: string;
  /** Optional artwork path or URL. */
  artwork?: string;
  /** True while this slot is still an editable placeholder. */
  placeholder?: boolean;
}

export type MemoryArt =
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
  | 'food';

export interface MemoryEntry {
  id: string;
  /** Path or URL to a real photograph. Leave empty for the decorative placeholder. */
  photo: string;
  /** Handwritten caption. Leave empty until a real caption is added. */
  caption: string;
  /** Original illustration used while there is no photograph. */
  art: MemoryArt;
  /** True while this is a clearly marked placeholder. */
  placeholder?: boolean;
}

export interface MemoryCategoryConfig {
  id: string;
  title: string;
  /** Handwritten chapter caption. */
  intro: string;
  /** Optional short meaning line, e.g. "Our first kiss day." */
  meaning?: string;
  /** True for the dedicated closing chapter. */
  finale?: boolean;
  entries: MemoryEntry[];
}

export interface CouponConfig {
  id: string;
  title: string;
  description: string;
  emoji: string;
  /** Love Points needed before this coupon can be kept. 0 means available at once. */
  unlockLp: number;
}

export interface DailyNote {
  id: string;
  text: string;
}

export interface CafeGameCopy {
  krishnaOrders: KrishnaOrderConfig[];
  usualSpotMessage: string;
  usualSpotLabel: string;
  remarksPerfect: string[];
  remarksPartial: string[];
  remarksWrong: string[];
  krishnaServed: string[];
  endMessages: string[];
}

export interface FoodieGameCopy {
  krishnaLoveMessages: string[];
  comboMessages: string[];
  gameOverMessages: string[];
  startMessages: string[];
}

export interface GardenGameCopy {
  goldenMessage: string;
  comboMessage: string;
  loseMessage: string;
  highScoreMessage: string;
  levelMessage: string;
  gameOverMessages: string[];
}

export interface MatchGameCopy {
  completeMessages: string[];
}

export interface MessagesConfig {
  kothamalli: Record<'miss' | 'hug' | 'hungry' | 'smile' | 'cute' | 'kiss' | 'here', string[]>;
  dailyNotes: DailyNote[];
  krishnaPanel: string[];
  loading: string[];
  gardenHeart: string[];
  hugs: string[];
  compliments: string[];
  eggs: Record<EggId, string>;
  secretUnlocks: Record<string, string>;
  treeWelcome: string[];
  treeWatered: string[];
  treeAlreadyWatered: string[];
  treeHarvest: string[];
  memoryEmpty: string;
  soundtrackEmpty: string;
}

export interface GreetingCopy {
  village: string;
  footerSignature: string;
  footerTagline: string;
}

export interface PersonalConfig {
  meta: {
    title: string;
    description: string;
    shortTitle: string;
    tagline: string;
  };
  people: PeopleConfig;
  intro: IntroConfig;
  greeting: GreetingCopy;
  locations: Record<LocationId, LocationCopy>;
  messages: MessagesConfig;
  games: {
    garden: GardenGameCopy;
    foodie: FoodieGameCopy;
    cafe: CafeGameCopy;
    match: MatchGameCopy;
  };
  steps: {
    title: string;
    subtitle: string;
    reveal: string;
    messages: string[];
    /** Optional editable notes for the interactive objects in the scene. */
    objects?: { id: 'tree' | 'window' | 'noticeboard' | 'stairs' | 'beside'; label: string; note: string }[];
    /** Optional lines shown in Quiet together mode. */
    quietLines?: string[];
  };
  letters: LetterConfig[];
  gardenNotes: LetterConfig[];
  songs: SongConfig[];
  memories: MemoryCategoryConfig[];
  coupons: CouponConfig[];
  seasons: Record<Season, { title: string; subtitle: string; note: string }>;
}

export interface CupOption {
  id: CupId;
  label: string;
  color: string;
}

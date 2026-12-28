/* Shared types for Our Tangerine Days. */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

export type MatchDifficulty = 'easy' | 'medium' | 'hard';

export type CornerKey = 'miss' | 'hug' | 'hungry' | 'smile' | 'cute' | 'kiss' | 'here';

export type AddIn = 'milk' | 'sugar' | 'cardamom' | 'ginger';

export type DrinkId = 'coffee' | 'tea';

export type CupId = 'orange' | 'cream';

export type FoodId =
  | 'biryani'
  | 'pizza'
  | 'burger'
  | 'momos'
  | 'samosa'
  | 'fries'
  | 'icecream'
  | 'chocolate'
  | 'dosa'
  | 'cake'
  | 'noodles'
  | 'strawberry';

export type LocationId =
  | 'garden'
  | 'foodie'
  | 'cafe'
  | 'steps'
  | 'soundtrack'
  | 'kothamalli'
  | 'letters'
  | 'memories'
  | 'seasons'
  | 'winter';

export type AchievementId =
  | 'pavii-foodie'
  | 'gwan-sik-favourite'
  | 'samosa-queen'
  | 'tangerine-collector'
  | 'coffee-date-champion'
  | 'little-miss-high-score'
  | 'kothamalli-superstar'
  | 'royal-cafe-expert'
  | 'keeper-of-our-memories'
  | 'snowmates-forever';

export type EggId =
  | 'moon-goodnight'
  | 'coffee-cups'
  | 'steps-heart'
  | 'butterfly-compliment'
  | 'rare-tangerine'
  | 'signature-hug'
  | 'tree-envelope'
  | 'hold-hands'
  | 'sunshine'
  | 'cafe-samosa'
  | 'soundtrack-secret'
  | 'memory-ticket'
  | 'kothamalli-flower'
  | 'star-wish';

export type AmbienceId = 'countryside' | 'rain' | 'cafe' | 'wind';

export type TreeTheme = 'countryside' | 'sunset' | 'starry' | 'rainy' | 'blossom';

export interface AudioPrefs {
  muted: boolean;
  musicOn: boolean;
  sfxOn: boolean;
  ambienceOn: boolean;
  ambience: AmbienceId;
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
}

export interface MatchRecord {
  moves: number;
  time: number;
}

export interface GardenStats {
  games: number;
  totalCaught: number;
  golden: number;
  hearts: number;
  rare: number;
  bestCombo: number;
  levelsCompleted: number;
}

export interface FoodieStats {
  games: number;
  relaxedGames: number;
  foodsCollected: number;
  bestCombo: number;
  krishnaLove: number;
  foodCounts: Partial<Record<FoodId, number>>;
}

export interface DailyCafeStats {
  date: string;
  orders: number;
  coffees: number;
  teas: number;
  samosas: number;
  perfect: number;
  krishna: number;
  completed: string[];
}

export interface CafeStats {
  ordersServed: number;
  coffees: number;
  teas: number;
  samosas: number;
  biscuits: number;
  krishnaServed: number;
  perfectOrders: number;
  satisfactionTotal: number;
  bestSatisfaction: number;
  daily: DailyCafeStats;
}

export interface MatchStats {
  gamesWon: number;
  totalMoves: number;
  hardWins: number;
}

export interface TreeState {
  growth: number;
  ripe: number;
  waterCount: number;
  harvestCount: number;
  fruitsCollected: number;
  lastWatered: string | null;
  lastVisit: string | null;
  flowers: string[];
  butterflies: string[];
  hearts: number;
  theme: TreeTheme;
  activeDecor: string[];
}

export interface SavedSnowman {
  id: string;
  /** Horizontal position as a fraction (0..1) of the play area width. */
  x: number;
  /** Base ball radius in CSS pixels at the saved scene size. */
  baseR: number;
  headR: number;
  name: 'Ae-sun' | 'Gwan-sik' | null;
  style: number;
}

export interface SnowyDaysState {
  built: number;
  largeBuilt: number;
  /** Cozy mode milestones already awarded (levels 1..5). */
  milestones: number[];
  together: boolean;
  snowmen: SavedSnowman[];
  bestChallenge: number;
}

export interface ProgressState {
  version: 1;
  introComplete: boolean;
  lovePoints: number;
  season: Season;
  equippedAccessory: string | null;
  highScores: {
    garden: number;
    foodie: number;
    foodieRelaxed: number;
    cafe: number;
    match: Record<MatchDifficulty, MatchRecord | null>;
  };
  stats: {
    highScoresBroken: number;
    garden: GardenStats;
    foodie: FoodieStats;
    cafe: CafeStats;
    match: MatchStats;
    kothamalliVisits: number;
  };
  tree: TreeState;
  unlockedLetters: string[];
  openedLetters: string[];
  achievements: AchievementId[];
  favouriteNotes: string[];
  favouriteSongIds: string[];
  snowyDays: SnowyDaysState;
  eggsFound: EggId[];
  rewardsCollected: string[];
  audio: AudioPrefs;
}

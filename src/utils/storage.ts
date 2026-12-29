import type {
  AchievementId,
  AmbienceId,
  AudioPrefs,
  CafeStats,
  EggId,
  FoodId,
  FoodieStats,
  GardenStats,
  MatchDifficulty,
  MatchRecord,
  MatchStats,
  ProgressState,
  SavedSnowman,
  Season,
  SnowyDaysState,
  TreeState,
  TreeTheme,
} from '../types';
import { achievements } from '../config/achievements';
import { getAlwaysAvailableLetterIds } from '../config/letters';
import { toDateKey } from './date';
import { freshDailyCafe } from './progress';
import { INITIAL_GROWTH, INITIAL_RIPE, MAX_GROWTH, TREE_HEART_LIMIT, isTreeTheme } from './tree';

export const STORAGE_KEY = 'our-tangerine-days.progress';
export const BACKUP_KEY = 'our-tangerine-days.progress.corrupt-backup';
export const PROGRESS_VERSION = 1 as const;

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const DIFFICULTIES: MatchDifficulty[] = ['easy', 'medium', 'hard'];
const AMBIENCES: AmbienceId[] = ['countryside', 'rain', 'cafe', 'wind'];
const FOOD_IDS: FoodId[] = [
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
const EGG_IDS: EggId[] = [
  'moon-goodnight',
  'coffee-cups',
  'steps-heart',
  'butterfly-compliment',
  'rare-tangerine',
  'signature-hug',
  'tree-envelope',
  'hold-hands',
  'sunshine',
  'cafe-samosa',
  'soundtrack-secret',
  'memory-ticket',
  'kothamalli-flower',
  'star-wish',
];
const ACHIEVEMENT_IDS = new Set<string>(achievements.map((achievement) => achievement.id));

type Dict = Record<string, unknown>;

const isRecord = (value: unknown): value is Dict =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const asRecord = (value: unknown): Dict => (isRecord(value) ? value : {});

const numberOr = (value: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

const intOr = (value: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number =>
  Math.floor(numberOr(value, fallback, min, max));

const boolOr = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback;

const stringsOr = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];

const unique = <T,>(items: T[]): T[] => [...new Set(items)];

export const defaultAudioPrefs = (): AudioPrefs => ({
  muted: true,
  musicOn: true,
  sfxOn: true,
  ambienceOn: false,
  ambience: 'countryside',
  musicVolume: 0.35,
  sfxVolume: 0.55,
  ambienceVolume: 0.4,
});

export const defaultSnowyDays = (): SnowyDaysState => ({
  built: 0,
  largeBuilt: 0,
  milestones: [],
  together: false,
  snowmen: [],
  bestChallenge: 0,
});

export const defaultTree = (): TreeState => ({
  growth: INITIAL_GROWTH,
  ripe: INITIAL_RIPE,
  waterCount: 0,
  harvestCount: 0,
  fruitsCollected: 0,
  lastWatered: null,
  lastVisit: null,
  flowers: [],
  butterflies: [],
  hearts: 0,
  theme: 'countryside',
  activeDecor: [],
});

export const createDefaultProgress = (): ProgressState => ({
  version: PROGRESS_VERSION,
  introComplete: false,
  lovePoints: 0,
  season: 'spring',
  equippedAccessory: null,
  highScores: {
    garden: 0,
    foodie: 0,
    foodieRelaxed: 0,
    cafe: 0,
    match: { easy: null, medium: null, hard: null },
  },
  stats: {
    highScoresBroken: 0,
    garden: { games: 0, totalCaught: 0, golden: 0, hearts: 0, rare: 0, bestCombo: 0, levelsCompleted: 0 },
    foodie: { games: 0, relaxedGames: 0, foodsCollected: 0, bestCombo: 0, krishnaLove: 0, foodCounts: {} },
    cafe: {
      ordersServed: 0,
      coffees: 0,
      teas: 0,
      samosas: 0,
      biscuits: 0,
      krishnaServed: 0,
      perfectOrders: 0,
      satisfactionTotal: 0,
      bestSatisfaction: 0,
      daily: freshDailyCafe(toDateKey()),
    },
    match: { gamesWon: 0, totalMoves: 0, hardWins: 0 },
    kothamalliVisits: 0,
  },
  tree: defaultTree(),
  unlockedLetters: getAlwaysAvailableLetterIds(),
  openedLetters: [],
  achievements: [],
  favouriteNotes: [],
  favouriteSongIds: [],
  snowyDays: defaultSnowyDays(),
  eggsFound: [],
  rewardsCollected: [],
  audio: defaultAudioPrefs(),
});

const sanitizeMatchRecord = (value: unknown): MatchRecord | null => {
  if (!isRecord(value)) return null;
  if (typeof value.moves !== 'number' || typeof value.time !== 'number') return null;
  return {
    moves: intOr(value.moves, 1, 1, 999),
    time: intOr(value.time, 0, 0, 999_999),
  };
};

const sanitizeGardenStats = (raw: unknown): GardenStats => {
  const r = asRecord(raw);
  return {
    games: intOr(r.games, 0),
    totalCaught: intOr(r.totalCaught, 0),
    golden: intOr(r.golden, 0),
    hearts: intOr(r.hearts, 0),
    rare: intOr(r.rare, 0),
    bestCombo: intOr(r.bestCombo, 0),
    levelsCompleted: intOr(r.levelsCompleted, 0),
  };
};

const sanitizeFoodieStats = (raw: unknown): FoodieStats => {
  const r = asRecord(raw);
  const rawCounts = asRecord(r.foodCounts);
  const foodCounts: Partial<Record<FoodId, number>> = {};
  for (const id of FOOD_IDS) {
    if (typeof rawCounts[id] === 'number') {
      foodCounts[id] = intOr(rawCounts[id], 0, 0, 1_000_000);
    }
  }
  return {
    games: intOr(r.games, 0),
    relaxedGames: intOr(r.relaxedGames, 0),
    foodsCollected: intOr(r.foodsCollected, 0),
    bestCombo: intOr(r.bestCombo, 0),
    krishnaLove: intOr(r.krishnaLove, 0),
    foodCounts,
  };
};

const sanitizeCafeStats = (raw: unknown): CafeStats => {
  const r = asRecord(raw);
  const dailyRaw = asRecord(r.daily);
  const today = toDateKey();
  const dailyDate = typeof dailyRaw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dailyRaw.date) ? dailyRaw.date : today;
  const dailyBase = freshDailyCafe(dailyDate);
  return {
    ordersServed: intOr(r.ordersServed, 0),
    coffees: intOr(r.coffees, 0),
    teas: intOr(r.teas, 0),
    samosas: intOr(r.samosas, 0),
    biscuits: intOr(r.biscuits, 0),
    krishnaServed: intOr(r.krishnaServed, 0),
    perfectOrders: intOr(r.perfectOrders, 0),
    satisfactionTotal: intOr(r.satisfactionTotal, 0),
    bestSatisfaction: intOr(r.bestSatisfaction, 0, 0, 100),
    daily: {
      ...dailyBase,
      orders: intOr(dailyRaw.orders, 0),
      coffees: intOr(dailyRaw.coffees, 0),
      teas: intOr(dailyRaw.teas, 0),
      samosas: intOr(dailyRaw.samosas, 0),
      perfect: intOr(dailyRaw.perfect, 0),
      krishna: intOr(dailyRaw.krishna, 0),
      completed: unique(stringsOr(dailyRaw.completed)),
    },
  };
};

const sanitizeMatchStats = (raw: unknown): MatchStats => {
  const r = asRecord(raw);
  return {
    gamesWon: intOr(r.gamesWon, 0),
    totalMoves: intOr(r.totalMoves, 0),
    hardWins: intOr(r.hardWins, 0),
  };
};

const sanitizeSnowman = (raw: unknown, index: number): SavedSnowman | null => {
  if (!isRecord(raw)) return null;
  const name = raw.name === 'Ae-sun' || raw.name === 'Gwan-sik' ? raw.name : null;
  const baseR = numberOr(raw.baseR, 0, 6, 140);
  const headR = numberOr(raw.headR, 0, 4, 120);
  if (baseR <= 0 || headR <= 0) return null;
  return {
    id: typeof raw.id === 'string' && raw.id ? raw.id : `snowman-${index + 1}`,
    x: numberOr(raw.x, 0.5, 0.06, 0.94),
    baseR,
    headR,
    name,
    style: intOr(raw.style, 0, 0, 5),
  };
};

const sanitizeSnowyDays = (raw: unknown): SnowyDaysState => {
  const r = asRecord(raw);
  const milestones = unique(
    (Array.isArray(r.milestones) ? r.milestones : [])
      .filter((item): item is number => typeof item === 'number' && Number.isInteger(item) && item >= 1 && item <= 5),
  );
  const snowmen = (Array.isArray(r.snowmen) ? r.snowmen : [])
    .map((item, index) => sanitizeSnowman(item, index))
    .filter((item): item is SavedSnowman => item !== null)
    .slice(-40);
  const together = boolOr(r.together, false) || milestones.includes(4);
  return {
    built: Math.max(intOr(r.built, snowmen.length), snowmen.length),
    largeBuilt: intOr(r.largeBuilt, 0),
    milestones,
    together,
    snowmen,
    bestChallenge: intOr(r.bestChallenge, 0, 0, 9999),
  };
};

const sanitizeTree = (raw: unknown): TreeState => {
  const r = asRecord(raw);
  const theme = isTreeTheme(r.theme) ? (r.theme as TreeTheme) : 'countryside';
  return {
    growth: intOr(r.growth, INITIAL_GROWTH, 0, MAX_GROWTH),
    ripe: intOr(r.ripe, INITIAL_RIPE, 0, 9999),
    waterCount: intOr(r.waterCount, 0),
    harvestCount: intOr(r.harvestCount, 0),
    fruitsCollected: intOr(r.fruitsCollected, 0),
    lastWatered: typeof r.lastWatered === 'string' ? r.lastWatered : null,
    lastVisit: typeof r.lastVisit === 'string' ? r.lastVisit : null,
    flowers: unique(stringsOr(r.flowers)),
    butterflies: unique(stringsOr(r.butterflies)),
    hearts: intOr(r.hearts, 0, 0, TREE_HEART_LIMIT),
    theme,
    activeDecor: unique(stringsOr(r.activeDecor)),
  };
};

const sanitizeAudio = (raw: unknown): AudioPrefs => {
  const r = asRecord(raw);
  const d = defaultAudioPrefs();
  return {
    muted: boolOr(r.muted, d.muted),
    musicOn: boolOr(r.musicOn, d.musicOn),
    sfxOn: boolOr(r.sfxOn, d.sfxOn),
    ambienceOn: boolOr(r.ambienceOn, d.ambienceOn),
    ambience: AMBIENCES.includes(r.ambience as AmbienceId) ? (r.ambience as AmbienceId) : d.ambience,
    musicVolume: numberOr(r.musicVolume, d.musicVolume, 0, 1),
    sfxVolume: numberOr(r.sfxVolume, d.sfxVolume, 0, 1),
    ambienceVolume: numberOr(r.ambienceVolume, d.ambienceVolume, 0, 1),
  };
};

/** Merge unknown saved data with safe defaults. Never throws. */
export function sanitizeProgress(input: unknown): ProgressState {
  const d = createDefaultProgress();
  if (!isRecord(input)) return d;

  const highScoresRaw = asRecord(input.highScores);
  const matchScoresRaw = asRecord(highScoresRaw.match);
  const statsRaw = asRecord(input.stats);
  const audio = sanitizeAudio(input.audio);
  const achievementsRaw = stringsOr(input.achievements).filter((id): id is AchievementId => ACHIEVEMENT_IDS.has(id));
  const eggsFound = stringsOr(input.eggsFound).filter((id): id is EggId => EGG_IDS.includes(id as EggId));

  return {
    version: PROGRESS_VERSION,
    introComplete: boolOr(input.introComplete, d.introComplete),
    lovePoints: intOr(input.lovePoints, d.lovePoints, 0, 10_000_000),
    season: SEASONS.includes(input.season as Season) ? (input.season as Season) : d.season,
    equippedAccessory: typeof input.equippedAccessory === 'string' ? input.equippedAccessory : null,
    highScores: {
      garden: intOr(highScoresRaw.garden, 0),
      foodie: intOr(highScoresRaw.foodie, 0),
      foodieRelaxed: intOr(highScoresRaw.foodieRelaxed, 0),
      cafe: intOr(highScoresRaw.cafe, 0),
      match: {
        easy: sanitizeMatchRecord(matchScoresRaw.easy) ?? d.highScores.match.easy,
        medium: sanitizeMatchRecord(matchScoresRaw.medium) ?? d.highScores.match.medium,
        hard: sanitizeMatchRecord(matchScoresRaw.hard) ?? d.highScores.match.hard,
      },
    },
    stats: {
      highScoresBroken: intOr(statsRaw.highScoresBroken, 0),
      garden: sanitizeGardenStats(statsRaw.garden),
      foodie: sanitizeFoodieStats(statsRaw.foodie),
      cafe: sanitizeCafeStats(statsRaw.cafe),
      match: sanitizeMatchStats(statsRaw.match),
      kothamalliVisits: intOr(statsRaw.kothamalliVisits, 0),
    },
    tree: sanitizeTree(input.tree),
    unlockedLetters: unique([...getAlwaysAvailableLetterIds(), ...stringsOr(input.unlockedLetters)]),
    openedLetters: unique(stringsOr(input.openedLetters)),
    achievements: unique(achievementsRaw),
    favouriteNotes: unique(stringsOr(input.favouriteNotes)),
    // Migrate the old single favourite to the new list of favourite songs.
    favouriteSongIds: unique([
      ...stringsOr(input.favouriteSongIds),
      ...(typeof input.favouriteSongId === 'string' && input.favouriteSongId ? [input.favouriteSongId] : []),
    ]),
    snowyDays: sanitizeSnowyDays(input.snowyDays),
    eggsFound: unique(eggsFound),
    rewardsCollected: unique(stringsOr(input.rewardsCollected)),
    audio,
  };
}

const backupCorrupt = (raw: string | null): void => {
  if (!raw) return;
  try {
    window.localStorage.setItem(BACKUP_KEY, raw);
  } catch {
    // Storage may be unavailable or full. Loading still continues with defaults.
  }
};

export const loadProgress = (): ProgressState => {
  if (typeof window === 'undefined') return createDefaultProgress();
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) {
      backupCorrupt(raw);
      return createDefaultProgress();
    }
    if (typeof parsed.version === 'number' && parsed.version > PROGRESS_VERSION) {
      // Do not silently overwrite a save from a newer version.
      backupCorrupt(raw);
      return createDefaultProgress();
    }
    return sanitizeProgress(parsed);
  } catch {
    backupCorrupt(raw);
    return createDefaultProgress();
  }
};

export const saveProgress = (state: ProgressState): void => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private browsing or full storage: the app keeps working in memory.
  }
};

export const exportProgressJson = (state: ProgressState): string => JSON.stringify(state, null, 2);

export interface ImportResult {
  ok: boolean;
  state?: ProgressState;
  error?: string;
}

export const parseImportedProgress = (text: string): ImportResult => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Aiyo, that file did not open. Please choose a saved progress JSON file.' };
  }
  if (!isRecord(parsed)) {
    return { ok: false, error: 'That file does not look like a saved little world.' };
  }
  if (typeof parsed.version === 'number' && parsed.version > PROGRESS_VERSION) {
    return { ok: false, error: 'That save is from a newer version. Please update the app first.' };
  }
  const looksLikeProgress =
    'lovePoints' in parsed || 'stats' in parsed || 'tree' in parsed || 'highScores' in parsed || 'achievements' in parsed;
  if (!looksLikeProgress) {
    return { ok: false, error: 'That file does not look like a saved little world.' };
  }
  try {
    return { ok: true, state: sanitizeProgress(parsed) };
  } catch {
    return { ok: false, error: 'That save is a little tangled. Try exporting a fresh copy.' };
  }
};

export const isMatchDifficulty = (value: string): value is MatchDifficulty =>
  DIFFICULTIES.includes(value as MatchDifficulty);

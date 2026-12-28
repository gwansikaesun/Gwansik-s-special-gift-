import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type {
  AchievementId,
  AddIn,
  AudioPrefs,
  DailyCafeStats,
  DrinkId,
  EggId,
  FoodId,
  ProgressState,
  SavedSnowman,
  Season,
  TreeTheme,
} from '../types';
import type { LetterConfig } from '../config/schema';
import { achievements, type AchievementConfig } from '../config/achievements';
import { getDailyChallenges, type CafeChallenge } from '../config/cafeChallenges';
import { dailyNotes, eggMessages } from '../config/messages';
import { gardenNotes, getLetterById, isLetterUnlocked } from '../config/letters';
import { getReward, isRewardUnlocked } from '../config/rewards';
import {
  MAX_SAVED_SNOWMEN,
  SNOWY_MILESTONES,
  TOGETHER_DISTANCE_FRACTION,
  type SnowyMilestone,
} from '../config/snowy';
import { songs } from '../config/songs';
import { toDateKey, daysBetweenKeys } from '../utils/date';
import { finalizeProgress, freshDailyCafe } from '../utils/progress';
import {
  createDefaultProgress,
  exportProgressJson,
  loadProgress,
  parseImportedProgress,
  saveProgress,
  type ImportResult,
} from '../utils/storage';
import { MAX_GROWTH, TREE_HEART_LIMIT, getFlower, isTreeTheme } from '../utils/tree';
import { useToast } from './ToastContext';

export interface GardenResultPayload {
  score: number;
  caught: number;
  golden: number;
  hearts: number;
  rare: number;
  bestCombo: number;
  levelsCompleted: number;
}

export interface FoodieResultPayload {
  score: number;
  foods: number;
  maxCombo: number;
  krishnaLove: number;
  relaxed: boolean;
  foodCounts: Partial<Record<FoodId, number>>;
}

export interface CafeOrderPayload {
  drink: DrinkId;
  ingredients: AddIn[];
  snacks: { samosa: number; biscuit: number };
  isKrishna: boolean;
  perfect: boolean;
  partial: boolean;
  satisfaction: number;
  baseLovePoints: number;
}

export interface CafeShiftPayload {
  lovePointsEarned: number;
  ordersServed: number;
}

export interface MatchResultPayload {
  difficulty: 'easy' | 'medium' | 'hard';
  moves: number;
  seconds: number;
}

export interface VisitTreeResult {
  daysAway: number;
  bonusTangerines: number;
  welcomeBack: boolean;
}

export interface WaterTreeResult {
  watered: boolean;
  grew: boolean;
  lovePointsEarned: number;
  newButterflies: string[];
}

export interface OpenLetterResult {
  ok: boolean;
  newlyOpened: boolean;
}

interface ProgressContextValue {
  state: ProgressState;
  markIntroComplete: () => void;
  setSeason: (season: Season) => void;
  updateAudio: (partial: Partial<AudioPrefs>) => void;
  toggleFavouriteNote: (noteId: string) => void;
  toggleFavouriteSong: (songId: string) => void;
  /** Add a finished snowman, award any newly reached cozy milestones once, and save the scene. */
  recordSnowman: (payload: {
    snowman: SavedSnowman;
    large: boolean;
    /** Existing snowmen whose names change when a pair is placed together. */
    renamed?: { id: string; name: 'Ae-sun' | 'Gwan-sik' }[];
  }) => {
    newMilestones: SnowyMilestone[];
    togetherNow: boolean;
  };
  /** Save a new personal best for the 120-second snowman challenge. */
  recordSnowyChallenge: (count: number) => { newBest: boolean; best: number };
  discoverEgg: (eggId: EggId) => boolean;
  openLetter: (letterId: string) => OpenLetterResult;
  recordGarden: (payload: GardenResultPayload) => {
    newHighScore: boolean;
    lovePointsEarned: number;
    unlockedNotes: LetterConfig[];
  };
  recordFoodie: (payload: FoodieResultPayload) => { newHighScore: boolean; lovePointsEarned: number };
  recordCafeOrder: (payload: CafeOrderPayload) => {
    lovePointsEarned: number;
    completedChallenges: CafeChallenge[];
  };
  recordCafeShift: (payload: CafeShiftPayload) => { newBest: boolean; best: number };
  recordMatch: (payload: MatchResultPayload) => { newRecord: boolean; lovePointsEarned: number };
  recordKothamalliVisit: () => number;
  visitTree: () => VisitTreeResult;
  waterTree: () => WaterTreeResult;
  harvestTree: () => { harvested: number; lovePointsEarned: number };
  toggleFlower: (flowerId: string) => boolean;
  addTreeHeart: () => boolean;
  setTreeTheme: (theme: TreeTheme) => void;
  toggleGardenDecor: (decorId: string) => boolean;
  equipAccessory: (accessoryId: string) => boolean;
  collectReward: (rewardId: string) => boolean;
  exportProgress: () => string;
  importProgress: (text: string) => ImportResult;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

interface CommitResult {
  prev: ProgressState;
  state: ProgressState;
  newAchievements: AchievementConfig[];
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { addToast } = useToast();
  const [state, setState] = useState<ProgressState>(() => finalizeProgress(loadProgress()));
  const stateRef = useRef<ProgressState>(state);

  useEffect(() => {
    saveProgress(state);
  }, [state]);

  const commit = useCallback(
    (updater: (prev: ProgressState) => ProgressState): CommitResult => {
      const prev = stateRef.current;
      const raw = updater(prev);
      if (raw === prev) {
        return { prev, state: prev, newAchievements: [] };
      }
      const next = finalizeProgress(raw);
      stateRef.current = next;
      setState(next);

      const newAchievements = achievements.filter(
        (achievement) => next.achievements.includes(achievement.id) && !prev.achievements.includes(achievement.id),
      );
      for (const achievement of newAchievements) {
        addToast(
          achievement.loveReward > 0
            ? `${achievement.title} unlocked! +${achievement.loveReward} Love Points`
            : `${achievement.title} unlocked!`,
          {
            tone: 'achievement',
            duration: 5200,
          },
        );
      }
      return { prev, state: next, newAchievements };
    },
    [addToast],
  );

  const markIntroComplete = useCallback(() => {
    commit((prev) => (prev.introComplete ? prev : { ...prev, introComplete: true }));
  }, [commit]);

  const setSeason = useCallback(
    (season: Season) => {
      commit((prev) => (prev.season === season ? prev : { ...prev, season }));
    },
    [commit],
  );

  const updateAudio = useCallback(
    (partial: Partial<AudioPrefs>) => {
      commit((prev) => {
        const nextAudio: AudioPrefs = { ...prev.audio, ...partial };
        nextAudio.musicVolume = Math.max(0, Math.min(1, nextAudio.musicVolume));
        nextAudio.sfxVolume = Math.max(0, Math.min(1, nextAudio.sfxVolume));
        nextAudio.ambienceVolume = Math.max(0, Math.min(1, nextAudio.ambienceVolume));
        if (!['countryside', 'rain', 'cafe', 'wind'].includes(nextAudio.ambience)) {
          nextAudio.ambience = prev.audio.ambience;
        }
        return { ...prev, audio: nextAudio };
      });
    },
    [commit],
  );

  const toggleFavouriteNote = useCallback(
    (noteId: string) => {
      if (!dailyNotes.some((note) => note.id === noteId)) return;
      commit((prev) => {
        const has = prev.favouriteNotes.includes(noteId);
        return {
          ...prev,
          favouriteNotes: has ? prev.favouriteNotes.filter((id) => id !== noteId) : [...prev.favouriteNotes, noteId],
        };
      });
    },
    [commit],
  );

  const toggleFavouriteSong = useCallback(
    (songId: string) => {
      if (!songs.some((song) => song.id === songId)) return;
      commit((prev) => {
        const has = prev.favouriteSongIds.includes(songId);
        return {
          ...prev,
          favouriteSongIds: has
            ? prev.favouriteSongIds.filter((id) => id !== songId)
            : [...prev.favouriteSongIds, songId],
        };
      });
    },
    [commit],
  );

  const recordSnowman = useCallback(
    (payload: {
      snowman: SavedSnowman;
      large: boolean;
      renamed?: { id: string; name: 'Ae-sun' | 'Gwan-sik' }[];
    }) => {
      let newMilestones: SnowyMilestone[] = [];
      let togetherNow = false;
      commit((prev) => {
        const current = prev.snowyDays;
        if (current.snowmen.some((item) => item.id === payload.snowman.id)) return prev;
        const built = current.built + 1;
        const largeBuilt = current.largeBuilt + (payload.large ? 1 : 0);
        const beside = current.snowmen.some(
          (item) =>
            item.id !== payload.snowman.id && Math.abs(item.x - payload.snowman.x) <= TOGETHER_DISTANCE_FRACTION,
        );
        const together = current.together || beside;
        togetherNow = beside && !current.together;

        const earned = new Set(current.milestones);
        if (built >= 1) earned.add(1);
        if (largeBuilt >= 1) earned.add(2);
        if (built >= 2) earned.add(3);
        if (together) earned.add(4);
        if (built >= 5) earned.add(5);
        newMilestones = SNOWY_MILESTONES.filter(
          (milestone) => earned.has(milestone.level) && !current.milestones.includes(milestone.level),
        );
        const lp = newMilestones.reduce((sum, milestone) => sum + milestone.lp, 0);
        const renameMap = new Map((payload.renamed ?? []).map((item) => [item.id, item.name]));
        const snowmen = [...current.snowmen.map((item) => (renameMap.has(item.id) ? { ...item, name: renameMap.get(item.id)! } : item)), payload.snowman].slice(
          -MAX_SAVED_SNOWMEN,
        );

        return {
          ...prev,
          lovePoints: prev.lovePoints + lp,
          snowyDays: {
            ...current,
            built,
            largeBuilt,
            together,
            milestones: SNOWY_MILESTONES.map((milestone) => milestone.level).filter((level) => earned.has(level)),
            snowmen,
          },
        };
      });
      for (const milestone of newMilestones) {
        addToast(`Level ${milestone.level} — ${milestone.title}! +${milestone.lp} Love Points`, {
          tone: 'reward',
          duration: 4800,
        });
      }
      return { newMilestones, togetherNow };
    },
    [addToast, commit],
  );

  const recordSnowyChallenge = useCallback(
    (count: number) => {
      let newBest = false;
      const result = commit((prev) => {
        const safeCount = Math.max(0, Math.floor(count));
        if (safeCount <= prev.snowyDays.bestChallenge) return prev;
        newBest = true;
        return {
          ...prev,
          snowyDays: { ...prev.snowyDays, bestChallenge: safeCount },
        };
      });
      return { newBest, best: result.state.snowyDays.bestChallenge };
    },
    [commit],
  );

  const discoverEgg = useCallback(
    (eggId: EggId): boolean => {
      let isNew = false;
      commit((prev) => {
        if (prev.eggsFound.includes(eggId)) return prev;
        isNew = true;
        return {
          ...prev,
          eggsFound: [...prev.eggsFound, eggId],
          lovePoints: prev.lovePoints + 5,
        };
      });
      if (isNew) {
        addToast(`${eggMessages[eggId] ?? 'A little secret found.'} · +5 Love Points`, {
          tone: 'secret',
          duration: 5400,
        });
      }
      return isNew;
    },
    [addToast, commit],
  );

  const openLetter = useCallback(
    (letterId: string): OpenLetterResult => {
      let ok = false;
      let newlyOpened = false;
      const letter = getLetterById(letterId);
      if (!letter) return { ok: false, newlyOpened: false };

      commit((prev) => {
        if (!isLetterUnlocked(letter, prev.unlockedLetters, prev.achievements)) return prev;
        ok = true;
        if (prev.openedLetters.includes(letterId)) return prev;
        newlyOpened = true;
        return {
          ...prev,
          openedLetters: [...prev.openedLetters, letterId],
          unlockedLetters: prev.unlockedLetters.includes(letterId)
            ? prev.unlockedLetters
            : [...prev.unlockedLetters, letterId],
        };
      });
      return { ok, newlyOpened };
    },
    [commit],
  );

  const recordGarden = useCallback(
    (payload: GardenResultPayload) => {
      let newHighScore = false;
      let unlockedNotes: LetterConfig[] = [];

      const result = commit((prev) => {
        const previousBest = prev.highScores.garden;
        newHighScore = payload.score > previousBest;

        let unlocked = prev.unlockedLetters;
        const newNoteIds: string[] = [];
        const rareCount = Math.max(0, Math.floor(payload.rare));
        for (let index = 0; index < rareCount; index += 1) {
          const nextNote = gardenNotes.find((note) => !unlocked.includes(note.id));
          if (nextNote) {
            unlocked = [...unlocked, nextNote.id];
            newNoteIds.push(nextNote.id);
          }
        }
        unlockedNotes = gardenNotes.filter((note) => newNoteIds.includes(note.id));

        const baseLove = payload.score > 0 ? Math.max(1, Math.floor(payload.score / 10)) : 0;
        const bonus = newHighScore && payload.score > 0 ? 5 : 0;

        return {
          ...prev,
          lovePoints: prev.lovePoints + baseLove + bonus,
          unlockedLetters: unlocked,
          highScores: { ...prev.highScores, garden: Math.max(previousBest, payload.score) },
          stats: {
            ...prev.stats,
            highScoresBroken: prev.stats.highScoresBroken + (newHighScore && payload.score > 0 ? 1 : 0),
            garden: {
              ...prev.stats.garden,
              games: prev.stats.garden.games + 1,
              totalCaught: prev.stats.garden.totalCaught + Math.max(0, payload.caught),
              golden: prev.stats.garden.golden + Math.max(0, payload.golden),
              hearts: prev.stats.garden.hearts + Math.max(0, payload.hearts),
              rare: prev.stats.garden.rare + rareCount,
              bestCombo: Math.max(prev.stats.garden.bestCombo, payload.bestCombo),
              levelsCompleted: prev.stats.garden.levelsCompleted + Math.max(0, payload.levelsCompleted),
            },
          },
        };
      });

      return {
        newHighScore,
        lovePointsEarned: result.state.lovePoints - result.prev.lovePoints,
        unlockedNotes,
      };
    },
    [commit],
  );

  const recordFoodie = useCallback(
    (payload: FoodieResultPayload) => {
      let newHighScore = false;
      const result = commit((prev) => {
        const previousBest = payload.relaxed ? prev.highScores.foodieRelaxed : prev.highScores.foodie;
        newHighScore = payload.score > previousBest;
        const baseLove = payload.score > 0 ? Math.max(2, Math.floor(payload.score / 25)) : 0;
        const bonus = newHighScore && payload.score > 0 ? 5 : 0;

        const foodCounts = { ...prev.stats.foodie.foodCounts };
        for (const [foodId, count] of Object.entries(payload.foodCounts)) {
          if (typeof count === 'number' && count > 0) {
            const key = foodId as FoodId;
            foodCounts[key] = (foodCounts[key] ?? 0) + count;
          }
        }

        const nextHighScores = payload.relaxed
          ? { ...prev.highScores, foodieRelaxed: Math.max(previousBest, payload.score) }
          : { ...prev.highScores, foodie: Math.max(previousBest, payload.score) };

        return {
          ...prev,
          lovePoints: prev.lovePoints + baseLove + bonus,
          highScores: nextHighScores,
          stats: {
            ...prev.stats,
            highScoresBroken: prev.stats.highScoresBroken + (newHighScore && payload.score > 0 ? 1 : 0),
            foodie: {
              ...prev.stats.foodie,
              games: prev.stats.foodie.games + 1,
              relaxedGames: prev.stats.foodie.relaxedGames + (payload.relaxed ? 1 : 0),
              foodsCollected: prev.stats.foodie.foodsCollected + Math.max(0, payload.foods),
              bestCombo: Math.max(prev.stats.foodie.bestCombo, payload.maxCombo),
              krishnaLove: prev.stats.foodie.krishnaLove + Math.max(0, payload.krishnaLove),
              foodCounts,
            },
          },
        };
      });

      return { newHighScore, lovePointsEarned: result.state.lovePoints - result.prev.lovePoints };
    },
    [commit],
  );

  const recordCafeOrder = useCallback(
    (payload: CafeOrderPayload) => {
      const today = toDateKey();
      let completedChallenges: CafeChallenge[] = [];

      const result = commit((prev) => {
        const previousCafe = prev.stats.cafe;
        const baseDaily = previousCafe.daily.date === today ? previousCafe.daily : freshDailyCafe(today);

        let daily: DailyCafeStats = {
          ...baseDaily,
          orders: baseDaily.orders + 1,
          coffees: baseDaily.coffees + (payload.drink === 'coffee' ? 1 : 0),
          teas: baseDaily.teas + (payload.drink === 'tea' ? 1 : 0),
          samosas: baseDaily.samosas + Math.max(0, payload.snacks.samosa),
          perfect: baseDaily.perfect + (payload.perfect ? 1 : 0),
          krishna: baseDaily.krishna + (payload.isKrishna ? 1 : 0),
        };

        const todaysChallenges = getDailyChallenges(today);
        let challengeBonus = 0;
        const newlyCompleted: string[] = [];
        for (const challenge of todaysChallenges) {
          if (!daily.completed.includes(challenge.id) && daily[challenge.metric] >= challenge.target) {
            newlyCompleted.push(challenge.id);
            challengeBonus += challenge.reward;
          }
        }
        if (newlyCompleted.length > 0) {
          daily = { ...daily, completed: [...daily.completed, ...newlyCompleted] };
        }
        completedChallenges = todaysChallenges.filter((challenge) => newlyCompleted.includes(challenge.id));

        const cafe = {
          ...previousCafe,
          ordersServed: previousCafe.ordersServed + 1,
          coffees: previousCafe.coffees + (payload.drink === 'coffee' ? 1 : 0),
          teas: previousCafe.teas + (payload.drink === 'tea' ? 1 : 0),
          samosas: previousCafe.samosas + Math.max(0, payload.snacks.samosa),
          biscuits: previousCafe.biscuits + Math.max(0, payload.snacks.biscuit),
          krishnaServed: previousCafe.krishnaServed + (payload.isKrishna ? 1 : 0),
          perfectOrders: previousCafe.perfectOrders + (payload.perfect ? 1 : 0),
          satisfactionTotal: previousCafe.satisfactionTotal + Math.max(0, Math.min(100, payload.satisfaction)),
          bestSatisfaction: Math.max(previousCafe.bestSatisfaction, Math.max(0, Math.min(100, payload.satisfaction))),
          daily,
        };

        return {
          ...prev,
          lovePoints: prev.lovePoints + Math.max(0, payload.baseLovePoints) + challengeBonus,
          stats: { ...prev.stats, cafe },
        };
      });

      for (const challenge of completedChallenges) {
        addToast(`Daily challenge complete: ${challenge.label}! +${challenge.reward} Love Points`, {
          tone: 'reward',
          duration: 5000,
        });
      }

      return {
        lovePointsEarned: result.state.lovePoints - result.prev.lovePoints,
        completedChallenges,
      };
    },
    [addToast, commit],
  );

  const recordCafeShift = useCallback(
    (payload: CafeShiftPayload) => {
      let newBest = false;
      const result = commit((prev) => {
        newBest = payload.ordersServed > 0 && payload.lovePointsEarned > prev.highScores.cafe;
        if (!newBest) return prev;
        return {
          ...prev,
          highScores: { ...prev.highScores, cafe: payload.lovePointsEarned },
        };
      });
      return { newBest, best: result.state.highScores.cafe };
    },
    [commit],
  );

  const recordMatch = useCallback(
    (payload: MatchResultPayload) => {
      let newRecord = false;
      const result = commit((prev) => {
        const previousRecord = prev.highScores.match[payload.difficulty];
        newRecord =
          !previousRecord ||
          payload.moves < previousRecord.moves ||
          (payload.moves === previousRecord.moves && payload.seconds < previousRecord.time);

        const baseLove = payload.difficulty === 'easy' ? 12 : payload.difficulty === 'medium' ? 20 : 30;
        const love = baseLove + (newRecord ? 5 : 0);

        const nextMatchScores = newRecord
          ? {
              ...prev.highScores.match,
              [payload.difficulty]: { moves: payload.moves, time: payload.seconds },
            }
          : prev.highScores.match;

        return {
          ...prev,
          lovePoints: prev.lovePoints + love,
          highScores: { ...prev.highScores, match: nextMatchScores },
          stats: {
            ...prev.stats,
            highScoresBroken: prev.stats.highScoresBroken + (newRecord ? 1 : 0),
            match: {
              gamesWon: prev.stats.match.gamesWon + 1,
              totalMoves: prev.stats.match.totalMoves + payload.moves,
              hardWins: prev.stats.match.hardWins + (payload.difficulty === 'hard' ? 1 : 0),
            },
          },
        };
      });

      return { newRecord, lovePointsEarned: result.state.lovePoints - result.prev.lovePoints };
    },
    [commit],
  );

  const recordKothamalliVisit = useCallback(() => {
    const result = commit((prev) => ({
      ...prev,
      stats: { ...prev.stats, kothamalliVisits: prev.stats.kothamalliVisits + 1 },
    }));
    return result.state.stats.kothamalliVisits;
  }, [commit]);

  const visitTree = useCallback((): VisitTreeResult => {
    const today = toDateKey();
    let outcome: VisitTreeResult = { daysAway: 0, bonusTangerines: 0, welcomeBack: false };

    commit((prev) => {
      const lastVisit = prev.tree.lastVisit;
      if (lastVisit === today) return prev;
      const daysAway = lastVisit ? Math.max(0, daysBetweenKeys(lastVisit, today)) : 0;
      const bonus = lastVisit && daysAway >= 3 ? 2 : 0;
      outcome = { daysAway, bonusTangerines: bonus, welcomeBack: bonus > 0 };
      return {
        ...prev,
        tree: {
          ...prev.tree,
          lastVisit: today,
          ripe: prev.tree.ripe + bonus,
        },
      };
    });

    return outcome;
  }, [commit]);

  const waterTree = useCallback((): WaterTreeResult => {
    const today = toDateKey();
    let watered = false;
    let grew = false;

    const result = commit((prev) => {
      if (prev.tree.lastWatered === today) return prev;
      watered = true;
      const newGrowth = Math.min(MAX_GROWTH, prev.tree.growth + 3);
      grew = newGrowth > prev.tree.growth;
      return {
        ...prev,
        lovePoints: prev.lovePoints + 2,
        tree: {
          ...prev.tree,
          growth: newGrowth,
          ripe: prev.tree.ripe + 1,
          waterCount: prev.tree.waterCount + 1,
          lastWatered: today,
        },
      };
    });

    const newButterflies = result.state.tree.butterflies.filter(
      (id) => !result.prev.tree.butterflies.includes(id),
    );

    return {
      watered,
      grew,
      lovePointsEarned: result.state.lovePoints - result.prev.lovePoints,
      newButterflies,
    };
  }, [commit]);

  const harvestTree = useCallback(() => {
    let harvested = 0;
    const result = commit((prev) => {
      harvested = prev.tree.ripe;
      if (harvested <= 0) return prev;
      return {
        ...prev,
        lovePoints: prev.lovePoints + harvested * 2,
        tree: {
          ...prev.tree,
          ripe: 0,
          harvestCount: prev.tree.harvestCount + 1,
          fruitsCollected: prev.tree.fruitsCollected + harvested,
        },
      };
    });
    return {
      harvested,
      lovePointsEarned: result.state.lovePoints - result.prev.lovePoints,
    };
  }, [commit]);

  const toggleFlower = useCallback(
    (flowerId: string): boolean => {
      const flower = getFlower(flowerId);
      if (!flower) return false;
      let changed = false;
      commit((prev) => {
        if (prev.tree.growth < flower.minGrowth) return prev;
        changed = true;
        const isPlanted = prev.tree.flowers.includes(flowerId);
        return {
          ...prev,
          tree: {
            ...prev.tree,
            flowers: isPlanted
              ? prev.tree.flowers.filter((id) => id !== flowerId)
              : [...prev.tree.flowers, flowerId],
          },
        };
      });
      return changed;
    },
    [commit],
  );

  const addTreeHeart = useCallback((): boolean => {
    let added = false;
    commit((prev) => {
      if (prev.tree.hearts >= TREE_HEART_LIMIT) return prev;
      added = true;
      return {
        ...prev,
        tree: { ...prev.tree, hearts: prev.tree.hearts + 1 },
      };
    });
    return added;
  }, [commit]);

  const setTreeTheme = useCallback(
    (theme: TreeTheme) => {
      if (!isTreeTheme(theme)) return;
      commit((prev) => (prev.tree.theme === theme ? prev : { ...prev, tree: { ...prev.tree, theme } }));
    },
    [commit],
  );

  const toggleGardenDecor = useCallback(
    (decorId: string): boolean => {
      const reward = getReward(decorId);
      if (!reward || reward.type !== 'decoration') return false;
      let changed = false;
      commit((prev) => {
        if (!isRewardUnlocked(reward, prev)) return prev;
        changed = true;
        const isActive = prev.tree.activeDecor.includes(decorId);
        return {
          ...prev,
          tree: {
            ...prev.tree,
            activeDecor: isActive
              ? prev.tree.activeDecor.filter((id) => id !== decorId)
              : [...prev.tree.activeDecor, decorId],
          },
        };
      });
      return changed;
    },
    [commit],
  );

  const equipAccessory = useCallback(
    (accessoryId: string): boolean => {
      const reward = getReward(accessoryId);
      if (!reward || reward.type !== 'accessory') return false;
      let changed = false;
      commit((prev) => {
        if (!isRewardUnlocked(reward, prev)) return prev;
        changed = true;
        return {
          ...prev,
          equippedAccessory: prev.equippedAccessory === accessoryId ? null : accessoryId,
        };
      });
      return changed;
    },
    [commit],
  );

  const collectReward = useCallback(
    (rewardId: string): boolean => {
      const reward = getReward(rewardId);
      if (!reward || !reward.collectible) return false;
      let collected = false;
      commit((prev) => {
        if (!isRewardUnlocked(reward, prev) || prev.rewardsCollected.includes(rewardId)) return prev;
        collected = true;
        return { ...prev, rewardsCollected: [...prev.rewardsCollected, rewardId] };
      });
      if (collected) {
        addToast('Kept safely in your collection. 🤍', { tone: 'reward', duration: 3600 });
      }
      return collected;
    },
    [addToast, commit],
  );

  const exportProgress = useCallback((): string => exportProgressJson(stateRef.current), []);

  const importProgress = useCallback(
    (text: string): ImportResult => {
      const parsed = parseImportedProgress(text);
      if (!parsed.ok || !parsed.state) return parsed;
      const next = finalizeProgress(parsed.state);
      stateRef.current = next;
      setState(next);
      saveProgress(next);
      addToast('Welcome back — your little world is restored. 🤍', { tone: 'love', duration: 4800 });
      return { ok: true, state: next };
    },
    [addToast],
  );

  const resetProgress = useCallback(() => {
    const fresh = createDefaultProgress();
    stateRef.current = fresh;
    setState(fresh);
    saveProgress(fresh);
  }, []);

  const value: ProgressContextValue = {
    state,
    markIntroComplete,
    setSeason,
    updateAudio,
    toggleFavouriteNote,
    toggleFavouriteSong,
    recordSnowman,
    recordSnowyChallenge,
    discoverEgg,
    openLetter,
    recordGarden,
    recordFoodie,
    recordCafeOrder,
    recordCafeShift,
    recordMatch,
    recordKothamalliVisit,
    visitTree,
    waterTree,
    harvestTree,
    toggleFlower,
    addTreeHeart,
    setTreeTheme,
    toggleGardenDecor,
    equipAccessory,
    collectReward,
    exportProgress,
    importProgress,
    resetProgress,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error('useProgress must be used inside ProgressProvider');
  return context;
}

/** Re-export for components that want the achievement type without another import. */
export type { AchievementId };

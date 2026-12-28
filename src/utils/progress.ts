import type { DailyCafeStats, ProgressState } from '../types';
import { achievements } from '../config/achievements';
import { isLetterUnlocked, letters } from '../config/letters';
import { toDateKey } from './date';
import { reconcileTree } from './tree';

/* Central, idempotent progress finalisation.
   - Unlocks achievements only once (and adds their Love Points only once).
   - Unlocks letters required by achievements and always-available letters.
   - Reconciles tree growth rewards (butterflies).
   Running this many times gives the same result. */

export const freshDailyCafe = (date: string = toDateKey()): DailyCafeStats => ({
  date,
  orders: 0,
  coffees: 0,
  teas: 0,
  samosas: 0,
  perfect: 0,
  krishna: 0,
  completed: [],
});

export function finalizeProgress(state: ProgressState): ProgressState {
  let next: ProgressState = { ...state, tree: reconcileTree(state.tree) };

  // A few passes let an achievement reward push Love Points over a threshold.
  for (let pass = 0; pass < 6; pass += 1) {
    let changed = false;

    for (const achievement of achievements) {
      if (!next.achievements.includes(achievement.id) && achievement.condition(next)) {
        next = {
          ...next,
          achievements: [...next.achievements, achievement.id],
          lovePoints: next.lovePoints + achievement.loveReward,
        };
        changed = true;
      }
    }

    for (const letter of letters) {
      if (!next.unlockedLetters.includes(letter.id) && isLetterUnlocked(letter, next.unlockedLetters, next.achievements)) {
        next = { ...next, unlockedLetters: [...next.unlockedLetters, letter.id] };
        changed = true;
      }
    }

    if (!changed) break;
  }

  return next;
}

export const getNewAchievementIds = (prev: ProgressState, next: ProgressState): string[] =>
  next.achievements.filter((id) => !prev.achievements.includes(id));

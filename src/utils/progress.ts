import type { DailyCafeStats, ProgressState } from '../types';
import { toDateKey } from './date';
import { reconcileTree } from './tree';

/* Central, idempotent progress finalisation.
   The rewards system has been removed. Only the tree visuals and daily café
   helper data are reconciled here. Running this many times gives the same
   result. */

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
  return { ...state, tree: reconcileTree(state.tree) };
}

export const getNewAchievementIds = (_prev: ProgressState, next: ProgressState): string[] => next.achievements;

import type { DailyCafeStats } from '../types';

/* Daily café challenges were part of the removed rewards system. */

export interface CafeChallenge {
  id: string;
  label: string;
  metric: keyof Pick<DailyCafeStats, 'orders' | 'coffees' | 'teas' | 'samosas' | 'perfect' | 'krishna'>;
  target: number;
  reward: number;
  icon: string;
  blurb: string;
}

export const getDailyChallenges = (_dateKey: string): CafeChallenge[] => [];

export const challengeProgress = (challenge: CafeChallenge, daily: DailyCafeStats): number =>
  Math.min(challenge.target, Math.max(0, daily[challenge.metric]));

import type { DailyCafeStats } from '../types';

/* Daily café challenges rotate deterministically from the local date. */

export type CafeChallengeMetric = 'orders' | 'coffees' | 'teas' | 'samosas' | 'perfect' | 'krishna';

export interface CafeChallenge {
  id: string;
  label: string;
  metric: CafeChallengeMetric;
  target: number;
  reward: number;
  icon: string;
  blurb: string;
}

export const cafeChallenges: CafeChallenge[] = [
  { id: 'challenge-orders', label: 'Serve 5 orders', metric: 'orders', target: 5, reward: 15, icon: '🧾', blurb: 'Keep the counter smiling.' },
  { id: 'challenge-coffees', label: 'Make 3 coffees', metric: 'coffees', target: 3, reward: 12, icon: '☕', blurb: 'Warm cups, happy hearts.' },
  { id: 'challenge-teas', label: 'Make 3 teas', metric: 'teas', target: 3, reward: 12, icon: '🍵', blurb: 'A little chai therapy.' },
  { id: 'challenge-samosas', label: 'Serve 4 samosas', metric: 'samosas', target: 4, reward: 12, icon: '🥟', blurb: 'Golden and crispy.' },
  { id: 'challenge-perfect', label: 'Make 3 perfect orders', metric: 'perfect', target: 3, reward: 15, icon: '💯', blurb: 'Exactly what they asked for.' },
  { id: 'challenge-krishna', label: 'Serve Krishna once', metric: 'krishna', target: 1, reward: 20, icon: '🍊', blurb: 'He always orders a little time with you.' },
];

const hashDate = (dateKey: string): number => {
  let hash = 7;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) % 100003;
  }
  return hash;
};

export const getDailyChallenges = (dateKey: string): CafeChallenge[] => {
  const seed = hashDate(dateKey);
  const first = seed % cafeChallenges.length;
  const offset = 1 + (Math.floor(seed / 7) % (cafeChallenges.length - 1));
  const second = (first + offset) % cafeChallenges.length;
  return [cafeChallenges[first], cafeChallenges[second]];
};

export const challengeProgress = (challenge: CafeChallenge, daily: DailyCafeStats): number =>
  Math.min(challenge.target, Math.max(0, daily[challenge.metric]));

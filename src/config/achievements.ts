import type { AchievementId, ProgressState } from '../types';
import { personalConfig } from './personal';

/* ────────────────────────────────────────────────────────────────────────────
   Achievements — every one is evaluated in one place (finalizeProgress).
   `progress` is clamped to `target`, so it is safe to show directly in a bar.
   ──────────────────────────────────────────────────────────────────────────── */

export interface AchievementConfig {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  target: number;
  progress: (state: ProgressState) => number;
  condition: (state: ProgressState) => boolean;
  loveReward: number;
}

const p = personalConfig.people;
const clamp = (value: number, target: number) => Math.max(0, Math.min(target, Math.floor(value)));

export const achievements: AchievementConfig[] = [
  {
    id: 'pavii-foodie',
    title: `${p.herName} the Foodie`,
    description: 'Collect 15 tasty things in Pavii’s Foodie Adventure.',
    icon: '🍛',
    target: 15,
    progress: (s) => clamp(s.stats.foodie.foodsCollected, 15),
    condition: (s) => s.stats.foodie.foodsCollected >= 15,
    loveReward: 15,
  },
  {
    id: 'gwan-sik-favourite',
    title: `${p.hisRole}'s Favourite`,
    description: 'Gather 120 Love Points in our little world.',
    icon: '🍊',
    target: 120,
    progress: (s) => clamp(s.lovePoints, 120),
    condition: (s) => s.lovePoints >= 120,
    loveReward: 20,
  },
  {
    id: 'samosa-queen',
    title: 'Samosa Queen',
    description: 'Serve 8 samosas at Our Royal Café.',
    icon: '🥟',
    target: 8,
    progress: (s) => clamp(s.stats.cafe.samosas, 8),
    condition: (s) => s.stats.cafe.samosas >= 8,
    loveReward: 15,
  },
  {
    id: 'tangerine-collector',
    title: 'Tangerine Collector',
    description: 'Catch 40 good items in Gwan-sik’s Tangerine Garden.',
    icon: '🧺',
    target: 40,
    progress: (s) => clamp(s.stats.garden.totalCaught, 40),
    condition: (s) => s.stats.garden.totalCaught >= 40,
    loveReward: 15,
  },
  {
    id: 'coffee-date-champion',
    title: 'Coffee Date Champion',
    description: 'Serve 6 coffees at Our Royal Café.',
    icon: '☕',
    target: 6,
    progress: (s) => clamp(s.stats.cafe.coffees, 6),
    condition: (s) => s.stats.cafe.coffees >= 6,
    loveReward: 15,
  },
  {
    id: 'little-miss-high-score',
    title: 'Little Miss High Score',
    description: 'Set a new personal best twice across the games.',
    icon: '🏆',
    target: 2,
    progress: (s) => clamp(s.stats.highScoresBroken, 2),
    condition: (s) => s.stats.highScoresBroken >= 2,
    loveReward: 15,
  },
  {
    id: 'kothamalli-superstar',
    title: `${p.nicknames.kothamalli} Superstar`,
    description: 'Ask Kothamalli’s Corner for 10 little moments of comfort.',
    icon: '🌿',
    target: 10,
    progress: (s) => clamp(s.stats.kothamalliVisits, 10),
    condition: (s) => s.stats.kothamalliVisits >= 10,
    loveReward: 15,
  },
  {
    id: 'royal-cafe-expert',
    title: 'Royal Café Expert',
    description: 'Serve 15 orders and make 8 of them perfect.',
    icon: '👩‍🍳',
    target: 15,
    progress: (s) => clamp(s.stats.cafe.ordersServed, 15),
    condition: (s) => s.stats.cafe.ordersServed >= 15 && s.stats.cafe.perfectOrders >= 8,
    loveReward: 25,
  },
  {
    id: 'keeper-of-our-memories',
    title: 'Keeper of Our Memories',
    description: 'Complete two rounds of Perfect Match.',
    icon: '🎴',
    target: 2,
    progress: (s) => clamp(s.stats.match.gamesWon, 2),
    condition: (s) => s.stats.match.gamesWon >= 2,
    loveReward: 20,
  },
  {
    id: 'snowmates-forever',
    title: 'Snowmates Forever',
    description: 'Place Ae-sun and Gwan-sik side by side in Our Little Winter.',
    icon: '⛄',
    target: 1,
    progress: (s) => (s.snowyDays.together ? 1 : 0),
    condition: (s) => s.snowyDays.together,
    loveReward: 0,
  },
];

export const getAchievement = (id: AchievementId): AchievementConfig | undefined =>
  achievements.find((achievement) => achievement.id === id);

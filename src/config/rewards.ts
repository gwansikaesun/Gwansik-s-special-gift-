import type { ProgressState } from '../types';
import { personalConfig } from './personal';

/* Decorative keepsakes. The rewards system has been removed: every decoration,
   accessory and keepsake is simply available. Nothing is earned or locked. */

export type RewardType = 'decoration' | 'accessory' | 'tangerine' | 'secret' | 'envelope' | 'postcard' | 'coupon';

export interface RewardConfig {
  id: string;
  type: RewardType;
  title: string;
  description: string;
  icon: string;
  accent: string;
  unlockLp?: number;
  unlockAchievement?: string;
  secretKey?: string;
  collectible: boolean;
}

const structural: RewardConfig[] = [
  { id: 'decor-lanterns', type: 'decoration', title: 'Warm Lantern String', description: 'Little glowing lanterns for our garden at dusk.', icon: '🏮', accent: '#E99A40', collectible: false },
  { id: 'decor-picnic', type: 'decoration', title: 'Picnic Blanket', description: 'A cozy checkered blanket under our tangerine tree.', icon: '🧺', accent: '#D6A19A', collectible: false },
  { id: 'decor-garland', type: 'decoration', title: 'Hanging Heart Garland', description: 'Little hearts swinging softly from the branches.', icon: '🤍', accent: '#D6A19A', collectible: false },
  { id: 'decor-sunflowers', type: 'decoration', title: 'Sunflower Patch', description: 'A bright row of sunflowers beside the tree.', icon: '🌻', accent: '#E9B94F', collectible: false },
  { id: 'acc-strawhat', type: 'accessory', title: 'Straw Hat', description: 'A sunny little hat for garden adventures.', icon: '👒', accent: '#E9B94F', collectible: false },
  { id: 'acc-flowercrown', type: 'accessory', title: 'Flower Crown', description: 'A crown of tiny blossoms for the sweetest player.', icon: '🌸', accent: '#D6A19A', collectible: false },
  { id: 'acc-ribbon', type: 'accessory', title: 'Tangerine Ribbon', description: 'A bright ribbon that bounces while you run.', icon: '🎀', accent: '#E99A40', collectible: false },
];

const couponRewards: RewardConfig[] = personalConfig.coupons.map((coupon) => ({
  id: coupon.id,
  type: 'coupon',
  title: coupon.title,
  description: coupon.description,
  icon: coupon.emoji,
  accent: '#E99A40',
  collectible: true,
}));

export const rewards: RewardConfig[] = [...structural, ...couponRewards];

export const getReward = (id: string): RewardConfig | undefined => rewards.find((reward) => reward.id === id);

export const isRewardUnlocked = (_reward: RewardConfig, _state?: ProgressState): boolean => true;

export const getRewardUnlockText = (_reward: RewardConfig): string => '';

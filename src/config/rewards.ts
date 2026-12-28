import type { AchievementId, ProgressState } from '../types';
import { getAchievement } from './achievements';
import { personalConfig } from './personal';

/* ────────────────────────────────────────────────────────────────────────────
   Reward collection: garden decorations, accessories, collectible tangerines,
   secret notes, decorative envelopes, seasonal postcards and playful coupons.
   No real-money purchases, loot boxes or advertisements.
   ──────────────────────────────────────────────────────────────────────────── */

export type RewardType =
  | 'decoration'
  | 'accessory'
  | 'tangerine'
  | 'secret'
  | 'envelope'
  | 'postcard'
  | 'coupon';

export interface RewardConfig {
  id: string;
  type: RewardType;
  title: string;
  description: string;
  icon: string;
  accent: string;
  unlockLp?: number;
  unlockAchievement?: AchievementId;
  /** Key into messages.secretUnlocks for secret notes. */
  secretKey?: string;
  /** Whether the item is kept in `rewardsCollected`. */
  collectible: boolean;
}

const structural: RewardConfig[] = [
  // Garden decorations (placed in Our Little Tree)
  { id: 'decor-lanterns', type: 'decoration', title: 'Warm Lantern String', description: 'Little glowing lanterns for our garden at dusk.', icon: '🏮', accent: '#E99A40', unlockLp: 40, collectible: false },
  { id: 'decor-picnic', type: 'decoration', title: 'Picnic Blanket', description: 'A cozy checkered blanket under our tangerine tree.', icon: '🧺', accent: '#D6A19A', unlockLp: 90, collectible: false },
  { id: 'decor-garland', type: 'decoration', title: 'Hanging Heart Garland', description: 'Little hearts swinging softly from the branches.', icon: '💞', accent: '#D6A19A', unlockAchievement: 'gwan-sik-favourite', collectible: false },
  { id: 'decor-sunflowers', type: 'decoration', title: 'Sunflower Patch', description: 'A bright row of sunflowers beside the tree.', icon: '🌻', accent: '#E9B94F', unlockLp: 160, collectible: false },

  // Character accessories (worn in the arcade games)
  { id: 'acc-strawhat', type: 'accessory', title: 'Straw Hat', description: 'A sunny little hat for garden adventures.', icon: '👒', accent: '#E9B94F', unlockLp: 30, collectible: false },
  { id: 'acc-flowercrown', type: 'accessory', title: 'Flower Crown', description: 'A crown of tiny blossoms for the sweetest player.', icon: '🌸', accent: '#D6A19A', unlockLp: 70, collectible: false },
  { id: 'acc-ribbon', type: 'accessory', title: 'Tangerine Ribbon', description: 'A bright ribbon that bounces while you run.', icon: '🎀', accent: '#E99A40', unlockLp: 130, collectible: false },

  // Collectible tangerines
  { id: 'tang-sunrise', type: 'tangerine', title: 'Sunrise Tangerine', description: 'A warm little tangerine for your collection shelf.', icon: '🍊', accent: '#E99A40', unlockLp: 20, collectible: true },
  { id: 'tang-golden', type: 'tangerine', title: 'Golden Tangerine', description: 'Shiny, golden and full of sunshine.', icon: '🟠', accent: '#E9B94F', unlockLp: 75, collectible: true },
  { id: 'tang-moon', type: 'tangerine', title: 'Moonlit Tangerine', description: 'A soft tangerine that glows like a tiny moon.', icon: '🌙', accent: '#F1C27D', unlockLp: 140, collectible: true },
  { id: 'tang-forever', type: 'tangerine', title: 'Forever Tangerine', description: 'The rarest tangerine in our little universe.', icon: '🍊', accent: '#C97835', unlockLp: 250, collectible: true },

  // Secret messages
  { id: 'secret-1', type: 'secret', title: 'A Little Secret Note', description: 'A few words meant only for you.', icon: '💌', accent: '#D6A19A', unlockLp: 25, secretKey: 'secret-1', collectible: true },
  { id: 'secret-2', type: 'secret', title: 'A Softer Secret Note', description: 'Something I think about more than I say.', icon: '🤍', accent: '#D6A19A', unlockLp: 100, secretKey: 'secret-2', collectible: true },
  { id: 'secret-3', type: 'secret', title: 'A Secret From My Heart', description: 'A small truth I want you to keep.', icon: '💗', accent: '#C97835', unlockLp: 200, secretKey: 'secret-3', collectible: true },

  // Decorative envelopes
  { id: 'env-sunrise', type: 'envelope', title: 'Sunrise Envelope', description: 'A decorative envelope with a tangerine sunrise seal.', icon: '✉️', accent: '#E99A40', unlockLp: 60, collectible: true },
  { id: 'env-golden', type: 'envelope', title: 'Golden Leaf Envelope', description: 'A keepsake envelope pressed with a golden leaf.', icon: '💌', accent: '#E9B94F', unlockAchievement: 'keeper-of-our-memories', collectible: true },
  { id: 'env-starry', type: 'envelope', title: 'Starry Night Envelope', description: 'A midnight envelope for the softest letters.', icon: '🌌', accent: '#243447', unlockLp: 180, collectible: true },

  // Seasonal postcards (keepsakes; season switching itself is always free)
  { id: 'postcard-spring', type: 'postcard', title: 'Spring Postcard', description: 'Blossoms, butterflies and a soft morning sky.', icon: '🌷', accent: '#D6A19A', unlockLp: 0, collectible: true },
  { id: 'postcard-summer', type: 'postcard', title: 'Summer Postcard', description: 'Warm evenings and long talks on the steps.', icon: '🌻', accent: '#E99A40', unlockLp: 50, collectible: true },
  { id: 'postcard-autumn', type: 'postcard', title: 'Autumn Postcard', description: 'Golden light and falling tangerine leaves.', icon: '🍂', accent: '#C97835', unlockLp: 100, collectible: true },
  { id: 'postcard-winter', type: 'postcard', title: 'Winter Postcard', description: 'A cozy window and snow falling quietly outside.', icon: '❄️', accent: '#82946A', unlockLp: 160, collectible: true },
];

const couponRewards: RewardConfig[] = personalConfig.coupons.map((coupon) => ({
  id: coupon.id,
  type: 'coupon',
  title: coupon.title,
  description: coupon.description,
  icon: coupon.emoji,
  accent: '#E99A40',
  unlockLp: coupon.unlockLp,
  collectible: true,
}));

export const rewards: RewardConfig[] = [...structural, ...couponRewards];

export const REWARD_SECTIONS: { type: RewardType; label: string; blurb: string }[] = [
  { type: 'coupon', label: 'Little Date Coupons', blurb: 'Playful virtual gifts. Not bookings, payments or guaranteed commitments.' },
  { type: 'decoration', label: 'Garden Decorations', blurb: 'Place these around Our Little Tree.' },
  { type: 'accessory', label: 'Character Accessories', blurb: 'Wear these in Gwan-sik’s Tangerine Garden.' },
  { type: 'tangerine', label: 'Collectible Tangerines', blurb: 'A tiny shelf of shiny tangerines.' },
  { type: 'secret', label: 'Secret Notes', blurb: 'Little truths to open when you unlock them.' },
  { type: 'envelope', label: 'Decorative Envelopes', blurb: 'Keepsake envelopes for your collection.' },
  { type: 'postcard', label: 'Seasonal Postcards', blurb: 'Four little postcards from our seasons. All seasons stay free to switch.' },
];

export const getReward = (id: string): RewardConfig | undefined => rewards.find((reward) => reward.id === id);

export const isRewardUnlocked = (reward: RewardConfig, state: ProgressState): boolean => {
  const lpOk = reward.unlockLp === undefined || state.lovePoints >= reward.unlockLp;
  const achievementOk = !reward.unlockAchievement || state.achievements.includes(reward.unlockAchievement);
  return lpOk && achievementOk;
};

export const getRewardUnlockText = (reward: RewardConfig): string => {
  const parts: string[] = [];
  if (reward.unlockLp !== undefined && reward.unlockLp > 0) parts.push(`${reward.unlockLp} Love Points`);
  if (reward.unlockAchievement) {
    const title = getAchievement(reward.unlockAchievement)?.title ?? reward.unlockAchievement;
    parts.push(`the “${title}” achievement`);
  }
  return parts.length > 0 ? `Unlocks at ${parts.join(' + ')}` : 'Available now';
};

/** Secret message text is stored in the active config, not hardcoded in UI. */
export const getSecretMessage = (reward: RewardConfig): string | undefined =>
  reward.secretKey ? personalConfig.messages.secretUnlocks[reward.secretKey] : undefined;

export const coupons = personalConfig.coupons;

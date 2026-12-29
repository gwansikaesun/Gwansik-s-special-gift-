/* Snowy Days With You — milestone definitions and cozy constants. */

export type SnowyMilestoneId = 1 | 2 | 3 | 4 | 5;

export interface SnowyMilestone {
  level: SnowyMilestoneId;
  title: string;
  description: string;
  /** Love Points awarded once for this milestone. */
  lp: number;
}

export const SNOWY_MILESTONES: SnowyMilestone[] = [
  { level: 1, title: 'First Snow', description: 'Build the first snowman.', lp: 10 },
  { level: 2, title: 'A Little Bigger', description: 'Build a large snowman.', lp: 15 },
  { level: 3, title: 'Someone Special', description: 'Build a second snowman.', lp: 20 },
  { level: 4, title: 'Together', description: 'Place two completed snowmen beside each other.', lp: 25 },
  { level: 5, title: 'Our Winter', description: 'Complete five snowmen.', lp: 30 },
];

export const getSnowyMilestone = (level: number): SnowyMilestone | undefined =>
  SNOWY_MILESTONES.find((milestone) => milestone.level === level);

export const SNOWY_CHALLENGE_SECONDS = 120;
/** Snowmen to complete one round (Cozy and Challenge). */
export const ROUND_SNOWMEN = 5;
/** Evenly spaced placement slots so five snowmen fit on every screen. */
export const SNOWMAN_SLOTS = [0.12, 0.31, 0.5, 0.69, 0.88];

/** Base snowball radius when it is first rolled up, in CSS pixels. */
export const SNOWBALL_START_RADIUS = 8;
/** Maximum radius a snowball can grow to. */
export const SNOWBALL_MAX_RADIUS = 60;
/** A base snowball at or above this radius makes a "large" snowman. */
export const LARGE_SNOWMAN_RADIUS = 46;
/** Two finished snowmen within this fraction of the scene width count as beside each other. */
export const TOGETHER_DISTANCE_FRACTION = 0.4;
/** Most snowmen kept in the saved winter scene. */
export const MAX_SAVED_SNOWMEN = 40;

export const SNOWY_TOGETHER_LINES = {
  title: 'Together, even in the snow. 🤍',
  tamil: 'Evlo kulira irunthalum, un kooda iruntha pothum, yen Pavii.',
};

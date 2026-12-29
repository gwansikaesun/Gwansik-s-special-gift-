import type { AchievementId, ProgressState } from '../types';

/* The achievements system has been removed. This tiny compatibility shim
   keeps old saves readable without showing badges, counters or rewards. */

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

export const achievements: AchievementConfig[] = [];

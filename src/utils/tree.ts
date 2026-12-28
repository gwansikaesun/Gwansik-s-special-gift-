import type { TreeState, TreeTheme } from '../types';

/* Our Little Tree: gentle growth, never punishment. The tree never wilts and
   never punishes missed days. It only grows when Pavii visits and waters it. */

export const INITIAL_GROWTH = 18;
export const INITIAL_RIPE = 2;
export const MAX_GROWTH = 100;
export const MAX_HEARTS = 12; // multiple of 6 for a cozy symmetrical garland, capped below in UI
export const TREE_HEART_LIMIT = 12;

export interface TreeStage {
  key: string;
  min: number;
  max: number;
  name: string;
  blurb: string;
}

export const TREE_STAGES: TreeStage[] = [
  { key: 'seed', min: 0, max: 0, name: 'A tiny seed of us', blurb: 'Everything beautiful starts small.' },
  { key: 'sprout', min: 1, max: 14, name: 'First little sprout', blurb: 'Two tiny leaves, reaching for the sun.' },
  { key: 'sapling', min: 15, max: 29, name: 'Growing sapling', blurb: 'Getting taller, one sip of water at a time.' },
  { key: 'leafy', min: 30, max: 49, name: 'Little leafy tree', blurb: 'A soft green home for the butterflies.' },
  { key: 'blossom', min: 50, max: 69, name: 'Blossom tree', blurb: 'Little flowers are saying hello.' },
  { key: 'tangerine', min: 70, max: 89, name: 'Tangerine tree', blurb: 'Ripe golden tangerines, just like our days.' },
  { key: 'forever', min: 90, max: 100, name: 'Our forever tree', blurb: 'Deep roots, full branches, always here.' },
];

export const getTreeStage = (growth: number): TreeStage =>
  TREE_STAGES.find((stage) => growth >= stage.min && growth <= stage.max) ?? TREE_STAGES[TREE_STAGES.length - 1];

export interface TreeFlower {
  id: string;
  name: string;
  icon: string;
  color: string;
  minGrowth: number;
}

export const TREE_FLOWERS: TreeFlower[] = [
  { id: 'daisy', name: 'Daisies', icon: '🌼', color: '#FFF3B0', minGrowth: 15 },
  { id: 'rose', name: 'Little Roses', icon: '🌹', color: '#D6A19A', minGrowth: 30 },
  { id: 'sunflower', name: 'Sunflowers', icon: '🌻', color: '#E9B94F', minGrowth: 45 },
];

export const getFlower = (id: string): TreeFlower | undefined => TREE_FLOWERS.find((flower) => flower.id === id);

export interface TreeButterfly {
  id: string;
  name: string;
  color: string;
  accent: string;
  minGrowth: number;
}

export const TREE_BUTTERFLIES: TreeButterfly[] = [
  { id: 'blue', name: 'Sky Butterfly', color: '#7FA7C4', accent: '#FFF5E4', minGrowth: 25 },
  { id: 'golden', name: 'Golden Butterfly', color: '#E9B94F', accent: '#C97835', minGrowth: 50 },
  { id: 'rose', name: 'Rose Butterfly', color: '#D6A19A', accent: '#795139', minGrowth: 75 },
];

export const getButterfly = (id: string): TreeButterfly | undefined => TREE_BUTTERFLIES.find((b) => b.id === id);

export interface TreeThemeOption {
  id: TreeTheme;
  label: string;
  icon: string;
  description: string;
}

export const TREE_THEMES: TreeThemeOption[] = [
  { id: 'countryside', label: 'Countryside', icon: '🌤️', description: 'Warm cream sky and soft hills.' },
  { id: 'sunset', label: 'Sunset', icon: '🌇', description: 'Tangerine light and long shadows.' },
  { id: 'starry', label: 'Starry Night', icon: '🌌', description: 'A quiet sky full of tiny stars.' },
  { id: 'rainy', label: 'Rainy Window', icon: '🌧️', description: 'Gentle rain and the smell of wet earth.' },
  { id: 'blossom', label: 'Blossom', icon: '🌸', description: 'Pink petals drifting in the breeze.' },
];

export const isTreeTheme = (value: unknown): value is TreeTheme =>
  typeof value === 'string' && TREE_THEMES.some((theme) => theme.id === value);

/** Adds newly earned butterflies and keeps values inside safe ranges. */
export const reconcileTree = (tree: TreeState): TreeState => {
  const growth = Math.max(0, Math.min(MAX_GROWTH, Math.round(tree.growth)));
  const butterflies = [...new Set(tree.butterflies.filter((id) => Boolean(getButterfly(id))))];
  for (const butterfly of TREE_BUTTERFLIES) {
    if (growth >= butterfly.minGrowth && !butterflies.includes(butterfly.id)) {
      butterflies.push(butterfly.id);
    }
  }
  const flowers = [...new Set(tree.flowers.filter((id) => Boolean(getFlower(id))))];
  const hearts = Math.max(0, Math.min(TREE_HEART_LIMIT, Math.floor(tree.hearts)));
  const ripe = Math.max(0, Math.floor(tree.ripe));
  const unchanged =
    growth === tree.growth &&
    ripe === tree.ripe &&
    hearts === tree.hearts &&
    butterflies.length === tree.butterflies.length &&
    flowers.length === tree.flowers.length;
  if (unchanged) return tree;
  return { ...tree, growth, ripe, hearts, butterflies, flowers };
};

export const starSlots = (growth: number): number => Math.max(2, Math.round((growth / MAX_GROWTH) * 14));

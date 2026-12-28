import type { LocationId } from '../types';
import type { GlyphName } from '../components/illustrations/Glyphs';
import { personalConfig } from './personal';

/* Structural map data: routes, coordinates in a 900×1125 viewBox, and icons.
   Titles and descriptions come from the active personal configuration. */

export interface MapLocation {
  id: LocationId;
  title: string;
  description: string;
  route: string;
  x: number;
  y: number;
  icon: GlyphName;
  accent: string;
  order: number;
}

interface LocationStructure {
  id: LocationId;
  route: string;
  x: number;
  y: number;
  icon: GlyphName;
  accent: string;
}

export const MAP_WIDTH = 900;
export const MAP_HEIGHT = 1125;

export const LOCATION_STRUCTURE: LocationStructure[] = [
  { id: 'garden', route: '/games/tangerine-garden', x: 168, y: 178, icon: 'garden', accent: '#E99A40' },
  { id: 'foodie', route: '/games/foodie-adventure', x: 652, y: 154, icon: 'food', accent: '#C97835' },
  { id: 'cafe', route: '/games/royal-cafe', x: 778, y: 386, icon: 'coffee', accent: '#795139' },
  { id: 'steps', route: '/steps', x: 574, y: 520, icon: 'steps', accent: '#D6A19A' },
  { id: 'soundtrack', route: '/soundtrack', x: 252, y: 472, icon: 'soundtrack', accent: '#45634A' },
  { id: 'kothamalli', route: '/kothamalli', x: 154, y: 716, icon: 'flower', accent: '#82946A' },
  { id: 'letters', route: '/letters', x: 410, y: 764, icon: 'letter', accent: '#E99A40' },
  { id: 'memories', route: '/memories', x: 696, y: 752, icon: 'memories', accent: '#D6A19A' },
  { id: 'seasons', route: '/seasons', x: 462, y: 986, icon: 'seasons', accent: '#C97835' },
  { id: 'winter', route: '/games/snowy-days', x: 700, y: 992, icon: 'winter', accent: '#5F7F95' },
];

export const villageLocations: MapLocation[] = LOCATION_STRUCTURE.map((structure) => {
  const copy = personalConfig.locations[structure.id];
  return {
    ...structure,
    title: copy.title,
    description: copy.description,
    order: 0,
  };
}).map((location, index) => ({ ...location, order: index + 1 }));

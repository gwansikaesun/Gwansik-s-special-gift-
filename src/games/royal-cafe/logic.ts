/* Pure helpers for Our Royal Café. */

import type { AddIn, CupId, DrinkId } from '../../types';
import type { CafeSnackOrder, CupOption } from '../../config/schema';

export type CafePhase = 'ready' | 'playing' | 'summary';
export type CafeMode = 'timed' | 'relaxed';
export type OrderQuality = 'perfect' | 'partial' | 'wrong';

export type CustomerAvatarKind =
  | 'krishna'
  | 'ananya'
  | 'meera'
  | 'kavin'
  | 'diya'
  | 'ravi'
  | 'nila'
  | 'vihaan'
  | 'thara';

export const AVATAR_KINDS: CustomerAvatarKind[] = [
  'ananya',
  'meera',
  'kavin',
  'diya',
  'ravi',
  'nila',
  'vihaan',
  'thara',
];

export interface Customer {
  id: string;
  name: string;
  gender: 'male' | 'female';
  avatar: CustomerAvatarKind;
  accent: string;
}

export interface CafeOrder {
  id: string;
  groupId: string;
  /** The customer (or the couple shown together) this order belongs to. */
  customer: Customer;
  /** Second name for the couple card. Empty for a single friend. */
  partnerName?: string;
  /** Illustration for the second person in the couple. */
  partnerAvatar?: CustomerAvatarKind;
  isCouple: boolean;
  cup: CupId;
  drink: DrinkId;
  ingredients: AddIn[];
  snacks: CafeSnackOrder;
  line: string;
  after?: string;
}

export interface PreparedOrder {
  cup: CupId | null;
  drink: DrinkId | null;
  ingredients: AddIn[];
  snacks: CafeSnackOrder;
  poured: boolean;
  pouring: boolean;
}

export interface OrderEvaluation {
  quality: OrderQuality;
  perfect: boolean;
  partial: boolean;
  satisfaction: number;
}

export const SHIFT_SECONDS = 180;

export const CUP_OPTIONS: CupOption[] = [
  { id: 'orange', label: 'Tangerine cup', color: '#E99A40' },
  { id: 'cream', label: 'Cream cup', color: '#FFF1DC' },
];

export const DRINK_LABELS: Record<DrinkId, string> = { coffee: 'Coffee', tea: 'Tea' };

export const ADDIN_LABELS: Record<AddIn, string> = {
  milk: 'Milk',
  sugar: 'Sugar',
  cardamom: 'Cardamom',
  ginger: 'Ginger',
};

export const ADDIN_EMOJI: Record<AddIn, string> = {
  milk: '🥛',
  sugar: '🍬',
  cardamom: '🫛',
  ginger: '🫚',
};

export const ADDIN_ORDER: AddIn[] = ['milk', 'sugar', 'cardamom', 'ginger'];

export const EMPTY_PREPARED = (): PreparedOrder => ({
  cup: null,
  drink: null,
  ingredients: [],
  snacks: { samosa: 0, biscuit: 0 },
  poured: false,
  pouring: false,
});

/** Cardamom and ginger are only offered for tea. */
export const allowedAddIns = (drink: DrinkId | null): AddIn[] => {
  if (drink === 'coffee') return ['milk', 'sugar'];
  if (drink === 'tea') return ['milk', 'sugar', 'cardamom', 'ginger'];
  return [];
};

export const sortAddIns = (addIns: AddIn[]): AddIn[] => ADDIN_ORDER.filter((addIn) => addIns.includes(addIn));

export const isPreparedReadyToServe = (prepared: PreparedOrder): boolean =>
  Boolean(prepared.cup && prepared.drink && prepared.poured && !prepared.pouring);

export const cupLabel = (cup: CupId): string => CUP_OPTIONS.find((option) => option.id === cup)?.label ?? 'Cup';

export const addInListText = (ingredients: AddIn[]): string => {
  const sorted = sortAddIns(ingredients);
  if (sorted.length === 0) return 'No add-ins';
  return sorted.map((addIn) => ADDIN_LABELS[addIn]).join(', ');
};

export const snacksListText = (snacks: CafeSnackOrder): string => {
  const parts: string[] = [];
  if (snacks.samosa > 0) parts.push(`${snacks.samosa} ${snacks.samosa === 1 ? 'samosa' : 'samosas'}`);
  if (snacks.biscuit > 0) parts.push(`${snacks.biscuit} ${snacks.biscuit === 1 ? 'biscuit' : 'biscuits'}`);
  return parts.length > 0 ? parts.join(', ') : 'No snacks';
};

const sameAddIns = (a: AddIn[], b: AddIn[]): boolean => {
  const sortedA = sortAddIns(a);
  const sortedB = sortAddIns(b);
  return sortedA.length === sortedB.length && sortedA.every((item, index) => item === sortedB[index]);
};

export function evaluateOrder(order: CafeOrder, prepared: PreparedOrder): OrderEvaluation {
  const cupMatch = prepared.cup === order.cup;
  const drinkMatch = prepared.drink === order.drink;
  const addInsMatch = sameAddIns(prepared.ingredients, order.ingredients);
  const snacksMatch =
    prepared.snacks.samosa === order.snacks.samosa && prepared.snacks.biscuit === order.snacks.biscuit;
  const perfect = cupMatch && drinkMatch && addInsMatch && snacksMatch;
  const partial = !perfect && drinkMatch && Boolean(prepared.cup) && prepared.poured;
  const quality: OrderQuality = perfect ? 'perfect' : partial ? 'partial' : 'wrong';
  return { quality, perfect, partial, satisfaction: perfect ? 100 : partial ? 65 : 35 };
}

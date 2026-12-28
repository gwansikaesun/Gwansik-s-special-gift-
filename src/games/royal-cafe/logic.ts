/* Pure logic and small pieces of structure for Our Royal Café.
   The café is a cozy, fictional little corner inspired by a favourite place,
   not a reconstruction. Customers other than Krishna are fictional characters. */

import type { AddIn, CupId, DrinkId } from '../../types';
import type { CafeGameCopy, CafeSnackOrder, CupOption, KrishnaOrderConfig } from '../../config/schema';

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

export interface Customer {
  id: string;
  name: string;
  tag: string;
  avatar: CustomerAvatarKind;
  accent: string;
}

export interface CafeOrder {
  id: string;
  shiftIndex: number;
  customer: Customer;
  isKrishna: boolean;
  cup: CupId;
  drink: DrinkId;
  ingredients: AddIn[];
  snacks: CafeSnackOrder;
  line: string;
  krishnaAfter?: string;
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
  baseLovePoints: number;
  krishnaBonus: number;
}

export interface ShiftStats {
  orders: number;
  perfect: number;
  krishna: number;
  lp: number;
  challenges: string[];
}

export interface ShiftSummary {
  mode: CafeMode;
  orders: number;
  perfect: number;
  krishna: number;
  lp: number;
  challenges: string[];
  newBest: boolean;
  best: number;
  endMessage: string;
}

export const SHIFT_SECONDS = 180;
export const KRISHNA_BONUS = 10;
export const KRISHNA_FIRST_ORDER_INDEX = 2;
export const KRISHNA_EVERY_ORDERS = 6;

export const CUP_OPTIONS: CupOption[] = [
  { id: 'orange', label: 'Tangerine cup', color: '#E99A40' },
  { id: 'cream', label: 'Cream cup', color: '#FFF1DC' },
];

export const DRINK_LABELS: Record<DrinkId, string> = {
  coffee: 'Coffee',
  tea: 'Tea',
};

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

export const CUSTOMERS: Customer[] = [
  { id: 'ananya', name: 'Ananya', tag: 'always running between classes', avatar: 'ananya', accent: '#D6A19A' },
  { id: 'meera', name: 'Meera', tag: 'librarian with a sweet tooth', avatar: 'meera', accent: '#82946A' },
  { id: 'kavin', name: 'Kavin', tag: 'football team, samosa fan', avatar: 'kavin', accent: '#E99A40' },
  { id: 'diya', name: 'Diya', tag: 'art club, doodles on napkins', avatar: 'diya', accent: '#C97835' },
  { id: 'ravi', name: 'Ravi', tag: 'quiet table by the window', avatar: 'ravi', accent: '#45634A' },
  { id: 'nila', name: 'Nila', tag: 'reads with her tea', avatar: 'nila', accent: '#B98552' },
  { id: 'vihaan', name: 'Vihaan', tag: 'music club, headphones on', avatar: 'vihaan', accent: '#5F7F95' },
  { id: 'thara', name: 'Thara', tag: 'debate team, big laugh', avatar: 'thara', accent: '#D98F7D' },
];

export const KRISHNA_CUSTOMER: Customer = {
  id: 'krishna',
  name: 'Krishna',
  tag: 'always at the usual spot',
  avatar: 'krishna',
  accent: '#E99A40',
};

export interface CafeDecor {
  id: string;
  title: string;
  blurb: string;
  icon: string;
  unlockLp: number;
}

/** Purely decorative café makeover items that appear as Love Points grow. */
export const CAFE_DECOR: CafeDecor[] = [
  { id: 'cafe-fairy-lights', title: 'Fairy lights', blurb: 'Tiny warm bulbs across the café window.', icon: '✨', unlockLp: 25 },
  { id: 'cafe-plants', title: 'Window plants', blurb: 'Two little potted plants on the sill.', icon: '🪴', unlockLp: 70 },
  { id: 'cafe-flowers', title: 'Counter flowers', blurb: 'A small vase of fresh blossoms by the counter.', icon: '🌷', unlockLp: 130 },
  { id: 'cafe-bunting', title: 'Tangerine bunting', blurb: 'Cheerful little flags above the menu board.', icon: '🍊', unlockLp: 210 },
];

export const emptyPrepared = (): PreparedOrder => ({
  cup: null,
  drink: null,
  ingredients: [],
  snacks: { samosa: 0, biscuit: 0 },
  poured: false,
  pouring: false,
});

export const emptyShiftStats = (): ShiftStats => ({
  orders: 0,
  perfect: 0,
  krishna: 0,
  lp: 0,
  challenges: [],
});

/** Cardamom and ginger are only offered for tea. */
export const allowedAddIns = (drink: DrinkId | null): AddIn[] => {
  if (drink === 'coffee') return ['milk', 'sugar'];
  if (drink === 'tea') return ['milk', 'sugar', 'cardamom', 'ginger'];
  return [];
};

export const sortAddIns = (addIns: AddIn[]): AddIn[] =>
  ADDIN_ORDER.filter((addIn) => addIns.includes(addIn));

export const isPreparedReadyToServe = (prepared: PreparedOrder): boolean =>
  Boolean(prepared.cup && prepared.drink && prepared.poured && !prepared.pouring);

const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four'];

export const joinNatural = (parts: string[]): string => {
  if (parts.length === 0) return '';
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return `${parts[0]} and ${parts[1]}`;
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
};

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

const snacksSpokenText = (snacks: CafeSnackOrder): string => {
  const parts: string[] = [];
  if (snacks.samosa > 0) {
    const word = NUMBER_WORDS[snacks.samosa] ?? String(snacks.samosa);
    parts.push(`${word} ${snacks.samosa === 1 ? 'samosa' : 'samosas'}`);
  }
  if (snacks.biscuit > 0) {
    const word = NUMBER_WORDS[snacks.biscuit] ?? String(snacks.biscuit);
    parts.push(`${word} ${snacks.biscuit === 1 ? 'biscuit' : 'biscuits'}`);
  }
  return joinNatural(parts);
};

const randInt = (min: number, max: number): number => min + Math.floor(Math.random() * (max - min + 1));

const shuffled = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
};

/** Recipe complexity grows with every order served, in and across shifts. 0..5 */
export const complexityForOrder = (totalOrdersBeforeThisOne: number): number =>
  Math.max(0, Math.min(5, Math.floor(totalOrdersBeforeThisOne / 3)));

export const isKrishnaOrderIndex = (shiftIndex: number): boolean =>
  shiftIndex === KRISHNA_FIRST_ORDER_INDEX ||
  (shiftIndex > KRISHNA_FIRST_ORDER_INDEX && (shiftIndex - KRISHNA_FIRST_ORDER_INDEX) % KRISHNA_EVERY_ORDERS === 0);

const makeRecipe = (
  shiftIndex: number,
  totalOrdersBeforeShift: number,
): { cup: CupId; drink: DrinkId; ingredients: AddIn[]; snacks: CafeSnackOrder } => {
  const level = complexityForOrder(totalOrdersBeforeShift + shiftIndex);
  const drink: DrinkId = Math.random() < 0.5 ? 'coffee' : 'tea';
  const cup: CupId = Math.random() < 0.5 ? 'orange' : 'cream';
  const allowed = allowedAddIns(drink);

  let addCount = 0;
  if (level === 1) addCount = randInt(0, 1);
  else if (level === 2) addCount = randInt(1, Math.min(2, allowed.length));
  else if (level === 3) addCount = randInt(1, Math.min(2, allowed.length));
  else if (level >= 4) addCount = randInt(2, Math.min(3, allowed.length));
  const ingredients = sortAddIns(shuffled(allowed).slice(0, Math.max(0, Math.min(addCount, allowed.length))));

  let samosa = 0;
  let biscuit = 0;
  if (level === 1) {
    if (Math.random() < 0.7) {
      const kind = Math.random();
      if (kind < 0.55) samosa = 1;
      else if (kind < 0.8) biscuit = 1;
      else {
        samosa = 1;
        biscuit = 1;
      }
    }
  } else if (level === 2) {
    samosa = randInt(0, 1);
    biscuit = Math.random() < 0.45 ? 1 : 0;
    if (samosa + biscuit === 0) samosa = 1;
  } else if (level === 3) {
    samosa = randInt(0, 2);
    biscuit = Math.random() < 0.45 ? 1 : 0;
    if (samosa + biscuit === 0) {
      if (Math.random() < 0.6) samosa = 1;
      else biscuit = 1;
    }
  } else if (level >= 4) {
    samosa = randInt(1, 2);
    biscuit = randInt(0, 2);
  }

  return { cup, drink, ingredients, snacks: { samosa, biscuit } };
};

const spokenOrderLine = (
  drink: DrinkId,
  cup: CupId,
  ingredients: AddIn[],
  snacks: CafeSnackOrder,
): string => {
  const parts: string[] = [`one ${DRINK_LABELS[drink].toLowerCase()} in a ${cupLabel(cup).toLowerCase()}`];
  if (ingredients.length > 0) {
    const addIns = joinNatural(sortAddIns(ingredients).map((addIn) => ADDIN_LABELS[addIn].toLowerCase()));
    parts.push(`with ${addIns}`);
  }
  const spokenSnacks = snacksSpokenText(snacks);
  if (spokenSnacks) parts.push(`and ${spokenSnacks}`);
  return `Hi! Can I get ${joinNatural(parts)}, please?`;
};

export interface OrderGenerationInput {
  shiftIndex: number;
  totalOrdersBeforeShift: number;
  lastCustomerId: string | null;
  krishnaOrderIndex: number;
  krishnaOrders: KrishnaOrderConfig[];
}

export interface OrderGenerationResult {
  order: CafeOrder;
  krishnaOrderIndex: number;
}

export function createCafeOrder(input: OrderGenerationInput): OrderGenerationResult {
  const { shiftIndex, totalOrdersBeforeShift, lastCustomerId, krishnaOrders } = input;

  if (isKrishnaOrderIndex(shiftIndex) && krishnaOrders.length > 0) {
    const index = ((input.krishnaOrderIndex % krishnaOrders.length) + krishnaOrders.length) % krishnaOrders.length;
    const config = krishnaOrders[index];
    const ingredients = sortAddIns(config.ingredients.filter((item): item is AddIn => ADDIN_ORDER.includes(item)));
    const order: CafeOrder = {
      id: `krishna-${totalOrdersBeforeShift}-${shiftIndex}-${index}`,
      shiftIndex,
      customer: KRISHNA_CUSTOMER,
      isKrishna: true,
      cup: 'orange',
      drink: config.drink,
      ingredients,
      snacks: { samosa: Math.max(0, config.snacks.samosa), biscuit: Math.max(0, config.snacks.biscuit) },
      line: config.line,
      krishnaAfter: config.after,
    };
    return { order, krishnaOrderIndex: index + 1 };
  }

  let pool = CUSTOMERS.filter((customer) => customer.id !== lastCustomerId);
  if (pool.length === 0) pool = CUSTOMERS;
  const customer = pool[Math.floor(Math.random() * pool.length)];
  const recipe = makeRecipe(shiftIndex, totalOrdersBeforeShift);
  return {
    order: {
      id: `order-${totalOrdersBeforeShift}-${shiftIndex}-${customer.id}`,
      shiftIndex,
      customer,
      isKrishna: false,
      ...recipe,
      line: spokenOrderLine(recipe.drink, recipe.cup, recipe.ingredients, recipe.snacks),
    },
    krishnaOrderIndex: input.krishnaOrderIndex,
  };
}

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
  const satisfaction = perfect ? 100 : partial ? 65 : 35;
  const base = perfect ? 20 : partial ? 10 : 5;
  const krishnaBonus = order.isKrishna ? KRISHNA_BONUS : 0;

  return {
    quality,
    perfect,
    partial,
    satisfaction,
    baseLovePoints: base + krishnaBonus,
    krishnaBonus,
  };
}

export function pickRemark(
  order: CafeOrder,
  quality: OrderQuality,
  copy: CafeGameCopy,
  avoidText?: string,
): string {
  if (order.isKrishna) {
    if (order.krishnaAfter) return order.krishnaAfter;
    if (copy.krishnaServed.length > 0) {
      const options = copy.krishnaServed.filter((remark) => remark !== avoidText);
      const pool = options.length > 0 ? options : copy.krishnaServed;
      return pool[Math.floor(Math.random() * pool.length)];
    }
    return 'Krishna is happy. 🤍';
  }

  const source =
    quality === 'perfect' ? copy.remarksPerfect : quality === 'partial' ? copy.remarksPartial : copy.remarksWrong;
  if (source.length === 0) {
    return quality === 'perfect'
      ? 'Perfect! Thank you so much.'
      : quality === 'partial'
        ? 'Almost right. Thank you!'
        : 'That is not quite my order, but thank you.';
  }
  const options = source.filter((remark) => remark !== avoidText);
  const pool = options.length > 0 ? options : source;
  return pool[Math.floor(Math.random() * pool.length)];
}

export const unlockedCafeDecor = (lovePoints: number): CafeDecor[] =>
  CAFE_DECOR.filter((item) => lovePoints >= item.unlockLp);

export const nextCafeDecor = (lovePoints: number): CafeDecor | null =>
  CAFE_DECOR.find((item) => lovePoints < item.unlockLp) ?? null;

export const qualityLabel = (quality: OrderQuality): string =>
  quality === 'perfect' ? 'Perfect order' : quality === 'partial' ? 'Almost right' : 'Wrong order';

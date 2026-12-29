/* Accessor for the editable Royal Café customer configuration. */

import type { CustomerAvatarKind } from '../games/royal-cafe/logic';

export type CafeGender = 'male' | 'female';

export interface CafePerson {
  name: string;
  gender: CafeGender;
  avatar: CustomerAvatarKind;
}

export interface CafeCustomerConfig {
  friends: CafePerson[];
  couple: { first: CafePerson; second: CafePerson };
  rejectReactions: string[];
  coupleRejectReactions: string[];
}

const fallback: CafeCustomerConfig = {
  friends: [
    { name: 'Maya', gender: 'female', avatar: 'ananya' },
    { name: 'Meera', gender: 'female', avatar: 'meera' },
    { name: 'Kavin', gender: 'male', avatar: 'kavin' },
    { name: 'Diya', gender: 'female', avatar: 'diya' },
    { name: 'Ravi', gender: 'male', avatar: 'ravi' },
    { name: 'Nila', gender: 'female', avatar: 'nila' },
    { name: 'Vihaan', gender: 'male', avatar: 'vihaan' },
    { name: 'Thara', gender: 'female', avatar: 'thara' },
  ],
  couple: {
    first: { name: 'Arjun🤍', gender: 'male', avatar: 'krishna' },
    second: { name: 'Maya🤍', gender: 'female', avatar: 'meera' },
  },
  rejectReactions: ['Seriously? 😭', "Fine, I'm leaving!", 'Okay, bye! 🙄'],
  coupleRejectReactions: ['Seriously? 😭 Both of us?!', 'Fine, we are leaving together! 🤍'],
};

const modules = import.meta.glob<{ privateCafeCustomers: CafeCustomerConfig }>('./private/content/cafeCustomers.ts', {
  eager: true,
});

const entry = Object.values(modules)[0];
export const cafeCustomers: CafeCustomerConfig = entry?.privateCafeCustomers ?? fallback;

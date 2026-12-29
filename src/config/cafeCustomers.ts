/* Accessor for the editable Royal Café customer configuration. */

export interface CafeCustomerConfig {
  friends: string[];
  couple: { first: string; second: string };
  rejectReactions: string[];
  coupleRejectReactions: string[];
}

const fallback: CafeCustomerConfig = {
  friends: ['Maya', 'Meera', 'Kavin', 'Diya', 'Ravi', 'Nila', 'Vihaan', 'Thara'],
  couple: { first: 'Arjun🤍', second: 'Maya🤍' },
  rejectReactions: ['Seriously? 😭', "Fine, I'm leaving!", 'Okay, bye! 🙄'],
  coupleRejectReactions: ['Seriously? 😭 Both of us?!', 'Fine, we are leaving together! 🤍'],
};

const modules = import.meta.glob<{ privateCafeCustomers: CafeCustomerConfig }>('./private/content/cafeCustomers.ts', {
  eager: true,
});

const entry = Object.values(modules)[0];

export const cafeCustomers: CafeCustomerConfig = entry?.privateCafeCustomers ?? fallback;

import type { CafeCustomerConfig } from '../../cafeCustomers';

/* ────────────────────────────────────────────────────────────────────────────
   EDITABLE: Royal Café customers.
   The exact spellings and emojis below are preserved on purpose.
   Genders and character illustrations are set explicitly for every person.
   Krishna🤍 (male) and Pavii🤍 (female) are a couple: they always visit
   together and never appear as separate customers.
   ──────────────────────────────────────────────────────────────────────────── */

export const privateCafeCustomers: CafeCustomerConfig = {
  friends: [
    { name: 'Murali', gender: 'male', avatar: 'kavin' },
    { name: 'Priyan', gender: 'male', avatar: 'ravi' },
    { name: 'Ambrishh', gender: 'male', avatar: 'vihaan' },
    { name: 'Kamalesh', gender: 'male', avatar: 'kavin' },
    { name: 'Kavya', gender: 'female', avatar: 'ananya' },
    { name: 'Karthika', gender: 'female', avatar: 'meera' },
    { name: 'Madhu', gender: 'female', avatar: 'diya' },
    { name: 'Charu', gender: 'female', avatar: 'nila' },
    { name: 'Muthu ram', gender: 'male', avatar: 'ravi' },
    { name: 'Pradeesh', gender: 'male', avatar: 'vihaan' },
    { name: 'Nandha kumar', gender: 'male', avatar: 'kavin' },
    { name: 'Naveen', gender: 'male', avatar: 'ravi' },
    { name: 'Sanjai', gender: 'male', avatar: 'vihaan' },
    { name: 'Yawash', gender: 'male', avatar: 'kavin' },
    { name: 'Charulatha', gender: 'female', avatar: 'thara' },
    { name: 'Swetha', gender: 'female', avatar: 'ananya' },
    { name: 'Raj Priyan', gender: 'male', avatar: 'ravi' },
    { name: 'Janet', gender: 'female', avatar: 'diya' },
    { name: 'Dharshinii💜', gender: 'female', avatar: 'meera' },
    { name: 'Anushka🩷', gender: 'female', avatar: 'thara' },
  ],
  couple: {
    first: { name: 'Krishna🤍', gender: 'male', avatar: 'krishna' },
    second: { name: 'Pavii🤍', gender: 'female', avatar: 'meera' },
  },
  /** Playful reactions when "No food for you! 😂" is pressed. */
  rejectReactions: [
    'Seriously? 😭',
    "Fine, I'm leaving!",
    'Enakku mattum yen? 😭',
    'I came all this way for nothing!',
    'Okay, bye! 🙄',
  ],
  coupleRejectReactions: [
    'Seriously? 😭 Both of us?!',
    'Fine, we are leaving together! 🤍',
    'Enakku mattum yen? 😭💔',
    'We came all this way for nothing!',
  ],
};

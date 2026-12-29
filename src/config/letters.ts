import { personalConfig } from './personal';
import type { LetterConfig } from './schema';

/* The combined letter collection. Every envelope is always open: nothing is
   locked, earned or counted. */

export const letters: LetterConfig[] = [...personalConfig.letters, ...personalConfig.gardenNotes];

/* Envelopes shown on the Letters page. Only the approved birthday letter is
   listed now. To add a new envelope later, add its id here (and its content in
   private/content/letters.ts or gardenNotes.ts). */
export const lettersPageLetterIds: string[] = ['birthday'];
export const lettersPageLetters: LetterConfig[] = letters.filter((letter) =>
  lettersPageLetterIds.includes(letter.id),
);

export const standardLetters = letters.filter((letter) => letter.kind !== 'garden');
export const gardenNotes = letters.filter((letter) => letter.kind === 'garden');

export const LETTER_GROUPS: { id: string; label: string }[] = [
  { id: 'comfort', label: 'Whenever you need them' },
  { id: 'special', label: 'The most special envelopes' },
  { id: 'garden', label: 'Notes from our garden' },
];

export const getLetterGroup = (letter: LetterConfig): string => {
  if (letter.kind === 'garden') return 'garden';
  if (letter.kind === 'birthday' || letter.kind === 'special') return 'special';
  return 'comfort';
};

export const getLetterById = (id: string): LetterConfig | undefined => letters.find((letter) => letter.id === id);

export const getAlwaysAvailableLetterIds = (): string[] => letters.map((letter) => letter.id);

/** Every letter is freely available from the beginning. */
export const isLetterUnlocked = (
  _letter: LetterConfig,
  _unlockedLetters?: string[],
  _achievements?: string[],
): boolean => true;

export const getLetterUnlockHint = (_letter: LetterConfig): string => '';

import { personalConfig } from './personal';
import type { LetterConfig } from './schema';

/* The combined letter collection: nine envelopes plus collectible garden notes. */

export const letters: LetterConfig[] = [...personalConfig.letters, ...personalConfig.gardenNotes];

export const standardLetters = letters.filter((letter) => letter.kind !== 'garden');
export const gardenNotes = letters.filter((letter) => letter.kind === 'garden');

export const LETTER_GROUPS: { id: string; label: string }[] = [
  { id: 'comfort', label: 'Whenever you need them' },
  { id: 'celebrate', label: 'For brighter days' },
  { id: 'special', label: 'The most special envelopes' },
  { id: 'garden', label: 'Notes from our garden' },
];

export const getLetterGroup = (letter: LetterConfig): string => {
  if (letter.kind === 'garden') return 'garden';
  if (letter.kind === 'birthday' || letter.kind === 'special') return 'special';
  if (!letter.alwaysAvailable) return 'celebrate';
  return 'comfort';
};

export const getLetterById = (id: string): LetterConfig | undefined => letters.find((letter) => letter.id === id);

export const getAlwaysAvailableLetterIds = (): string[] =>
  letters.filter((letter) => letter.alwaysAvailable).map((letter) => letter.id);

export const isLetterUnlocked = (
  letter: LetterConfig,
  unlockedLetters: string[],
  achievements: string[],
): boolean => {
  if (unlockedLetters.includes(letter.id)) return true;
  if (letter.alwaysAvailable) return true;
  if (letter.unlockAchievement && achievements.includes(letter.unlockAchievement)) return true;
  return false;
};

export const getLetterUnlockHint = (letter: LetterConfig): string => {
  if (!letter.unlockAchievement) return '';
  const hints: Record<string, string> = {
    'pavii-foodie': 'Win it by playing Pavii’s Foodie Adventure and collecting 15 tasty things.',
    'keeper-of-our-memories': 'Win it by completing two rounds of Perfect Match.',
  };
  return hints[letter.unlockAchievement] ?? 'Unlock it by playing in our little world.';
};

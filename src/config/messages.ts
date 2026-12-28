import { personalConfig } from './personal';

/* Friendly accessors for the active (private or demo) configuration. */

export const messages = personalConfig.messages;
export const kothamalliMessages = messages.kothamalli;
export const dailyNotes = messages.dailyNotes;
export const krishnaMessages = messages.krishnaPanel;
export const loadingMessages = messages.loading;
export const gardenHeartMessages = messages.gardenHeart;
export const hugMessages = messages.hugs;
export const compliments = messages.compliments;
export const eggMessages = messages.eggs;
export const gameCopy = personalConfig.games;
export const stepsCopy = personalConfig.steps;

export const getDailyNoteForDate = (date: Date): (typeof dailyNotes)[number] => {
  const start = new Date(2024, 0, 1);
  const localDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const days = Math.floor((localDay.getTime() - start.getTime()) / 86_400_000);
  const index = ((days % dailyNotes.length) + dailyNotes.length) % dailyNotes.length;
  return dailyNotes[index];
};

import { personalConfig } from './personal';
import type { SongConfig } from './schema';

/* Edit titles, artists, notes, links and artwork in the active config. */

export const songs: SongConfig[] = personalConfig.songs;

const isHttpUrl = (value: string | undefined): boolean => Boolean(value && /^https?:\/\//i.test(value.trim()));

const isAudioSource = (value: string | undefined): boolean => {
  const url = value?.trim();
  if (!url) return false;
  return /^(https?:)?\/\//i.test(url) || url.startsWith('/');
};

export const hasExternalLink = (song: SongConfig): boolean => isHttpUrl(song.link);

export const hasPlayableAudio = (song: SongConfig): boolean => isAudioSource(song.audioUrl);

export const isSongPlaceholder = (song: SongConfig): boolean => Boolean(song.placeholder);

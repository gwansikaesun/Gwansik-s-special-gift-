/* A tiny global event so any page can send Pavii a warm virtual hug. */

export const HUG_EVENT = 'otd:hug';

export interface HugDetail {
  message?: string;
}

export function requestHug(message?: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<HugDetail>(HUG_EVENT, { detail: { message } }));
}

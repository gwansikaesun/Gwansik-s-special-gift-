import type { PersonalConfig } from './schema';
import { demoConfig } from './presets/demo';

/* Resolve the active configuration.
   - `VITE_PRESET=demo` forces the safe fictional demo (Maya / Arjun).
   - Otherwise the complete original personal configuration in
     `src/config/private/personal.ts` is used for both development and
     production builds.
   - When the private file is absent, the demo is used automatically.

   The original personal content (including the exact birthday letter and
   Ae-sun letter) is deliberately tracked in Git and included in the public
   Vercel build at Krishna's explicit request. No credentials, API secrets or
   private photographs are part of it. `.env` files and private photographs
   stay git-ignored. */

const privateModules = import.meta.glob<{ personalConfig: PersonalConfig }>('./private/personal.ts', {
  eager: true,
});

const privateEntry = Object.values(privateModules)[0];
const forceDemo = import.meta.env.VITE_PRESET === 'demo';
const hasPrivate = Boolean(privateEntry?.personalConfig);

export const usingPrivatePreset = !forceDemo && hasPrivate;

export const personalConfig: PersonalConfig =
  !forceDemo && privateEntry?.personalConfig ? privateEntry.personalConfig : demoConfig;

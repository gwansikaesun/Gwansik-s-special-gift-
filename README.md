# Our Tangerine Days 🍊

**A little universe for my special person.**

A cozy, hand-illustrated interactive gift made for Pavii, my Ae-sun. Made with love, by Krishna.

Built with React, TypeScript, Vite, Tailwind CSS and Framer Motion. No backend, no accounts, no analytics and no paid services. Progress is saved in the browser with LocalStorage.

---

## What is inside

- **The Colours You Gave Me** — a black-and-white opening film that turns into warm colour when you tap the glowing tangerine. Replay it from Settings.
- **Illustrated village map** — nine places to explore, with little secrets hidden around (sun, moon, butterfly, rare tangerine and more).
- **Four playable mini-games**
  - *Gwan-sik's Tangerine Garden* — catch tangerines, golden ones, heart ones and rare glowing letters; avoid rotten ones. Keyboard, mouse and touch.
  - *Pavii's Foodie Adventure* — a three-lane snack run with twelve cute food sprites, power-ups, combos, Classic and Relaxed modes.
  - *Our Royal Café* — a cozy café shift: pick a cup, choose coffee or tea, add ingredients, pour, plate samosas and serve. Krishna visits too. (A fictional, personalized café — not an exact reconstruction.)
  - *Perfect Match* — memory card matching in Easy, Medium and Hard, with best records.
- **Our Little Tree** — a virtual tangerine tree that grows when watered, never dies and welcomes you back warmly.
- **Letters from Gwan-sik** — comfort letters always open, milestone letters unlocked by play, plus collectible garden notes. The original birthday letter is preserved exactly as written.
- **Those Little Steps** — a quiet illustrated college staircase with hidden moments.
- **Our Soundtrack** — a vinyl/cassette corner for songs. Placeholder slots are clearly marked, and only real audio files play.
- **Kothamalli's Corner** — seven moods, each with its own set of affectionate messages that do not repeat until they have all been seen.
- **Our Memory Lane** — a Polaroid scrapbook with seven pages, ready for real photos and captions.
- **The Four Seasons of Us** — spring, summer, autumn and winter themes that change the village map, tree garden, particles and ambience.
- **Daily Love Notes** — 50 notes chosen from the local date, with favourites and no streaks or missed-day guilt.
- **Love Points, achievements and rewards** — nine achievements, collectible rewards, secret notes, garden decorations, garden-game accessories and playful virtual coupons.
- **14 Easter eggs**, a persistent floating **Krishna?** button, personalised loading and empty states.
- **Audio** — original procedural Web Audio (gentle music-box melody, ambience, sound effects). Muted by default; controls in Settings; preferences saved.
- **Settings** — music/SFX/ambience controls, replay opening, export progress as JSON, import progress, and reset with confirmation.

No fake buttons or simulated playback: songs only play through a real `<audio>` player when a real audio URL exists, and links open in a new tab.

---

## Run locally

Requires **Node.js 20+** and npm.

```bash
npm install        # or: npm ci (uses package-lock.json)
npm run dev        # http://localhost:3000
npm run typecheck  # TypeScript check
npm run build      # tsc -b && vite build → dist/
npm run preview    # serve the production build on http://localhost:4173
```

No environment variables are required.

---

## Configuration and presets

All personalized words live in typed config objects (`src/config/schema.ts`). Components read them through the accessor files in `src/config/` (for example `letters.ts`, `songs.ts`, `memories.ts`, `rewards.ts`, `messages.ts`, `achievements.ts`).

The active preset is chosen in `src/config/personal.ts`:

- **Original personal configuration (default, dev and production):** `src/config/private/personal.ts`, with content in `src/config/private/content/*.ts`. This is the complete original version: the exact birthday letter, the Ae-sun letter, all affectionate messages, daily notes, game dialogue, songs/memories placeholders, coupons and seasonal copy. It is tracked in Git so Vercel builds the full original site, and the originals are preserved word for word.
- **Fictional demo:** `src/config/presets/demo.ts` (Maya / Arjun), used only when `VITE_PRESET=demo` is set locally or in Vercel.
- The earlier sanitized public preset was removed at Krishna's request.

### Personalising the content

Edit the files in `src/config/private/` (or wire your own preset into `src/config/personal.ts`):

- **Names, nicknames, greeting, signature** — `people`, `greeting`, `intro`, `locations`.
- **Messages** — `messages.kothamalli` (7 moods), `messages.dailyNotes` (50), `messages.krishnaPanel`, `messages.eggs`, `messages.tree*`, `messages.compliments`, `messages.hugs`.
- **Letters** — `letters` (nine envelopes) and `gardenNotes` (four rare-tangerine notes). Each letter body keeps its exact whitespace and emojis.
- **Soundtrack** — `songs`: replace the placeholder title/artist/note, add an external `link` (Spotify / YouTube) and/or a real `audioUrl` (original or properly licensed audio only) and optional `artwork`. Leave `placeholder: true` off real entries. With no link or audio, no player is shown.
- **Memory Lane** — `memories`: entries are placeholders until real photos and captions are added. To add a photo, put it in `public/private-photos/` (git-ignored) and set `photo: '/private-photos/name.jpg'`. Files in `public/` become public when deployed, so only add photos after real server-side protection exists. Empty entries keep their original decorative Glyph art. Never use stock photos as if they were real people.
- **Coupons** — `coupons`: playful virtual gifts with an `unlockLp` threshold. Keep them clearly non-financial.
- **Seasons, game dialogue, café orders, steps copy** — `seasons`, `games`, `steps`.

After editing, run `npm run typecheck && npm run build`.

---

## Privacy — please read before publishing

This is a deeply personal gift, so the project is deliberately careful:

- **A frontend bundle is public.** Anyone who has the URL can download all JavaScript, CSS and assets. `noindex, nofollow` meta tags and the `X-Robots-Tag` header only discourage search engines; they are **not** access control. A private GitHub repository does **not** make a Vercel deployment private.
- **What is published:** By Krishna's explicit choice, the complete original romantic content in `src/config/private/` — including the exact original birthday letter and Ae-sun letter, all messages and personal notes — is tracked in Git and included in the public Vercel build. The site still contains **no** private photographs, audio files, credentials or API secrets. `.env` files (except `.env.example`) and `public/private-photos/*` remain git-ignored. Never add credentials, API keys or private photos to the repository or public folder.
- **No analytics, tracking, cookies, accounts or external data calls.** Progress (intro completion, high scores, Love Points, letters, achievements, tree, decorations, season, audio preferences, Easter eggs, rewards) stays in this browser under the LocalStorage key `our-tangerine-days.progress`. Corrupted or older data falls back safely. Settings let you export/import JSON and reset.
- **If you later add more sensitive material** (private photographs, new intimate details, anything you do not want the public to read), add genuine **server-side access protection** first (for example an authenticated API or edge middleware that serves protected content only after login). Do **not** rely on a frontend password screen or LocalStorage PIN — those are not security. Put protected media behind the same server-side check.
- `VITE_PRESET=demo` produces the fictional demo and is safe for a public demo URL.

---

## Deploy on Vercel (manual)

1. Push this repository to GitHub (or import it into Vercel).
2. In Vercel, **Add New → Project** and import the repo.
3. Use these settings (already declared in `vercel.json`):

   | Setting | Value |
   | --- | --- |
   | Framework Preset | **Vite** |
   | Root Directory | `./` |
   | Install Command | `npm ci` |
   | Build Command | `npm run build` |
   | Output Directory | `dist` |
   | Environment Variables | none required (`VITE_PRESET=demo` is optional; leave unset to use the full original personal configuration) |

4. Deploy. `vercel.json` rewrites every route to `/index.html`, so refreshing nested routes such as `/tree`, `/letters` or `/games/royal-cafe` does not 404, and it adds `X-Robots-Tag: noindex, nofollow`, `X-Content-Type-Options: nosniff` and `Referrer-Policy: no-referrer`.
5. After deployment, confirm the browser tab title is **Our Tangerine Days — For My Pavii 🍊** and the tangerine favicon loads.

Production output goes to `dist/` and is git-ignored. The build is fully static; there are no hardcoded localhost URLs or server dependencies.

---

## Project structure

```
index.html                  Title, noindex/nofollow, theme colour, favicon
vercel.json                 Vercel settings, SPA rewrites, headers
public/favicon.svg          Original tangerine favicon
public/private-photos/      Git-ignored (README placeholder only)
src/
  App.tsx                   Routes, providers, error boundary, opening gate
  main.tsx                  Entry (fonts + styles)
  pages/                    Opening, Village, games wrappers, Tree, Letters, Steps,
                            Soundtrack, Kothamalli, MemoryLane, Seasons, Rewards,
                            Notes, NotFound
  games/
    tangerine-garden/       Canvas arcade game (engine, draw, component)
    foodie-adventure/       Canvas three-lane runner (sprites, engine, draw, component)
    royal-cafe/             Café order logic, art, scene, component
    perfect-match/          Memory card game
  features/letters/         LetterReader (accessible modal, exact whitespace)
  components/               Layout, UI, original SVG illustrations
  context/                  Toast, Progress (unified state + persistence), Audio
  config/
    schema.ts               Typed content schema
    personal.ts             Active preset selector
    presets/demo.ts         Fictional demo preset (VITE_PRESET=demo)
    private/                Original personal configuration + content (tracked, default)
    letters.ts, songs.ts, memories.ts, rewards.ts, achievements.ts, messages.ts, village.ts, ...
  utils/                    storage, progress, tree, date, audioEngine, hug
  index.css                 Palette, paper textures, animations
```

---

## Verification

- `npx tsc -b --pretty false` passes with no errors.
- `npm run build` succeeds; routes are lazy-loaded into separate chunks.
- Browser checks at a 390 px mobile viewport:
  - Opening film: black-and-white → tap → reveal lines and `Enter Our Little World ♡`.
  - All routes load with no console errors and no horizontal overflow; unknown routes show the friendly NotFound page.
  - Birthday letter and Ae-sun letter rendered with exact text as the default active content, and present in the production build.
  - Village eggs, tree actions, letters locking/unlocking, music corner, Kothamalli moods, scrapbook pages, seasons switching, rewards and daily notes are implemented and interactive.
  - The four games are started and their controls exercised in the browser.
- LocalStorage persistence, export/import/reset are implemented in `ProgressContext` / `SettingsModal`.

These checks are focused smoke and interaction checks, not exhaustive automated tests across every device. Please do a final eyes-on check on the real phone and after adding any real songs or photos.

---

## Known limitations

- **Songs** are placeholder slots until real titles, notes, links or licensed audio are added. No copyrighted audio is included.
- **Photos and captions** in Memory Lane are placeholders with original Glyph illustrations until real ones are added. No stock photos are used.
- **Our Royal Café** is a cozy fictional illustration inspired by "our Royal Café", not an accurate reconstruction.
- **Coupons** are playful virtual gifts, not real bookings, payments, commitments or financial transactions.
- **No backend or server-side auth**: this public build is static. It includes the original romantic content by choice, but contains no private photographs, credentials or secrets. Add real server-side protection before putting private photos or any more sensitive material online.
- **Easter eggs / letters / rewards** rely on browser localStorage, so progress is per browser and device; clearing site data removes it (export first).
- **Audio** uses original procedural Web Audio and starts muted; songs with external links open Spotify/YouTube in a new tab and may require network access.

---

## Credits

Original illustrations (SVG, Canvas and CSS), interface, games, music-box melodies and sound effects were created for this project. Fonts are bundled locally via `@fontsource` (Playfair Display, Caveat, Nunito). Built with React, Vite, Tailwind CSS, Framer Motion and React Router.

**Our Tangerine Days — For Pavii, my Ae-sun. Forever special, always with love.**

**— Krishna. 🍊🤍🫂**

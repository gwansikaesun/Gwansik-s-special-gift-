# Private content

Put Krishna's personal configuration in this folder as `personal.ts`.
The file exports `personalConfig` of type `PersonalConfig` from `../../config/schema`.

This folder is excluded from Git by `.gitignore`. The app automatically uses
`personal.ts` when it exists, and falls back to the public demo configuration
when it does not.

To force the public demo instead, set `VITE_PRESET=demo` in `.env.local`.

## Important privacy note

This is a frontend-only app. Anything in `personal.ts` is compiled into the
JavaScript bundle when you run `npm run build`. A gitignored file keeps content
out of Git, but it does not keep it out of a public website. Do not deploy the
personal build publicly unless you add real server-side access protection.
Read the Privacy section in the project README before publishing.

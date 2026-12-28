# Audio files

This folder holds the six soundtrack songs for local development and testing.
They are copyrighted recordings. They are ignored by Git and must not be
committed to the public repository or deployed publicly unless distribution
rights are confirmed.

Expected local files:

- `unna-nenachathum.m4a`
- `pularaadha.m4a`
- `naan-un-aruginilae.m4a`
- `kurumugil.m4a`
- `oh-oh.m4a`
- `kaathalai-solla-mudiyatha.m4a`

For production, set each song's `audioUrl` in
`src/config/private/content/world.ts` to an official authorized playback
source (for example an authorized streaming link), or remove the field.
The player never pretends to play unavailable audio: it shows a clear
message and keeps every other control working.

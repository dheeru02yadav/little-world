# LITTLE WORLD

A multilingual 2D learning adventure for children aged 3–8.
**Learn → Explore → Test → Hint → Reward → Progress.**

## Run

```bash
npm install
npm run dev          # http://localhost:5183
npm run build        # production build + PWA service worker in dist/
npx vite preview --port 5183   # serve the build (offline/PWA works here, not in dev)
```

## What's inside

| Area | Where |
|---|---|
| Six worlds, 23 lessons (letters, counting, tens, adding, taking away, patterns, animals, habitats, groups, fruits, vegetables, food colours, healthy eating, colours, colour hunt, mixing, shapes, shapes around us, sides and corners) | `src/content/data.ts`, `src/lessons/pages.tsx` |
| Quiz engine: image choice, listen-and-choose, letters, numbers, counting, add/subtract, patterns, colours, mixing, shapes, sides, habitats, groups, fruit/veg, matching; adaptive level 1–3; hints stored per question | `src/content/questions.ts`, `src/screens/TestScreen.tsx` |
| 8 mini games (memory, animal sounds, letter hunt, count apples, fruit/veg sort, colour balloons, shape puzzle, picture puzzle) | `src/games/games.tsx` |
| Stars, 40 stickers, 11 badges, 7 outfits for Ellie | `src/content/progress.ts`, `src/screens/RewardsScreen.tsx`, `src/components/Costume.tsx` |
| Parent area behind a multiplication gate: text language, voice language, narration, auto-read, speed, sounds, progress, reset, offline status, install | `src/screens/ParentScreen.tsx` |
| Progress + settings in localStorage (`lw.settings.v1`, `lw.progress.v1`) | `src/store/store.tsx` |
| Speech: Web Speech API, voice picked per language, honest "no voice" notice | `src/audio/speech.ts`, `src/audio/useNarrator.ts` |
| Sound effects synthesised with WebAudio (no files) | `src/audio/sfx.ts` |

## Languages

30 languages in `src/i18n/locales/<code>.json`, registry in `src/i18n/languages.ts`
(locale, voice tags, text direction, script font, native digits). Arabic and Urdu are right-to-left.
Text language and voice language are independent. On first launch the text stays English and the voice
defaults to the device's language when supported (a guess, shown to the parent as such).

**Add a language:** add an entry to `LANGUAGES`, copy `en.json` to `<code>.json`, translate, then run
`node scripts/check-i18n.mjs <code>` (checks keys, arrays and `{placeholders}`). Script fonts load per language
from `@fontsource` packages (`src/i18n/fonts.ts`).

## Art

Illustrations are generated with Google Antigravity's image model and post-processed locally:

```bash
node scripts/gen-queue.mjs     # quota-friendly queue: one image at a time, waits out rate limits
node scripts/harvest.mjs       # collect any lw_* images from ~/.gemini/antigravity/brain into assets-src/
python3 scripts/process.py     # assets-src/*.png -> public/assets/*.webp (white background removed for characters)
```

Prompts and the style guide live in `scripts/assets.mjs`. A missing picture falls back to an emoji drawing
(`src/content/emoji.ts`), so every screen stays usable.

## Child safety

No ads, chat, links, accounts or personal data. Everything stays on the device. Parent controls are behind a gate.

# Project Status — Dour / Turn (`MaryamJaberi/Dour-new`)

Last verified: 2026-12-04 (by reading the code and docs on `main` at `9c47da2`; tests were not re-run for this check)

## What It Is

A pass-the-phone party word-guessing game: players sit in a circle with teammates opposite each other, one phone goes around, and each team guesses words against the clock. It is a React web app installable as a PWA, published on GitHub Pages, with an optional Capacitor Android wrapper.

The project is **shipped and in maintenance mode: fix reported bugs only, no heavy new work** ([docs/project-brief.fa.md](docs/project-brief.fa.md)).

## What Works Now

- **Game flow**: intro → setup → player names → seating confirmation → category choice → gameplay → end-game winner screen, plus help and history screens (`screens/*.tsx`, orchestrated by `App.tsx`).
- **Teams of 4, 6 or 8 players** with opposite seating (`types.ts`, `screens/SeatingConfirmScreen.tsx`, `components/PlayerCircle.tsx`).
- **Word bank**: about 356 entries in 14 categories (`constants.tsx` `CATEGORIES`), each with 3 difficulty levels (easy single words, medium compounds, hard phrases/proverbs) plus a mixed mode, and each entry translated into 9 languages (`words.ts`, `extraWords.ts`).
- **9 UI languages**: fa, en, nl, de, fr, ar, tr, pl, uk, with RTL for fa and ar (`i18n.ts`, `translations.ts`).
- **Game modes**: classic, daily challenge (date-seeded), and custom word packs with share codes (`types.ts` `GameMode`, `database.ts`).
- **Achievements (10), XP/levels, per-player lifetime stats, match history and word anti-repeat memory**, stored local-first in `localStorage` (`database.ts` `LocalFirstDatabase`).
- **Optional Google sign-in** for cloud sync via Firebase Auth + Firestore (`firebase.ts`, `firestore.rules`). The game runs without signing in.
- **Sound engine**: correct-guess melodies, wooden tick-tock timer, last-5-seconds alarm, menu ambience, separate master/SFX/BGM toggles (`soundManager.ts`).
- **Undo button** during a turn and an install prompt for the PWA (`screens/GameplayScreen.tsx`, `components/InstallPromptModal.tsx`).
- **Automated tests** (Vitest + Testing Library): game logic, 100 simulated scenarios, sound, database, i18n and user flows (`tests/`). Last recorded run in `README.md`: 18 Nov 2026, 159 tests, all passing.
- **CI/CD**: `.github/workflows/deploy.yml` builds and deploys to GitHub Pages on every push to `main`; `.github/workflows/android-build.yml` builds a signed AAB + debug APK on demand or on `v*` tags.

## What Is Half-Done

- **Manual QA still open** (`README.md`): one full round with four real people, and a review of the word lists for duplicate or unsuitable words.
- **Maryam's 10-scenario QA checklist** (`docs/project-brief.fa.md`) has no recorded pass/fail result per scenario anywhere in the repo.
- **Offline play is claimed but not built**: the QA checklist and Play Store text say "100% offline", but there is no service worker, and `index.html` loads Tailwind from `cdn.tailwindcss.com`, the Vazirmatn font from Google Fonts and an import map from `esm.sh`. A cold start without network will probably not render correctly. (Unverified on a device.)
- **Google Play release**: `docs/play-store-guide.fa.md` and the Android workflow exist, but nothing in the repo records whether the app was ever submitted. The guide still tells the reader to merge `feature/database-i18n-overhaul` (stale) and mentions a `playstore-assets` file that is not in the repo.
- **AI Studio bridge is off** until the `AISTUDIO_REPO` variable is set (`AGENTS.md`).

## Known Bugs / Security Notes

Bugs and inconsistencies (none fixed here; docs-only change):
- Test-count drift: `README.md` says the last run had "5 files"; `tests/` now has 7 test files. Re-run `npm test` and update the README line.
- Language claims disagree: `README.md` and the `<meta name="description">` in `index.html` say "Persian and English"; the code supports 9 languages.
- `metadata.json` declares `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`, and `vite.config.ts` injects `GEMINI_API_KEY` into the bundle, but no source file calls Gemini. Leftover from AI Studio.

Security:
- No private keys, keystores or `.env` files are committed; `.gitignore` covers them (`SECURITY.md`).
- `firebase-applet-config.json` contains the Firebase **web** config (API key, project ID, OAuth client ID). Firebase web keys are public by design; protection comes from `firestore.rules` (owner-only access under `users/{uid}`, public read of `publicPacks`, and create only by the signed-in owner with 3–200 words). Worth confirming in the Google Cloud console that the key has HTTP-referrer restrictions.
- `vite.config.ts` would bake `GEMINI_API_KEY` into the public JS bundle if it were ever set at build time. It is not set in `deploy.yml`, so today nothing leaks. Do not set it.
- `publicPacks` are world-readable by design (share codes). There is no moderation of shared word lists.

## Tech Stack

- React 19 + TypeScript 5.8, built with Vite 6 (`package.json`, `vite.config.ts`, `base: './'` for GitHub Pages)
- Tailwind CSS via CDN script (`index.html`), plus `index.css`; icons from `lucide-react`
- Firebase 12 (Auth with Google popup, Firestore) for optional sync
- Capacitor 8 Android (`capacitor.config.ts`, app ID `com.solonovate.dour`, `android/`)
- Tests: Vitest 4, jsdom, Testing Library (`tests/`, `npm test`)
- Lockfiles: both `package-lock.json` and `bun.lock` are present; CI uses `npm install`

## Where Data / Images Live

- **Word bank**: `words.ts` (core) and `extraWords.ts` (extra), merged into `WORD_BANK`; categories in `constants.tsx`.
- **UI text**: `translations.ts`, `i18n.ts`.
- **Player data**: browser `localStorage` (keys `dor_settings`, `dor_sound_*` and the keys in `database.ts`); optionally mirrored to Firestore under `users/{uid}/…` and `publicPacks/{shareCode}` (`firestore.rules`, `firebase-blueprint.json`).
- **Images**: app icons `public/icon-192.png` and `public/icon-512.png`; mascots and icons are drawn in code (`components/Mascots.tsx`, `components/NeonIcons.tsx`). No other image assets.
- **Privacy policy**: `public/privacy-policy.html` (served at `/Dour/privacy-policy.html`).

## Live Link

https://maryamjaberi.github.io/Dour/

(`AGENTS.md`: Maryam's site rebuilds this copy from `main` every six hours.)

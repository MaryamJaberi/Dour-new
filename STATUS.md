# Project Status — Dour (`Dour-new`)

## What It Is
Dour (دور / Tik-Tak) is a fast, offline-first pass-the-phone team word and party game supporting Persian, English, and multiple additional languages, with dynamic sound effects and an Android Capacitor build.

## What Works Now
- Core pass-the-phone team gameplay loop, timer, scoring, and sound effects (`soundManager.ts`).
- Offline-first web build deployed via GitHub Actions to GitHub Pages (`vite.config.ts` with `base: './'`).
- Multi-language word bank (`words.ts`, `extraWords.ts`, `translations.ts`, `i18n.ts`).
- Android Capacitor wrapper (`android/`, `capacitor.config.ts`) updated to package ID `com.solonovate.dour` on branch `feature/solonovate-package-id`.
- Unit tests via Vitest (`tests/`).

## What Is Half-Done
- Branch `feature/solonovate-package-id` has the updated Android package ID (`com.solonovate.dour`) and Play Store release prep (`PLAY_STORE_GUIDE.md`), not yet merged into `main`.
- Online/Firebase features depend on `firebase-applet-config.json` and Firestore rules (`firestore.rules`).

## Known Bugs / Security Notes
- `firebase-applet-config.json` (and compiled Android bundle `android/app/src/main/assets/public/assets/index-*.js`) contains a hardcoded Firebase Web API key (`AIzaSy...IeZg`). Ensure Firestore security rules and HTTP referrer restrictions are enforced, or move to environment variables.

## Tech Stack
- React, TypeScript, Vite, Tailwind CSS, Lucide React
- Capacitor (`@capacitor/android`, `@capacitor/core`)
- Firebase (client SDK)
- Vitest + Testing Library

## Where Data / Images Live
- Word lists & i18n data: `words.ts`, `extraWords.ts`, `database.ts`, `translations.ts`, `i18n.ts`
- Static assets & icons: `public/`, `android/app/src/main/res/`
- Built static output: `dist/`

## Live Link
- Web: https://maryamjaberi.github.io/Dour/
- Google Play: https://play.google.com/store/apps/details?id=com.solonovate.dour

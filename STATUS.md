# Project Status — Dour / Turn (`MaryamJaberi/Dour-new`)

Last verified: 2026-12-24, by reading the code, running the tests, type check and build, and opening the built site in a browser. Not tested on a real phone.

## What It Is

A pass-the-phone party word-guessing game: teammates sit opposite each other, one phone goes around, and each team plays against its own clock. It is a React web app that can be installed as a PWA, with an Android wrapper that has not been released from this repo. In the portfolio it is called Tik-Tak.

The project is **live and in maintenance mode**: bug fixes and the work approved in [GOALS.md](GOALS.md) only.

## What Works Now

- **Game flow**: intro → setup → categories → player names → seating → gameplay → winner screen, plus help and history (`App.tsx`, `screens/`).
- **Setup**: 4, 6 or 8 players in teams of two; 3–10 rounds (default 3); 60–300 seconds per round (default 90). Fast mode is the default; a "pass the phone" screen is optional.
- **Scoring**: each team starts with rounds × round time ÷ number of teams. The team holding the phone when a round ends loses 30 seconds. The team with the most time left wins.
- **Word bank**: 356 entries in 14 categories, each filled in for 9 languages (`words.ts` 242, `extraWords.ts` 114). By difficulty: 191 easy, 105 medium, 60 hard. Difficulty is set by hand per entry. There are no exact duplicates in Persian or English.
- **Languages**: the picker shows 9 (fa, en, nl, de, fr, ar, tr, pl, uk). The approved target is fa and en only.
- **Daily challenge**: the date decides the categories and the difficulty. The words themselves are drawn at random on each device.
- **Custom word packs**: create, import, delete, and share as a text code starting with `DOUR1:`, which works without a server.
- **History, leaderboard, XP and 10 achievements**, stored in the browser (`database.ts`). The leaderboard's word count per player is the match total divided by the number of players, not a personal count.
- **Optional Google sign-in**: starts only when the player signs in inside this game, even if they are already signed in to another game on the same site. Settings, stats, history and packs sync both ways. Leaderboard profiles and daily results are only uploaded.
- **Sound and vibration**: 6 correct-guess melodies, a soft tick, an alarm in the last 5 seconds, music on the intro screen (`soundManager.ts`).
- **Offline**: after one complete visit with a connection, the game opens and plays with no network. Checked on 2026-12-24 in a phone-sized desktop browser with the server switched off; not yet on a real phone. Styles and fonts are bundled, and a service worker keeps the files (`sw.template.js`, `offlinePlugin.ts`). The build stops if a page or stylesheet loads something from another site. Online visits get a new version straight away.
- **Undo**: for 3 seconds after a correct guess, in fast mode only, until the round ends.
- **Refresh**: a running game is kept on the device for 12 hours. After a refresh or a closed tab it opens again, paused.
- **Small selections**: words of the chosen level come first, then other levels of the same categories. Words from other categories are never added.
- **Checks on 2026-12-24**: 196 of 196 tests in 9 files pass, `npm run lint` is clean, `npm run build` succeeds.

## What Is Half-Done

- **Manual QA**: the 10 scenarios in [docs/project-brief.fa.md](docs/project-brief.fa.md) have no recorded result, and one full round with four real people is still to be played.
- **Word review**: nobody has yet checked the list for unsuitable or too obscure entries.
- **Pull request checks**: no workflow runs the tests on a pull request yet.
- **Google Play**: parked in GOALS.md. The Android workflow built the app for the first time on 2026-12-24 ([run](https://github.com/MaryamJaberi/Dour-new/actions/runs/51637630026)). The signing secrets are not set, so the AAB is unsigned and Google Play will not accept it. The APK has not been tried on a phone. The app ID is `io.github.maryamjaberi.dour`, the same as this game's existing app in Play Console; `com.solonovate.dour` belongs to Dour: Language. See [the guide](docs/play-store-guide.fa.md).

## Automation

| Workflow | State on 2026-12-24 |
|---|---|
| Live copy at `/Dour/` (built by the site repo every six hours) | `tools/synced.json` in the site repo names the copied commit |
| `deploy.yml` (this repo's own GitHub Pages) | Working; runs on every push to `main` |
| `aistudio-sync.yml` (bridge to `Dour-studio`) | Switched on, but it has never succeeded: GitHub refuses the login at checkout, which points to a missing or expired `AISTUDIO_SYNC_TOKEN` |
| `android-build.yml` | Builds, unsigned, see above |

## Known Bugs

The seven bugs listed here on 2026-12-24 were fixed the same day. Tests for the fixes are in `tests/bugFixes.test.tsx`.

## Security and Privacy Notes

- No private keys, keystores or `.env` files are committed (`.gitignore`, [SECURITY.md](SECURITY.md)).
- `firebase-applet-config.json` holds the Firebase **web** config, which is public by design. Access is controlled by `firestore.rules`. Two things can only be checked in the consoles: that these rules are the ones deployed, and that the key is restricted to the site's domains.
- Word packs are stored only under the player's own account and shared as text codes. `firestore.rules` has to be published by hand in the Firebase console; a merge does not do it.
- Players can delete everything this game stores about them from History → Cloud. The Google sign-in record is kept, because the Firebase project's sign-in is shared with Dour: Language and Miz Khoda (Mafia).
- On a shared device, each account's local data is kept apart (`claimLocalData` in `database.ts`).
- [The privacy policy](public/privacy-policy.html) describes what is stored and is linked from the home screen.
- No API key is built into the app. The Gemini capability in `metadata.json` is a leftover that nothing uses.

## Tech Stack

- React 19, TypeScript 5.8, Vite 6 (`base: './'`)
- Tailwind CSS 3, compiled at build time, plus `index.css`; icons from `lucide-react`
- Firebase 12 (Google sign-in, Firestore) for optional sync
- Capacitor 8 for Android (`capacitor.config.ts`, `android/`)
- Vitest 4, jsdom and Testing Library
- Both `package-lock.json` and `bun.lock` are present; the workflows use npm

## Where Things Live

- **Words**: `words.ts`, `extraWords.ts`; categories in `constants.tsx`
- **Interface text**: `translations.ts`, `i18n.ts`
- **Player data**: `localStorage` keys starting with `dor_` and `dour_db_`; after sign-in also Firestore (`firebase-blueprint.json`)
- **Images**: `public/icon-192.png`, `public/icon-512.png`; mascots and icons are drawn in code
- **Privacy policy**: `public/privacy-policy.html`, served at `/Dour/privacy-policy.html`

## Live Link

https://maryamjaberi.github.io/Dour/

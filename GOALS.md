# Goals — Dour / Turn

> **APPROVED by Maryam on 2026-12-04.** Roadmap: [ROADMAP.md](ROADMAP.md). The goals and decisions are unchanged since then; only the "Baseline" column was re-checked on 2026-12-24.

## Goal

Keep Dour a reliable web/PWA party game that a group of Persian or English speakers can start and finish without hitting a bug, **including with no network**. The project stays in maintenance mode: fix reported bugs, close the open QA gaps, make offline play real with a service worker, and narrow the UI to Persian and English. No other new features. The Google Play release is parked.

## Target user

A group of 4, 6 or 8 friends or family members, mostly Persian speakers (English as the second language), sitting together with one phone. They open the live link or the installed PWA and want a round to start in under a minute, without signing in and without needing a network connection.

## What "done" means

- All 10 scenarios in Maryam's QA checklist ([docs/project-brief.fa.md](docs/project-brief.fa.md)), including "PWA install" and "works offline", have a recorded pass.
- The installed PWA starts cold in airplane mode and plays a full round: a service worker caches the app shell, and the page no longer depends on CDNs (Tailwind, Google Fonts, `esm.sh`) to render.
- The language picker offers only Persian and English. The word and UI data for the other 7 languages stays in the code but is not shown.
- Lint, tests and build run automatically on every pull request, and every bug found is fixed or written down as an issue.
- The docs make no claim that the code does not support (offline, language count, Google Play).

## Success criteria

| # | Metric | Target | How to measure | Baseline (2026-12-24) |
|---|---|---|---|---|
| 1 | QA checklist scenarios with a recorded pass | 10 / 10 | Pass/fail table per scenario, with device, kept in the repo | 0 / 10 recorded |
| 2 | Automated checks on pull requests | Lint + test + build run on 100 % of PRs to `main`; 0 failing tests on `main` | GitHub Actions check on each PR | No PR workflow (`deploy.yml` runs on push to `main`, `android-build.yml` on demand). Locally: `npm test` 196 / 196 passing in 9 files, `npm run lint` clean, `npm run build` OK |
| 3 | Open `bug` issues with no fix and no written decision | 0 at each maintenance check | GitHub issues filter | 0 issues labelled `bug`; 10 open roadmap issues. The bugs found in the 2026-12-24 review are fixed |
| 4 | Word list reviewed (fa and en only) | 100 % of 356 entries reviewed in fa and en, 0 exact duplicates per language | Duplicate-check script + one manual pass | 0 exact duplicates in fa and en (checked by script); manual review not done |
| 5 | Cold start with no network (installed PWA) | Reaches the setup screen and plays one round | Manual test in airplane mode on one Android and one iPhone, plus an automated check that the built `dist/` has a service worker and no external `<script>`/`<link>` | Works in a phone-sized desktop browser with the server off (setup, play, refresh). The build itself writes the service worker and stops on any external `<script>`/`<link>`. Real phones not tested yet |
| 6 | UI languages offered in the picker | 2 (fa, en) | Count of buttons in the language picker (`screens/IntroScreen.tsx`) | 9 (fa, en, nl, de, fr, ar, tr, pl, uk) |

## Decisions (2026-12-04)

1. **Maintenance mode stays.** Fix reported bugs and close QA gaps only; no new features beyond the decisions below.
2. **Offline is a promise to keep.** Add a service worker so offline really works (and remove the CDN dependencies that would break it). The "works offline" claim in the QA checklist stays.
3. **Web/PWA is enough for now.** The Google Play release is parked: not part of this goal, revisit later. The Android wrapper and `docs/play-store-guide.fa.md` stay in the repo but are not maintained in this phase.
4. **Languages: Persian and English only.** The other 7 languages in the code (nl, de, fr, ar, tr, pl, uk) are hidden or removed from the UI. Their data in `words.ts`, `extraWords.ts` and `translations.ts` is kept. QA and the word-list review cover fa and en only.

## Out of scope

- Google Play submission and closed testing (parked).
- New game modes, categories or languages.
- Translating or reviewing words in the 7 hidden languages.

## Based on

- [STATUS.md](STATUS.md) — current state, checked against the code
- [docs/project-brief.fa.md](docs/project-brief.fa.md) — Maryam's brief: maintenance mode, 10-scenario QA checklist, decisions
- [README.md](README.md) — test results and open manual tests
- [docs/play-store-guide.fa.md](docs/play-store-guide.fa.md) — Play Store plan (parked)
- Code: `App.tsx`, `screens/`, `i18n.ts`, `translations.ts`, `database.ts`, `words.ts`, `extraWords.ts`, `index.html`, `public/manifest.json`, `tests/`, `.github/workflows/deploy.yml`

# Roadmap — Dour (Turn)

> Approved goals: [GOALS.md](GOALS.md). Generated from the command-room plan. Progress figures are a snapshot from when this file was generated; the linked issues and milestones are always the live state.

> Effort is estimated in **work hours** (S = 1–4 h, M = 5–12 h, L = 13–30 h). There are **no calendar dates or deadlines**. Gantt axes show cumulative effort hours, i.e. sequence and relative size. % = closed issues ÷ all issues in the milestone. Red bars = tasks owned by Maryam (decisions, reviews, accounts).

## Dour (Turn)

**Priority:** 4 · **Mode:** maintenance · **Progress:** ███░░░░░░░ 27% (3/11 issues closed) · **Total effort:** 55 h

**Direction.** Maintenance mode: keep the web/PWA party game bug-free for Persian and English players, make offline play real with a service worker, and narrow the UI to fa + en. Google Play is parked.

### Milestones

| Milestone | Effort | Done | Progress |
|---|---:|---:|---|
| M1 — Safety net: CI on every PR | 11 h | 8 h | █████░░░░░ 50% (1/2) |
| M2 — Offline for real | 20 h | 16 h | ███████░░░ 67% (2/3) |
| M3 — Persian and English only | 13 h | 0 h | ░░░░░░░░░░ 0% (0/2) |
| M4 — QA pass and honest docs | 11 h | 0 h | ░░░░░░░░░░ 0% (0/4) |

```mermaid
gantt
    title Dour (Turn) (axis = effort hours, not dates)
    dateFormat X
    axisFormat %s h
    todayMarker off
    section M1 Safety net  CI on every PR
    Keep the automated test suite green (game logic… (8h) :done, dourM11, 0, 8
    Add a CI workflow that runs lint  test and buil… (3h) :dourM12, 8, 11
    section M2 Offline for real
    Remove runtime CDN dependencies from index.html (8h) :done, dourM21, 11, 19
    Add a service worker that caches the app shell … (8h) :done, dourM22, 19, 27
    Add an automated offline check for the built si… (4h) :dourM23, 27, 31
    section M3 Persian and English only
    Hide the 7 extra languages from the UI and keep… (5h) :dourM31, 31, 36
    Review the fa and en word lists for duplicates … (8h) :dourM32, 36, 44
    section M4 QA pass and honest docs
    Add a QA results table for the 10 checklist sce… (2h) :dourM41, 44, 46
    Run the manual QA pass on a real Android phone … (4h) :crit, dourM42, 46, 50
    Fix stale claims and leftovers in docs and conf… (4h) :dourM43, 50, 54
    Confirm the Firebase web API key is restricted … (1h) :crit, dourM44, 54, 55
```

### Done so far

- Game shipped as a PWA on GitHub Pages; deploy.yml builds and deploys on every push to main
- Automated suite: 196 tests in 9 files pass locally (npm test), npm run lint clean, npm run build OK
- Android wrapper exists; the build workflow (android-build.yml) built it for the first time on 2026-12-24, unsigned and not yet tried on a phone; Play release parked. The Play Console app is io.github.maryamjaberi.dour (com.solonovate.dour is Dour: Language)
- The bugs from the 2026-12-24 review are fixed (a refresh keeps the game, no words from unselected categories, daily challenge, help, undo, pack sharing)
- The game opens and plays offline after one online visit; checked in a desktop browser, not yet on a real phone

### Next (unblocked)

- `M1.2` [Add a CI workflow that runs lint, test and build on every pull request](https://github.com/MaryamJaberi/Dour-new/issues/10) — 3 h, claude
- `M2.3` [Add an automated offline check for the built site](https://github.com/MaryamJaberi/Dour-new/issues/13) — 4 h, claude
- `M4.1` [Add a QA results table for the 10 checklist scenarios](https://github.com/MaryamJaberi/Dour-new/issues/16) — 2 h, claude

### Blockers / waiting on Maryam

- AI Studio bridge has never completed a run: AISTUDIO_SYNC_TOKEN must be checked or renewed by the owner
- Manual QA on a real Android phone and iPhone (airplane mode, PWA install, one full round with 4 people) needs the owner
- Firebase web key referrer restriction must be checked in the Google Cloud console by the owner
- `M4.2` [Run the manual QA pass on a real Android phone and iPhone](https://github.com/MaryamJaberi/Dour-new/issues/17)
- `M4.4` [Confirm the Firebase web API key is restricted to the site's domains](https://github.com/MaryamJaberi/Dour-new/issues/19)

### M1 — Safety net: CI on every PR

_Lint, tests and build run automatically on every pull request to main, on top of the existing passing test suite (success criterion 2)._ · effort 11 h

| Task | Effort | Size | Owner | Depends on | State |
|---|---:|:-:|:-:|---|:-:|
| `M1.1` [Keep the automated test suite green (game logic, simulations, sound, database, i18n, user flows)](https://github.com/MaryamJaberi/Dour-new/issues/9) | 8 h | M | claude | — | ✅ |
| `M1.2` [Add a CI workflow that runs lint, test and build on every pull request](https://github.com/MaryamJaberi/Dour-new/issues/10) | 3 h | S | claude | [Dour-new#9](https://github.com/MaryamJaberi/Dour-new/issues/9) | ⬜ |

### M2 — Offline for real

_The installed PWA starts cold in airplane mode and plays a full round; the built site has a service worker and no runtime CDN dependency (success criterion 5)._ · effort 20 h

| Task | Effort | Size | Owner | Depends on | State |
|---|---:|:-:|:-:|---|:-:|
| `M2.1` [Remove runtime CDN dependencies from index.html](https://github.com/MaryamJaberi/Dour-new/issues/11) | 8 h | M | claude | [Dour-new#10](https://github.com/MaryamJaberi/Dour-new/issues/10) | ✅ |
| `M2.2` [Add a service worker that caches the app shell for offline play](https://github.com/MaryamJaberi/Dour-new/issues/12) | 8 h | M | claude | [Dour-new#11](https://github.com/MaryamJaberi/Dour-new/issues/11) | ✅ |
| `M2.3` [Add an automated offline check for the built site](https://github.com/MaryamJaberi/Dour-new/issues/13) | 4 h | S | claude | [Dour-new#12](https://github.com/MaryamJaberi/Dour-new/issues/12) | ⬜ |

### M3 — Persian and English only

_The language picker offers only fa and en, the data for the other 7 languages is kept, and the fa/en word list has been reviewed (success criteria 4 and 6)._ · effort 13 h

| Task | Effort | Size | Owner | Depends on | State |
|---|---:|:-:|:-:|---|:-:|
| `M3.1` [Hide the 7 extra languages from the UI and keep their data](https://github.com/MaryamJaberi/Dour-new/issues/14) | 5 h | M | claude | [Dour-new#10](https://github.com/MaryamJaberi/Dour-new/issues/10) | ⬜ |
| `M3.2` [Review the fa and en word lists for duplicates and unsuitable words](https://github.com/MaryamJaberi/Dour-new/issues/15) | 8 h | M | both | [Dour-new#14](https://github.com/MaryamJaberi/Dour-new/issues/14) | ⬜ |

### M4 — QA pass and honest docs

_All 10 QA checklist scenarios have a recorded pass and the docs make no claim the code does not support (success criteria 1 and 3)._ · effort 11 h

| Task | Effort | Size | Owner | Depends on | State |
|---|---:|:-:|:-:|---|:-:|
| `M4.1` [Add a QA results table for the 10 checklist scenarios](https://github.com/MaryamJaberi/Dour-new/issues/16) | 2 h | S | claude | — | ⬜ |
| `M4.2` [Run the manual QA pass on a real Android phone and iPhone](https://github.com/MaryamJaberi/Dour-new/issues/17) | 4 h | S | maryam | [Dour-new#12](https://github.com/MaryamJaberi/Dour-new/issues/12), [Dour-new#14](https://github.com/MaryamJaberi/Dour-new/issues/14), [Dour-new#16](https://github.com/MaryamJaberi/Dour-new/issues/16) | ⬜ |
| `M4.3` [Fix stale claims and leftovers in docs and config](https://github.com/MaryamJaberi/Dour-new/issues/18) | 4 h | S | claude | [Dour-new#12](https://github.com/MaryamJaberi/Dour-new/issues/12), [Dour-new#14](https://github.com/MaryamJaberi/Dour-new/issues/14) | ⬜ |
| `M4.4` [Confirm the Firebase web API key is restricted to the site's domains](https://github.com/MaryamJaberi/Dour-new/issues/19) | 1 h | S | maryam | — | ⬜ |


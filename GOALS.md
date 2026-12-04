# Goals — Dour / Turn

> **DRAFT — proposed by Claude on 2026-12-04. Not approved by Maryam. Nothing here is a commitment until she approves it.**

## Proposed goal

Keep Dour a reliable party game that a group can start and finish without hitting a bug, in maintenance mode: close the open QA gaps and fix reported bugs only, with no new features.

## Target user

A group of 4, 6 or 8 friends or family members, mostly Persian speakers, sitting together with one phone. They open the live link or the installed PWA and want a round to start in under a minute, without signing in.

## What "done" means

All 10 scenarios in Maryam's QA checklist ([docs/project-brief.fa.md](docs/project-brief.fa.md)) have a recorded pass, the two open manual tests in `README.md` are done, every bug found during that work is fixed or written down as an issue, and the docs make no claim that the code does not support (for example "offline" and the language count).

## Success criteria

| # | Metric | Target | How to measure | Baseline today |
|---|---|---|---|---|
| 1 | QA checklist scenarios with a recorded pass | 10 / 10 | Pass/fail table per scenario, with date and device, kept in the repo | 0 / 10 recorded |
| 2 | Automated test suite | 100 % passing on `main`, 0 new failing tests per PR | `npm test` in CI (`android-build.yml` already runs it; add it to every PR) | 159 / 159 passing on 18 Nov 2026 (`README.md`); not re-run since |
| 3 | Open bug issues labelled `bug` older than 30 days | 0 | GitHub issues filter | Unknown (no issue tracker use seen in the repo) |
| 4 | Word list reviewed for duplicates / unsuitable entries | 100 % of ~356 entries reviewed, 0 exact duplicates per language | Script that checks duplicates per language + one manual pass | Not done (`README.md`) |
| 5 | Cold start with no network (installed PWA) | Game reaches the setup screen and plays one round | Manual test in airplane mode on one Android and one iPhone | Probably fails: no service worker, CDN dependencies in `index.html` (see [STATUS.md](STATUS.md)) |

## Questions for Maryam

1. **Is "works offline" a promise you want to keep?** It is in your QA checklist and the Play Store text, but the app has no service worker. Making it true is a small but real code change; if offline is not important, the docs should drop the claim instead. Which one?
2. **Is the Google Play release still a goal, or is the web/PWA version enough?** The guide and Android build exist, but there is no record of a submission. If Play is still wanted, it is more than bug-fixing (a 14-day closed test with 12 testers) and would change the goal.
3. **Which languages do you actually support?** The code ships 9 languages, but the README and page description say Persian and English. Should QA and the word-list review cover all 9, or only fa and en?

## Based on

- [STATUS.md](STATUS.md) — current state, checked against the code
- [docs/project-brief.fa.md](docs/project-brief.fa.md) — Maryam's brief: maintenance mode, 10-scenario QA checklist
- [README.md](README.md) — test results and open manual tests
- [docs/play-store-guide.fa.md](docs/play-store-guide.fa.md) — Play Store plan
- Code: `App.tsx`, `screens/`, `database.ts`, `words.ts`, `extraWords.ts`, `index.html`, `tests/`, `.github/workflows/deploy.yml`

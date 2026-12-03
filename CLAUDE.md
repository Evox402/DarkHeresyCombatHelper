# DH Combat Helper

Offline phone PWA for Dark Heresy (1st ed.) players: tap situation tiles → total to-hit / defense
modifier + target number. Standalone PnP project (no runtime dependency on other projects).

## Stack
- Vite + React + TypeScript + Tailwind + shadcn/ui
- Dexie.js (IndexedDB) for characters, weapons, templates, settings. No backend
- vite-plugin-pwa (offline precache), HashRouter (GitHub Pages deep links)
- Vitest (rules engine), Playwright via `playwright-utility` skill (visual/smoke)
- Deploy: GitHub Actions → GitHub Pages, public repo

## Commands
- Dev: `npm run dev`
- Build: `npm run build` (then `npm run preview` to test the service worker)
- Test: `npm test` (Vitest, run once) · `npm run test:watch`
- Lint: `npm run lint && npx tsc --noEmit`

## Conventions
- **Rules numbers live in one place:** `src/rules/modifiers.ts`, transcribed from `meta/modifier-rules.md`
  with identical ids. No modifier values in components.
- `src/rules/compute.ts` is pure (no React, no Dexie) — `computeModifiers(screen, selection, weapon, profile)`.
- Rules change = edit `meta/modifier-rules.md` first (with core page ref), then code, then the §8 test.
- Named exports only (except `src/App.tsx`). Props interfaces at top of file.
- Styling: Tailwind + CSS custom properties in `src/styles/globals.css` only. No inline `style=`, no other CSS files.
- Art: original or CC-BY only, credited in `CREDITS.md`. **Never Games Workshop images/logos** (public repo).
- UI language English; rule terms exactly as printed in the core rulebook.

## Test Strategy
- Vitest: every row of `meta/modifier-rules.md` §8 is one test in `src/rules/compute.test.ts` — must
  all pass; plus unit tests for range-band math, cap at ±60, disable reasons, Next-attack clearing.
- Dexie: round-trip test for JSON export/import (fake-indexeddb).
- No component unit tests; UI verified with `playwright-utility` screenshots at 390×844 + a smoke flow
  (home → Ranged → select scenario 1 → total +20).
- Offline: `npm run build && npm run preview`, then Playwright with network offline.

## Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| UI source | Claude Design handoff in `design-handoff/` | Owner validates usability in Claude Design first |
| Rules source | `meta/modifier-rules.md` (page-cited) | Single source of truth; testable §8 table |
| Weapon data | `meta/data/weapons.json` copied to `src/data/` | Extracted once from RulesetAnalyzer; no runtime dependency |
| Storage | Dexie/IndexedDB + JSON export/import | Offline, no accounts, backup on phone change |
| Routing | HashRouter | GitHub Pages has no SPA fallback |
| Tile reset | smart keep-mode (action vs scene groups) + pin | Environment persists across turns, actions don't |
| Art | Original Mechanicus/CRT style, CC icons | DMCA risk on public repo |
| Language | English only | Matches rulebook terms |

## Communication
Brief and direct. No pleasantries. Fragments OK. Technical substance only.
Pattern: [thing] [action] [reason]. e.g. "Range tiles — compute bands from effective R. Extra Grip halves range."

## Working on this project
- Build the MVP: `/implement`
- Add a feature: `/feature "<description>"` → then `/implement changes/<file>`
- Fix a bug: `/fix "<description>"`
- Visual check: use the `playwright-utility` skill against the dev server
- Rules question: `/rules dark-heresy <question>` from `../RulesetAnalyzer` (read-only), or read
  `../RulesetAnalyzer/rulesets/dark-heresy/topics/attack-modifiers.md` etc.

## Project docs (read as needed)
- meta/BRIEF.md — owner's original brief (verbatim, don't edit)
- meta/PRD.md — product requirements (incl. Claude Design brief)
- meta/SPEC.md — technical blueprint (the living design doc)
- meta/modifier-rules.md — every modifier, group, disable rule, talent effect + §8 acceptance table
- meta/data/weapons.json — 62 core weapon profiles
- meta/implementation_plan.md — MVP build roadmap
- meta/changes/ — post-MVP feature & bug change files
- meta/design_guideline.md — visual design (points to the handoff)
- design-handoff/ — Claude Design export, frontend source of truth (once present)
- claude-design-input/ — the files uploaded to Claude Design (copies; meta/ is authoritative)

## Worklog
@meta/worklog.md

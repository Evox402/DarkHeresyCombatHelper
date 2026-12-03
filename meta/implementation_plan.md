# Implementation Plan: DH Combat Helper

**Precondition:** the Claude Design export is in `design-handoff/` (with `HANDOVER.md`). If it is
missing, stop and tell the owner — do not hand-build the UI. The design brief is
`claude-design-input/00-PASTE-THIS-PROMPT.md`.

Phases are vertical slices. The handoff is the UI source of truth; later phases harden logic,
persistence, offline and deployment — they never re-spec the UI.

## Phase 1: Handoff runs in the repo
**Goal:** The exported Claude Design project builds and runs from the repo root; the rules engine is
covered by the §8 acceptance tests.
**Verify:** `npm install && npm test && npm run build` green; `npm run dev` + `playwright-utility`
screenshot of Home and Ranged at 390×844.

### Tasks
- [x] **T1.1** Import handoff
  - Read `design-handoff/HANDOVER.md`. Move the exported project into the repo root (keep
    `design-handoff/` as the untouched original). Add `.gitignore` (node_modules, dist, book/, *.pdf).
  - Acceptance: WHEN `npm install && npm run dev` runs THEN Home renders with four tiles.
  - Dependencies: none
- [x] **T1.2** Gap report vs PRD
  - Compare HANDOVER.md + code to PRD MVP list and `modifier-rules.md`; write findings into
    `meta/worklog.md` (screens missing, logic mocked, deviations from SPEC data models).
  - Acceptance: WHEN reading the worklog entry THEN every PRD MVP bullet is marked done / partial / missing.
  - Dependencies: T1.1
- [x] **T1.3** Rules definitions match spec
  - Align `src/rules/modifiers.ts` ids/values/groups/lifetimes with `modifier-rules.md` §3–6 (+ weapon
    auto-mods). Copy `meta/data/weapons.json` to `src/data/` if the handoff diverged.
  - Acceptance: WHEN grepping each id from modifier-rules.md THEN it exists in modifiers.ts with the same value.
  - Dependencies: T1.1
- [x] **T1.4** Acceptance tests
  - `src/rules/compute.test.ts`: one test per §8 row; plus cap ±60, range bands (Long Las 75/300/450),
    Extra Grip/Compact halving, disable reasons (Called Shot + Semi, Inaccurate aim, Parry vs ranged).
    Fix `compute.ts` until green (rules doc wins).
  - Acceptance: WHEN `npm test` runs THEN all 14 scenarios + unit tests pass.
  - Dependencies: T1.3

## Phase 2: Real persistence and backup
**Goal:** Characters, weapons, templates and the current selection survive reloads; export/import works.
**Verify:** `npm test` (db round-trip) + manual: create character + weapon, reload, export, clear, import.
**Depends on:** Phase 1

### Tasks
- [x] **T2.1** Dexie schema per SPEC Data Models
  - Align `src/lib/db.ts` to SPEC (characters, weapons, templates, settings). Migrate handoff mock
    data to seed-on-first-run only if empty.
  - Acceptance: WHEN the app reloads THEN the active character, weapons and selected tiles are unchanged.
  - Dependencies: T1.2
- [x] **T2.2** Export / import
  - `exportAll()` / `importAll()` with version check, single transaction, confirm dialog; Settings screen buttons.
  - Acceptance: WHEN an exported file is imported into a cleared app THEN data matches (Vitest with fake-indexeddb).
  - Dependencies: T2.1
- [x] **T2.3** Templates + keep-mode + pins
  - Preset templates per screen in code; save/rename/delete user templates; `nextSelection()` per
    keep-mode with pins; unit tests for nextSelection.
  - Acceptance: WHEN Next attack is pressed in smart mode THEN action groups clear, scene groups and pinned tiles stay.
  - Dependencies: T2.1, T1.4

## Phase 3: Installable offline PWA
**Goal:** App installs on Android/iOS and works fully in airplane mode.
**Verify:** `npm run build && npm run preview`; Playwright with `context.setOffline(true)` reloads and
completes the smoke flow; Lighthouse PWA "installable".
**Depends on:** Phase 2

### Tasks
- [x] **T3.1** PWA config
  - `vite-plugin-pwa` generateSW, precache all assets incl. JSON, fonts, icons; manifest (name, short_name,
    theme/background colors, 192/512/maskable icons, `display: standalone`, portrait); configurable `base`.
  - Acceptance: WHEN offline after first load THEN reload shows Home and Ranged computes scenario 1 = +20.
  - Dependencies: T2.1
- [x] **T3.2** Asset compliance
  - Fonts self-hosted; audit icons/images: original or CC-BY, listed in `CREDITS.md` and the About screen; no GW assets.
  - Acceptance: WHEN the built `dist/` is grepped for external URLs THEN none are fetched at runtime.
  - Dependencies: T3.1
- [x] **T3.3** Usability pass
  - `playwright-utility` screenshots of all screens at 390×844 and 820×1180; check tile ≥ 72 px, total
    readable, ≤ 5 taps for scenario 1 from Home; fix deviations (keep the handoff look).
  - Acceptance: WHEN scenario 1 is performed from Home THEN it takes ≤ 5 taps.
  - Dependencies: T3.1

## Phase 4: Deploy to GitHub Pages
**Goal:** Public URL serves the installable app; pushes to `main` redeploy automatically.
**Verify:** Actions run green; the Pages URL loads, installs, and works offline on the owner's phone.
**Depends on:** Phase 3

### Tasks
- [x] **T4.1** CI workflow
  - `.github/workflows/deploy.yml`: Node LTS, `npm ci`, `npm test`, `npm run build` with
    `base=/<repo-name>/`, upload + deploy Pages artifact.
  - Acceptance: WHEN a commit lands on main THEN tests run and the site redeploys.
  - Dependencies: T3.1
- [ ] **T4.2** Repo + README
  - Owner creates the public GitHub repo (ask before pushing); README: what it is, install-on-phone
    steps, credits, "unofficial fan tool, not affiliated with Games Workshop / Fantasy Flight".
  - Acceptance: WHEN the Pages URL is opened on a phone THEN "Add to Home screen" installs the app.
  - Dependencies: T4.1

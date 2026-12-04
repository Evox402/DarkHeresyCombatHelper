# Worklog: DH Combat Helper

Running handoff log. Every session appends before ending. New sessions read the last entry first.
Tag entries for post-MVP work with the change slug, e.g. `## [2026-09-10] [2026-09-10-export-csv] — ...`.

## [2026-12-04] — MVP released (v0.1.0)
**Done:** Actions bumped (checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5; run green), design_guideline.md stale reference fixed, tag v0.1.0 + GitHub release. Live: https://evox402.github.io/DarkHeresyCombatHelper/. Owner uses it and files bugs/improvements as GitHub issues.
**Next:** triage GitHub issues → `/fix` or `/feature`. Known leftovers: CLAUDE.md still mentions claude-design-input/ (owner to edit), real-phone install check.
**Blockers:** None.

## [2026-12-03] — Completion: review + SPEC
**Done:** Full build/test/lint green (35 tests). /code-review (medium, whole diff): fixed duplicate weapon ids on import (regenerated), orphan weapons / bad keepMode rejected, null-tile guards in toggleTile/pinTile, `migrate` drops non-object entries, 4 s load timeout → in-memory fallback + banner, DB reload when a tab regains visibility (stale second tab no longer overwrites). Playwright offline smoke (preview) still +20/≤62/4 taps. SPEC.md updated to shipped shapes (Weapon/Character/Session/ComputeResult, tables, backup format, routes).
**Left as is (known):** `saveAll` rewrites all tables on every mutation (tiny data; fine); backup excludes sessions/collapsed by design; legacy localStorage key removed only after first successful save — failed save + reload could resurrect it; `.woff` not precached (woff2 only; all target browsers); CLAUDE.md/design_guideline.md still mention deleted claude-design-input/ (CLAUDE.md not editable by agent); Actions node20 deprecation notice; real-phone install check.
**Next:** owner phone install check; post-MVP via /feature.
**Blockers:** None.

## [2026-12-03] — Phase 4: published
**Done:** Public repo github.com/Evox402/DarkHeresyCombatHelper created; removed claude-design-input/ + initialInstructions.md (duplicates); pushed main; Pages enabled (build_type=workflow); Actions run green (tests, lint, build, deploy). Live: https://evox402.github.io/DarkHeresyCombatHelper/ — Playwright against the live URL: SW installs, offline reload works, scenario 1 = +20 / ≤62, 4 taps, no errors. T4.2 checked except the real-phone "Add to Home screen" check (owner).
**Remaining:** Completion beat (/code-review, SPEC.md update: catalog field names, sessions in settings, backup format), Actions Node 20 deprecation notice (bump action versions later). CLAUDE.md / design_guideline.md still mention claude-design-input/ (CLAUDE.md not editable by me).
**Blockers:** None.

## [2026-12-03] — Phase 4: deploy workflow + README (partial)
**Done:** T4.1 `.github/workflows/deploy.yml` (push to main / manual: npm ci, test, lint, build with `BASE_PATH=/<repo-name>/`, upload + deploy Pages). Verified locally that a `BASE_PATH=/DarkHeresyCombatHelper/` build yields base-aware manifest start_url and icon links. T4.2 README + CREDITS written.
**Not done (owner):** T4.2 stays unchecked — no git remote exists; owner creates the public GitHub repo, enables Pages (Source: GitHub Actions), and I push only after confirmation. The workflow has never run, so T4.1's "site redeploys" is unverified. Phone install/offline check pending the URL.
**Next:** owner creates repo → push → confirm Actions green → install on phone → check T4.2 → Completion beat (/code-review, SPEC.md update for catalog shape/db/session storage, final worklog).
**Blockers:** Public repo + push approval.

## [2026-12-03] — Phase 3: installable offline PWA
**Done:** T3.1–T3.3. vite-plugin-pwa generateSW (autoUpdate, precache 31 entries / 718 KiB incl. fonts woff2, icons, manifest; navigateFallback), manifest (standalone, portrait, 192/512/maskable PNG, `base`-aware start_url/scope), original cog+plus icon (public/icons, SVG source + PNGs rendered via Playwright), `%BASE_URL%` favicon/apple-touch links. CREDITS.md written; About lists it; dist grep: no external URLs fetched (only namespace/doc strings), 0 external requests at runtime. Verified with `vite preview` + Playwright offline (meta/screens/offline-smoke.mjs): legacy localStorage→Dexie migration works, offline reload shows Home, scenario 1 = +20, target ≤62, **4 taps from Home** (Ranged, Aim Full, Short, In melee; Single is default). Usability (meta/screens/usability.mjs → u-*.png, 9 screens × 390×844 & 820×1180): all tiles ≥78 px tall, ≥117 px wide, no horizontal overflow; 820 px renders the centered phone column per handoff.
**Not done:** Lighthouse "installable" audit not run (manifest + SW + icons present); real-phone install check belongs to Phase 4.
**Next:** Phase 4 T4.1 CI workflow.
**Blockers:** None.

## [2026-12-03] — Phase 2: Dexie persistence + backup
**Done:** T2.1–T2.3. `src/lib/db.ts`: Dexie flat tables (characters, weapons[characterId,pos], templates, settings{activeCharacterId,keepMode,collapsed,sessions}); `saveAll` (one transaction), `loadAll`; store loads async, writes queued after every mutate; one-time move of Phase 1 localStorage blob; banner if IndexedDB unavailable. Backup `{app,version:1,exportedAt,characters,weapons,templates,activeCharacterId,keepMode}` via `backupText/parseBackup/exportAll/importAll` (app marker + version check, validation, single transaction); import now shows a confirm card before replacing. Keep-mode/pins/templates CRUD already existed from Phase 1; added `state.test.ts` (nextAttack smart/keep/clear, pins, exclusive groups). 34 tests green (db round-trip via fake-indexeddb), tsc/eslint clean. Playwright: create acolyte + weapon → reload → export shows same data; import confirm dialog visible (meta/screens/settings-import.png).
**Deviations:** no mock-data seed on first run (empty-state UI kept; demoData() stays for tests). Weapon catalog shape still the prototype's (`classes`/`group`/`craft`) vs SPEC (`trainingGroup`/`craftsmanship`) — SPEC to be updated at completion rather than renaming. Selections persist inside `settings.sessions` (per acolyte) instead of SPEC's `selections`.
**Next:** Phase 3 T3.1 PWA config.
**Blockers:** None.

## [2026-12-03] — Phase 1: handoff runs in the repo
**Done:** T1.1–T1.4. Vite/React/TS/Tailwind v4 project at repo root; prototype (Main.dc.html, custom `<x-dc>` runtime) ported to React: `src/rules/{modifiers,compute,types}.ts` (pure engine), `src/lib/{state,store,format,ui}`, screens Home/Attack/Armory/Catalog/Editor/About + Templates/Chars sheets, HashRouter routes per SPEC. Fonts bundled via @fontsource. 23 Vitest tests (all 14 §8 rows + cap, range bands, halving, disables, flame, helpless, untrained) green; lint, tsc, build green. Playwright 390×844: meta/screens/home.png, ranged.png, ranged-s1.png; scenario 1 = +20, target ≤62, selection survives reload, no console errors.
**Gap report vs PRD MVP:**
- Home grid + switcher: done. Armory profile/weapons/catalog/editor: done. Ranged/Melee/Defense screens, rule-aware tiles, result bar, chips→tile, keep-mode, pin, presets/saved templates, group collapse+subtotal, purge/flicker, haptics: done.
- Export/import JSON: done but in-memory text/paste/file (no confirm dialog yet; Phase 2 T2.2 adds version check + confirm).
- Persistence: PARTIAL — localStorage (key dh-combat-helper.v1), not Dexie; model is nested (character.weapons, sessions) vs SPEC flat tables. Phase 2 T2.1 migrates.
- PWA/offline, manifest, icons: MISSING (Phase 3). About screen: done (credits text only; CREDITS.md missing).
- Deviations: weapon catalog shape from prototype (`classes`, `group`, upgrades id `reddot`) differs from meta/data/weapons.json (`class`, `trainingGroup`) — src/data/catalog.json is derived from prototype; reconcile in T2.1. shadcn/ui not used (custom CSS per handoff). Templates use `sel` not `selection`.
- T1.3: all tile ids in modifier-rules.md exist in modifiers.ts; rof.* / me.allOut are conditions, handled in compute.ts via ctx.
**Next:** Phase 2 T2.1 Dexie schema. design-handoff/ left untouched.
**Blockers:** None. Not committed.

## [2026-12-03] — Design handoff received
**Done:** Claude Design export (zip, no direct handoff feature) committed as design-handoff/. Main.dc.html = full tap-through app; other .dc.html = state artboards (§8 cases, empty/loading/error, armory, templates); canvas.json = layout.
**Next:** `/implement` Phase 1, reading design-handoff/. Bundle fonts (Pirata One, Share Tech Mono, Barlow Condensed, VT323) locally for offline; design loads them from Google Fonts.
**Blockers:** none.

## [2026-12-02] — Project scaffolded
**Done:** Brainstorm → meta/PRD.md (incl. Claude Design brief), meta/modifier-rules.md (all modifiers,
page-cited, §8 acceptance table), meta/data/weapons.json (62 core weapons). Scaffolded CLAUDE.md, SPEC.md,
implementation_plan.md, design_guideline.md (pointer, handoff pending). Upload set in claude-design-input/.
**Next:** Owner builds the prototype in claude.ai/design and exports to design-handoff/; then `/implement` Phase 1.
**Blockers:** design-handoff/ not present yet — Phase 1 must not start without it.

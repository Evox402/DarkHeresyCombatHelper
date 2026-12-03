# Worklog: DH Combat Helper

Running handoff log. Every session appends before ending. New sessions read the last entry first.
Tag entries for post-MVP work with the change slug, e.g. `## [2026-09-10] [2026-09-10-export-csv] — ...`.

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

# PRD: DH Combat Helper

## Overview
An offline-first phone PWA for Dark Heresy (1st ed.) players. During a combat turn the player taps
big grouped tiles for the current situation (fire mode, aim, range, target state, environment) and
sees one large total modifier, plus the final target number if their stats are entered. It removes the
"did we forget the red-dot / the darkness penalty?" problem without slowing the table down.

## Problem & Users
Dark Heresy attacks stack many small modifiers. They come from the action (Aim, Semi-Auto, Called
Shot), the weapon (Accurate, red-dot, craftsmanship), talents (Marksman, Deadeye Shot), the target
(stunned, size, in melee) and the environment (darkness, fog, weather). They are capped at ±60.
Players forget bonuses and penalties, or look them up mid-turn and stall the game.

Users are players in the owner's running Dark Heresy campaign: one player per phone, moderately
technical, using the app in parallel with live play at the table. Each player's phone holds their own
characters. Speed matters most: no deep menus, nothing hidden, every option visible as a tile.

## MVP Feature Set
- **Home grid**: four large tiles: Ranged, Melee, Defense, Armory. A character switcher is in the header.
  WHEN the app opens THEN the home grid shows within 1 s, offline, with the active character's name.
- **Armory: character profile**: name, optional WS/BS/Ag/S, Dodge training level, weapon-training
  groups, curated talents (see `modifier-rules.md` §6). Several characters per device.
  WHEN Marksman is ticked THEN the Ranged screen's Long/Extreme tiles show ±0 (Marksman).
- **Armory: weapons**: pick from the bundled catalog of 62 core weapons (`data/weapons.json`) or
  create a custom one. Edit the name, craftsmanship, upgrades (Red-Dot, Telescopic, Mono, Extra Grip,
  Compact, Melee Attachment…) and qualities. Mark one weapon as default.
  WHEN a Lasgun is added from the catalog THEN Range 100, RoF S/3/–, Reliable are pre-filled and editable.
- **Ranged / Melee / Defense screens**: a weapon selector (default preselected) and the tile groups from
  `modifier-rules.md` §3–5. Exclusive groups behave like radio buttons. Tiles show their value. Range
  tiles show the metre band computed from the weapon.
  WHEN Long Las is selected THEN the range tiles read "≤3 m · <75 m · 75–300 m · >300 m · ≥450 m".
- **Rule-aware tiles**: weapon qualities, upgrades and talents change values automatically. Illegal
  tiles are greyed out, and tapping one shows a one-line reason.
  WHEN fire mode = Semi-Auto THEN Called Shot is disabled ("Not with bursts") and the red-dot chip disappears.
- **Result bar** (bottom, always visible): a huge total modifier (capped ±60, with a "capped" note), the
  target number if stats exist, and a row of breakdown chips (icon + value) for every contributing source.
  WHEN scenario 1 of `modifier-rules.md` §8 is selected THEN the bar shows +20 and four chips.
- **Header controls**: template dropdown (shipped presets plus "save current as template", per
  screen), Reset button, keep-mode toggle (smart / keep all / clear all), and a **Next attack** button.
  WHEN Next attack is pressed in smart mode THEN action groups (fire mode, aim, options) clear and
  scene groups (range, target, environment, me) stay. Long-press pinned tiles always stay.
- **Persistence & backup**: everything is stored locally (IndexedDB). Export/import all characters as JSON.
  WHEN the app is reinstalled and the JSON imported THEN characters, weapons and templates return unchanged.
- **PWA**: installable, works fully offline, portrait-phone first, usable on a tablet.
  WHEN the phone is in airplane mode THEN all features work.

## Non-goals
(a) Valuable, not MVP:
- Psychic powers screen (Focus Power, Psy Rating, Perils)
- Ammo/clip tracking, reload counting, jam/overheat reminders, hit-count/DoS helpers
- Ad-hoc GM ± modifier stepper; user-defined custom tiles
- German UI; a shared GM device mode tracking several PCs at once
- Damage calculation, hit location, critical tables, Righteous Fury helper
- Dice roller
- Data sync between devices

(b) Excluded:
- Accounts, backend, cloud storage
- Full character sheet / advancement (that is the separate `pnp-dark-heresy-character-sheet` idea)
- Supplements beyond the core rulebook
- Games Workshop–owned artwork, logos or scans (public repo → DMCA risk)
- Monetisation of any kind

## Tech Stack
- Language/Runtime: TypeScript, browser only (hard)
- Framework: Vite + React + Tailwind + shadcn/ui; `vite-plugin-pwa` (preference: workspace default)
- Database/Storage: IndexedDB via Dexie.js. Static JSON for the weapon catalog and modifier definitions (hard: no backend)
- Deployment: GitHub Pages via a GitHub Actions workflow, public repo (hard)
- Integrations: none
- Rules logic: a pure, unit-tested function `computeModifiers(screen, selection, weapon, profile)`
  that returns `{ total, raw, capped, chips[], disabled{id: reason} }`. The table in `modifier-rules.md` §8
  is the Vitest acceptance suite.

## Constraints
- Offline-only operation. No network calls after install.
- One-handed portrait use: tiles ≥ 72 px tall, total readable at arm's length, no hover-dependent UI.
- Accessibility: icons always paired with a short label, WCAG AA contrast on the green-on-black theme, and colour is never the only signal (penalty vs bonus also signed with −/+).
- Art: original or CC-licensed only (e.g. game-icons.net, CC BY 3.0, credited on an About screen).
- Rules fidelity: every number traces to `modifier-rules.md`, which cites core rulebook pages.
- Solo developer, hobby budget (free hosting only).

## Success Criteria
- A typical attack (e.g. aimed single shot into melee at short range) needs **≤ 5 taps** from the home
  grid, and **Next attack** + one change covers a follow-up shot.
- All 14 acceptance scenarios in `modifier-rules.md` §8 pass as automated tests.
- Players at the table use it for a full session without asking "where is X?" (owner's observation).
- Lighthouse PWA installable; works in airplane mode on Android Chrome and iOS Safari.

---

## Claude Design Brief

**App context:** "DH Combat Helper" is a phone-first offline PWA for players of the Warhammer 40k
tabletop RPG *Dark Heresy*. During a combat turn the player taps large tiles describing the situation
(fire mode, aiming, range band, target state, environment). The app instantly sums the dice modifier,
following the rule logic in the attached `modifier-rules.md`. It is used *in parallel with live play*,
so speed, big touch targets and zero hidden menus matter more than anything else.

Attach these files when starting: `meta/PRD.md` (this file), `meta/modifier-rules.md` (all numbers,
groups, exclusivity, disable rules, talent effects, acceptance table) and `meta/data/weapons.json`
(62 weapon profiles). Implement the full logic. This is a working prototype for usability testing,
not just a mock-up.

**Screens to design:**
- **Home**: a 2×2 grid of huge tiles (Ranged · Melee · Defense · Armory) with icon + label. The header shows the active character and a switcher. A small About/credits link.
- **Ranged Attack**: sticky header (back, template dropdown, Reset, keep-mode toggle). A weapon selector strip (default weapon preselected; shows range, RoF, qualities and upgrades as compact glyphs). Then vertically stacked tile groups, each with a small header: Fire Mode · Aim · Range (tiles show metre bands) · Shot Options · Target (incl. a size row) · Vision & Environment · Me. Sticky **result bar** at the bottom: a giant signed total, the target number ("BS 42 → roll ≤ 62"), a scrollable row of breakdown chips, and the **Next attack** button.
- **Melee Attack**: same layout. Groups: Attack Action · Aim · Options · Position (ganging up, higher ground, terrain) · Target · Vision & Environment · Me. Special full-bar states: `AUTO HIT` (helpless target).
- **Defense**: a Dodge / Parry toggle as two huge tiles. Incoming-attack tiles (Ranged, Flexible, Feinted). Modifier tiles. The result bar shows the base (Ag or WS, or ½Ag untrained) + modifiers. Special states: `CAN'T DEFEND` (after All-Out Attack or Feinted) and Parry disabled with reason.
- **Armory: Character**: name, stats (optional number fields), Dodge level (untrained / trained / +10 / +20), weapon-training grid (class × group checkboxes), talent toggles with one-line effect text.
- **Armory: Weapons list**: cards per weapon with a star for the default, plus "Add from catalog" and "Custom weapon" buttons.
- **Weapon catalog picker**: searchable list grouped by class (Pistol, Basic, Heavy, Thrown, Melee) with a compact profile line.
- **Weapon editor**: name, class, range, RoF (single / semi n / full n), damage, pen, quality chips (toggle), upgrade chips (only those legal for this weapon), craftsmanship segmented control (Poor / Common / Good / Best).
- **Templates sheet**: a bottom sheet listing presets and saved templates for the current screen. Save the current selection, rename, delete.
- **Settings / Data**: export JSON, import JSON, reset all data, credits for CC icons.

**Key interactions:**
- Single tap toggles a tile. Exclusive groups swap instantly. Tapping the active tile clears it.
- Each tile shows: icon (large, recognisable), short label, signed value badge. Bonuses use one accent and penalties another, and the +/− sign is always printed.
- Talent/weapon-adjusted tiles show the adjusted value with a tiny source glyph, e.g. "Called Shot −10 ✦Deadeye".
- Disabled tiles are dimmed with a hatched overlay. Tap → a toast with the reason. No modal.
- Long-press a tile = pin (lock glyph). Pinned tiles survive Next attack.
- The result-bar number animates on change (quick count/flicker like an old terminal). Chips scroll horizontally. Tapping a chip scrolls to its tile.
- Group headers are tappable to collapse a group, and the state persists. Show a group's current subtotal in its header.
- Next attack clears per the keep-mode with a short "purge" scanline sweep animation.
- Haptic tick on tile toggle (where supported).

**States to cover for each screen:** loading (first launch / DB init), empty (no character → onboarding card "Create your acolyte"; no weapons → "Requisition a weapon" CTA, with the attack screens still usable with "Unarmed"), error (import failed / invalid JSON), and populated.

**Aesthetic:** Adeptus Mechanicus cogitator terminal in the grim-dark 41st millennium. Base: near-black
with a subtle CRT scanline and vignette. Phosphor-green monospace readouts for numbers and data, and an
amber/brass accent for headers and frames. Gothic ornament for structure: riveted brass frame corners,
skull-and-cog and two-headed-eagle motifs **drawn originally** (no Games Workshop artwork or logos),
faint parchment/purity-seal textures on group headers, and a candle-flicker glow on the result bar.
Display font: a blackletter or gothic serif for titles only. Monospace for all numbers. A clean
condensed sans for tile labels so they stay readable mid-game. References for mood: the main menus of
the *Rogue Trader* and *Mechanicus* PC games, green-screen terminals, cathedral gothic. Icons should be
simple bold silhouettes (game-icons.net style, CC BY) so players learn them by shape: crosshair = aim,
bullet stack = burst, eye-slash = darkness, skull = helpless, cloud = fog, etc. Bonus colour: phosphor
green. Penalty colour: blood red. Disabled: grey hatch. Theme tokens per the technical setup below
(`--gain` = green, `--loss` = red).

**Backend note:** No backend. All data is local (Dexie/IndexedDB). The weapon catalog is static JSON.
All rules logic runs client-side and must be real, not mocked.

---

## Technical setup for Claude Design

**Scope: no backend.** Claude Design delivers a complete runnable project: `npm install && npm run dev` works end to end.

**Project scaffold (always include):**
- `package.json` with all required dependencies
- `vite.config.ts` + `vite-plugin-pwa` config (offline precache of all assets incl. JSON and icons; `base` configurable for GitHub Pages sub-path)
- `tsconfig.json`
- `index.html`
- `src/main.tsx`: entry point
- `src/App.tsx`: routing (hash router, so GitHub Pages deep links work) and layout
- `src/styles/globals.css`: CSS custom property theme tokens
- `public/manifest.json`, with icons 192/512 + maskable

**Data layer:**
- `src/lib/db.ts`: Dexie.js with typed tables `characters`, `weapons`, `templates`, `settings`
- `src/data/weapons.json`: copied from `meta/data/weapons.json`
- `src/rules/modifiers.ts`: tile/group definitions transcribed from `modifier-rules.md` (ids exactly as written there)
- `src/rules/compute.ts`: pure `computeModifiers(screen, selection, weapon, profile)` → `{ total, raw, capped, chips, disabled, special }`
- `src/rules/compute.test.ts`: Vitest, one test per row of `modifier-rules.md` §8

**Components:**
- Each screen = `src/components/[feature]/[name].tsx`, named export
- No default exports except `src/App.tsx`
- Props typed with TypeScript interfaces at top of file
- shadcn/ui primitives where applicable (`Button`, `Dialog`, `Sheet`, `Badge`, etc.), imported from `@/components/ui/[component]`
- Shared: `Tile`, `TileGroup`, `ResultBar`, `WeaponSelector`, `HeaderBar`
- Icons: inline SVG components in `src/components/icons/` (original or CC BY with attribution in `CREDITS.md`)

**Styling:**
- Tailwind for all layout and spacing. No separate CSS files, no inline `style=` attributes
- Colors via CSS custom properties: `className="bg-[var(--bg)] text-[var(--text-primary)]"`
- Theme tokens in `globals.css`: `--bg`, `--surface`, `--surface-2`, `--border`, `--text-primary`, `--text-muted`, `--accent`, `--accent-subtle`, `--gain` (always green), `--loss` (always red)

**Never:**
- `window.*` globals or CDN-loaded React/Tailwind/fonts (self-host fonts: offline)
- Inline styles
- Untyped `any`
- CSS files other than `globals.css`
- Games Workshop–owned images or logos

**Before exporting**, create `HANDOVER.md` in the project root:
- All files created and their purpose
- Which screens are complete and interactive
- TypeScript interfaces for all data shapes (Character, Weapon, Template, Selection, ComputeResult)
- Which `modifier-rules.md` §8 scenarios pass
- What is not implemented (deployment workflow, anything deferred)

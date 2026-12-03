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

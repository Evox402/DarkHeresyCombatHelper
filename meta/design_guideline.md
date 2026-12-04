# Design Guidelines: DH Combat Helper

## Source of Truth
Frontend design is owned by the Claude Design handoff bundle at `design-handoff/` (exported from claude.ai/design;
the upload set `claude-design-input/` was removed from the repo — `meta/` is authoritative). Edit visuals in Claude Design and
re-export — do not hand-edit colors/typography/components here. The
"Aesthetic" and "Key interactions" parts of the Claude Design Brief in `meta/PRD.md` are the intent.

## Bundle Contents
To be filled after import (T1.2): design tokens in `src/styles/globals.css` (`--bg`, `--surface`,
`--surface-2`, `--border`, `--text-primary`, `--text-muted`, `--accent`, `--accent-subtle`, `--gain`,
`--loss`), shared components `Tile`, `TileGroup`, `ResultBar`, `WeaponSelector`, `HeaderBar`, icon set.

## Constraints Not in the Bundle
- Tiles ≥ 72 px tall; one-handed portrait use; no hover-dependent UI.
- WCAG AA contrast on the dark theme; values always signed (+/−), colour never the only signal.
- Every icon paired with a short label.
- Art original or CC-BY only, credited; no Games Workshop images, logos or fonts.
- Animations short (≤ 300 ms) and skipped under `prefers-reduced-motion`.
- English only; rule terms as printed in the core rulebook.
- Fonts self-hosted (offline).

## Pages / Views Covered
Expected from the brief: Home, Ranged Attack, Melee Attack, Defense, Character, Weapons list,
Weapon catalog picker, Weapon editor, Templates sheet, Settings/Data — each with loading, empty,
error and populated states. Confirm against `HANDOVER.md` at import.

## Backend Integration Notes
No backend. Data via Dexie (`src/lib/db.ts`); rules via pure `computeModifiers` (`src/rules/compute.ts`).
Interfaces in `meta/SPEC.md` § Data Models.

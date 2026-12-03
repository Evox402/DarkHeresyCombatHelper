# Spec: DH Combat Helper

> This is the **living** design document. Update it whenever a shipped change alters
> architecture, data models, or interfaces. Change files under `meta/changes/` are
> frozen history; this file is current truth.

## Overview
Offline-first phone PWA for Dark Heresy (1st ed.) players. Four screens (Ranged, Melee, Defense,
Armory): the player taps grouped situation tiles and a sticky result bar shows the total modifier
(capped ±60), the target number if stats are entered, and breakdown chips. All rules numbers come
from `meta/modifier-rules.md`.

## Architecture

```
React UI (screens, Tile, TileGroup, ResultBar, WeaponSelector, HeaderBar)
   │  selection state (per screen)            │ CRUD
   ▼                                          ▼
src/rules/compute.ts  ◄── src/rules/modifiers.ts   src/lib/db.ts (Dexie / IndexedDB)
   (pure)                (definitions, ids =        characters · weapons · templates · settings
                          modifier-rules.md)               ▲
                                                           │ seed / pick
                                              src/data/weapons.json (catalog, static)
Service worker (vite-plugin-pwa) precaches everything → fully offline.
```

### Components
- **`src/rules/modifiers.ts`** — `GroupDef[]` per screen: id, label, icon key, `kind: exclusive|multi`,
  `lifetime: action|scene`, tiles `{ id, label, value, appliesTo? }`. Also weapon auto-mod defs and
  talent adjustment table. Ids exactly as in `modifier-rules.md`.
- **`src/rules/compute.ts`** — `computeModifiers(screen, selection, weapon, profile): ComputeResult`.
  Order: (1) disabled map from weapon/profile/selection, drop illegal selections; (2) adjusted tile
  values (talents, scope, Blind Fighting); (3) weapon auto-mods; (4) sum → clamp ±60; (5) special
  states (`noRoll` Flame, `autoHit` helpless, `cantDefend`); (6) target = base + total.
- **`src/rules/range.ts`** — `effectiveRange(weapon, profile)`, `rangeBands(R)` → labels for tiles.
- **`src/rules/nextAttack.ts`** — `nextSelection(selection, keepMode, pins)`.
- **`src/lib/db.ts`** — Dexie schema v1, typed tables; `exportAll()`, `importAll(json)` (validated, versioned).
- **Screens** — `components/home/Home`, `components/attack/RangedScreen`, `MeleeScreen`,
  `components/defense/DefenseScreen`, `components/armory/{CharacterEditor,WeaponList,WeaponCatalog,WeaponEditor}`,
  `components/templates/TemplateSheet`, `components/settings/SettingsScreen`.
- **Selection state** — per-screen, held in a small store (React context or Zustand per handoff),
  persisted to `settings` so a reload mid-combat keeps the tiles.

## Data Models

```ts
type Screen = 'ranged' | 'melee' | 'defense';
type Craftsmanship = 'poor' | 'common' | 'good' | 'best';
type WeaponClass = 'pistol' | 'basic' | 'heavy' | 'thrown' | 'melee';
type Upgrade = 'compact'|'exterminator'|'extraGrip'|'fireSelector'|'meleeAttachment'|'mono'
             |'overchargePack'|'redDot'|'silencer'|'telescopic';

interface Weapon {
  id: string; characterId: string; catalogId?: string;   // catalogId from weapons.json
  name: string; classes: WeaponClass[]; trainingGroup: string;
  range: number | 'SBx3' | null;                          // metres; null = melee only
  rof: { single: boolean; semi: number | null; full: number | null } | null;
  damage: string; pen: number; qualities: string[];       // e.g. 'Accurate', 'Balanced'
  upgrades: Upgrade[]; craftsmanship: Craftsmanship; isDefault: boolean;
}

interface Character {
  id: string; name: string;
  ws?: number; bs?: number; ag?: number; s?: number;
  dodge: 'untrained' | 'trained' | 'plus10' | 'plus20';
  training: string[];       // e.g. 'basic:Las', 'melee:Chain', 'pistol:SP'
  talents: string[];        // ids from modifier-rules.md §6
}

interface Template { id: string; screen: Screen; name: string; preset: boolean; selection: string[] }
interface Selection { screen: Screen; active: string[]; pinned: string[]; weaponId?: string }
interface Settings { id: 'app'; activeCharacterId?: string; keepMode: 'smart'|'keepAll'|'clearAll';
                     selections: Record<Screen, Selection>; collapsedGroups: string[] }

interface Chip { sourceId: string; label: string; value: number; note?: string }  // note: 'Deadeye'
interface ComputeResult {
  raw: number; total: number; capped: boolean; chips: Chip[];
  disabled: Record<string, string>;            // tileId -> reason
  special?: 'noRoll' | 'autoHit' | 'cantDefend' | 'braceToFire';
  base?: number; target?: number;              // when stats exist
}
```

Export file: `{ app: 'dh-combat-helper', version: 1, exportedAt, characters, weapons, templates }`.
Preset templates ship in code (`preset: true`), never exported.

## API / Interface
No network API. Public internal interface: `computeModifiers` (above). Hash routes:
`#/`, `#/ranged`, `#/melee`, `#/defense`, `#/armory`, `#/armory/weapons`, `#/armory/weapons/:id`,
`#/armory/catalog`, `#/settings`.

## Error Handling
- Import: schema/version check; on failure a toast "Import failed: <reason>", existing data untouched
  (import runs in one Dexie transaction, replace-all after confirm dialog).
- Dexie open failure (private mode / quota): banner "Storage unavailable — data won't be saved", app
  still usable in memory.
- Disabled tile tap → toast with reason (no modal). Auto-deselected tile → toast.
- No error logging service.

## Performance Targets
- Home interactive < 1 s on a mid-range phone (cached SW).
- Tile tap → result bar update < 50 ms (compute is synchronous and pure).
- Precache bundle < 1.5 MB (self-hosted fonts subset, SVG icons).

## Out of Scope
Psychic powers, ammo/jam/overheat tracking, damage/hit-location/crits, dice roller, GM ± stepper,
custom tiles, German UI, multi-device sync, accounts/backend, supplements, GW artwork. See PRD Non-goals.

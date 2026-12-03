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
- **Range helpers** live in `src/rules/compute.ts` (`effectiveRange`, `rangeBands`, `asMelee`, `firstFireMode`); the compute signature is `computeModifiers(screen, selection, weapon, profile, ctx)` with `ctx = { melee }` (melee selection, for Defense).
- **`src/lib/state.ts`** — `AppData` and pure selection ops (`toggleTile`, `pinTile`, `setSel`, `nextAttack`, `applyTemplate`, `normalize`); `src/lib/store.tsx` — React context, async load from Dexie, queued `saveAll` after each mutation.
- **`src/lib/db.ts`** — Dexie schema v1 (flat tables), `loadAll/saveAll` (single transaction), `backupText/parseBackup/exportAll/importAll` (validated, versioned). The in-memory model is `AppData` (characters nest their weapons); `toRows/fromRows` convert.
- **Screens** — `components/home/Home`, `components/attack/RangedScreen`, `MeleeScreen`,
  `components/defense/DefenseScreen`, `components/armory/{CharacterEditor,WeaponList,WeaponCatalog,WeaponEditor}`,
  `components/templates/TemplateSheet`, `components/settings/SettingsScreen`.
- **Selection state** — per acolyte and per screen (`sel`, `pins`, chosen `weapon`), held in the context store and persisted in `settings.sessions` so a reload mid-combat keeps the tiles.

## Data Models

```ts
type Screen = 'ranged' | 'melee' | 'defense';
type Craftsmanship = 'poor' | 'common' | 'good' | 'best';
type WeaponClass = 'pistol' | 'basic' | 'heavy' | 'thrown' | 'melee';
type Upgrade = 'compact'|'exterminator'|'extraGrip'|'fireSelector'|'meleeAttachment'|'mono'
             |'overchargePack'|'reddot'|'silencer'|'telescopic';

interface Weapon {                                         // src/rules/types.ts (field names as shipped)
  id: string; catalogId?: string; name: string;
  classes: WeaponClass[]; group: string;                  // group = training group, e.g. 'Las', 'Chain'
  range: number | string | null;                          // metres; 'SBx3' thrown; null = melee only
  rof: { single: boolean; semi: number | null; full: number | null } | null;
  damage?: string; pen?: string; qualities: string[];
  upgrades: string[];                                     // ids in modifiers.ts UPGRADES (e.g. 'reddot')
  craft: Craftsmanship; twoHanded?: boolean; unarmed?: boolean; bayonet?: boolean;
}

interface Character {                                     // src/lib/state.ts
  id: string; name: string; ws/bs/ag/s: number | null;
  dodge: 'untrained' | 'trained' | '+10' | '+20';
  training: string[];                                     // 'basic|Las', 'melee|Chain'
  talents: Record<string, boolean>;                       // ids from modifier-rules.md §6
  weapons: Weapon[]; defaultWeaponId: string | null;
}

interface Template { id: string; screen: Screen; name: string; sel: string[] }   // presets ship in code (PRESETS)
type Selection = Record<string, true>;                    // tile id → on
interface Session { sel: Record<Screen, Selection>; pins: Record<Screen, Selection>;
                    weapon: Partial<Record<Screen, string>>; init: Partial<Record<Screen, boolean>> }

// IndexedDB tables (Dexie v1): characters (id) · weapons (id, characterId, pos) · templates (id, screen) ·
// settings ('app': { activeCharacterId, keepMode: 'smart'|'keep'|'clear', collapsed, sessions: Record<characterId, Session> })

interface Chip { sourceId: string; label: string; value: number; note?: string }  // note: 'Deadeye'
interface ComputeResult {                                  // src/rules/types.ts
  total: number; raw: number; capped: boolean; chips: Chip[];
  disabled: Record<string, { reason: string; soft: boolean }>;   // soft = warning, selection kept
  hidden: Record<string, boolean>;             // tiles not applicable to weapon/screen
  values: Record<string, { value: number | null; note: string | null }>;   // adjusted tile values
  special: 'noRoll' | 'autoHit' | 'cantDefend' | 'braceToFire' | null;
  base: { label: string; value: number } | null; target: number | null;    // when stats exist
  active: Record<string, boolean>;
}
```

Export file: `{ app: 'dh-combat-helper', version: 1, exportedAt, characters (without weapons), weapons (with characterId, pos), templates, activeCharacterId, keepMode }`. Selections/sessions are not exported.
Preset templates ship in code (`PRESETS` in `modifiers.ts`), never stored or exported.

## API / Interface
No network API. Public internal interface: `computeModifiers` (above). Hash routes:
`#/`, `#/ranged`, `#/melee`, `#/defense`, `#/armory`, `#/armory/weapons`, `#/armory/weapons/:id`,
`#/armory/catalog`, `#/settings` (Armory Data tab), `#/about`.

## Error Handling
- Import: app/version check + validation; on failure an inline "Import failed — data unchanged: <reason>" card, existing data untouched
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

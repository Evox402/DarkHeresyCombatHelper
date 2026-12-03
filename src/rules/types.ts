export type Screen = 'ranged' | 'melee' | 'defense';
export type Life = 'action' | 'scene';
export type Craft = 'poor' | 'common' | 'good' | 'best';
export type WeaponClass = 'pistol' | 'basic' | 'heavy' | 'thrown' | 'melee';
export type DodgeLevel = 'untrained' | 'trained' | '+10' | '+20';

export interface Rof { single: boolean; semi: number | null; full: number | null }

export interface Weapon {
  id: string;
  catalogId?: string;
  name: string;
  classes: WeaponClass[];
  group: string;
  range: number | string | null;
  rof: Rof | null;
  damage?: string;
  pen?: string;
  qualities: string[];
  upgrades: string[];
  craft: Craft;
  twoHanded?: boolean;
  unarmed?: boolean;
  bayonet?: boolean;
}

export interface Profile {
  id?: string | null;
  name?: string;
  ws?: number | null;
  bs?: number | null;
  ag?: number | null;
  s?: number | null;
  dodge?: DodgeLevel;
  training: string[];
  talents: Record<string, boolean>;
  weapons?: Weapon[];
  defaultWeaponId?: string | null;
}

export interface Tile {
  id: string;
  label: string;
  value: number | null;
  icon: string;
  x: string | null;
  life: Life;
  group: string;
  row?: string;
}

export interface TileGroup {
  id: string;
  title: string;
  life: Life;
  big?: boolean;
  hint?: string;
  tiles: Tile[];
}

export interface ScreenDef { title: string; stat: 'bs' | 'ws' | null; groups: TileGroup[] }

export type Selection = Record<string, boolean>;

export interface Chip {
  id: string;
  tileId: string | null;
  label: string;
  value: number;
  note: string | null;
  icon: string;
  group: string;
}

export interface Special { kind: 'brace' | 'flame' | 'autohit' | 'cantdefend'; text: string; sub: string }

export interface ComputeResult {
  total: number;
  raw: number;
  capped: boolean;
  chips: Chip[];
  disabled: Record<string, { reason: string; soft: boolean }>;
  hidden: Record<string, boolean>;
  values: Record<string, { value: number | null; note: string | null }>;
  special: Special | null;
  base: { label: string; value: number } | null;
  target: number | null;
  active: Record<string, boolean>;
}

export interface ComputeCtx { melee?: Selection }

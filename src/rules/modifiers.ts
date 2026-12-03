// Single source of truth for rules numbers. Transcribed from meta/modifier-rules.md (same ids).
import type { Screen, ScreenDef, Tile, TileGroup, Life } from './types';

export const CAP = 60;

export const UPGRADES = [
  { id: 'reddot', label: 'Red-Dot', short: 'RD', classes: ['pistol', 'basic'] },
  { id: 'telescopic', label: 'Telescopic', short: 'TS', classes: ['basic', 'heavy'] },
  { id: 'mono', label: 'Mono', short: 'MO', classes: ['melee', 'thrown'] },
  { id: 'extraGrip', label: 'Extra Grip', short: 'EG', classes: ['basic'] },
  { id: 'compact', label: 'Compact', short: 'CP', classes: ['pistol', 'basic'] },
  { id: 'meleeAttachment', label: 'Melee Attachment', short: 'MA', classes: ['basic'] },
] as const;

export const QUALITIES = ['Accurate', 'Inaccurate', 'Reliable', 'Unreliable', 'Balanced', 'Unbalanced', 'Defensive',
  'Flexible', 'Unwieldy', 'Flame', 'Scatter', 'Primitive', 'Tearing', 'Power Field', 'Shocking', 'Snare',
  'Toxic', 'Recharge', 'Overheats', 'Smoke'];

export const TALENTS = [
  { id: 'marksman', label: 'Marksman', effect: 'Long & Extreme range → ±0' },
  { id: 'deadeye', label: 'Deadeye Shot', effect: 'Ranged Called Shot → −10' },
  { id: 'sharpshooter', label: 'Sharpshooter', effect: 'Ranged Called Shot → ±0' },
  { id: 'preciseBlow', label: 'Precise Blow', effect: 'Melee Called Shot → ±0' },
  { id: 'ambidextrous', label: 'Ambidextrous', effect: 'Off-hand → ±0 · both weapons −10' },
  { id: 'twwBallistic', label: 'Two-Weapon Wielder (Ballistic)', effect: 'Unlocks “Both weapons” when shooting' },
  { id: 'twwMelee', label: 'Two-Weapon Wielder (Melee)', effect: 'Unlocks “Both weapons” in melee' },
  { id: 'gunslinger', label: 'Gunslinger', effect: 'Two pistols −10; with Ambidextrous ±0' },
  { id: 'blindFighting', label: 'Blind Fighting', effect: 'Vision penalties halved' },
  { id: 'berserkCharge', label: 'Berserk Charge', effect: 'Charge → +20' },
  { id: 'takedown', label: 'Takedown', effect: 'Strike to Stun → ±0' },
  { id: 'swiftAttack', label: 'Swift Attack', effect: 'Unlocks Swift / Lightning' },
  { id: 'lightningAttack', label: 'Lightning Attack', effect: 'Unlocks Swift / Lightning' },
  { id: 'frenzy', label: 'Frenzy', effect: 'Unlocks “Frenzied”' },
] as const;

export const TRAINING: Record<string, string[]> = {
  pistol: ['Las', 'SP', 'Bolt', 'Melta', 'Plasma', 'Flame', 'Primitive', 'Exotic'],
  basic: ['Las', 'SP', 'Bolt', 'Melta', 'Plasma', 'Flame', 'Primitive', 'Launcher', 'Exotic'],
  heavy: ['Las', 'SP', 'Bolt', 'Launcher'],
  thrown: ['Primitive', 'Thrown'],
  melee: ['Primitive', 'Chain', 'Power', 'Shock', 'Exotic'],
};

type TileExtra = { life?: Life; row?: string };
type RawTile = Omit<Tile, 'life' | 'group'> & { life?: Life };

function t(id: string, label: string, value: number | null, icon: string, x?: string | null, extra?: TileExtra): RawTile {
  return { id, label, value, icon, x: x ?? null, ...(extra ?? {}) } as RawTile;
}

interface RawGroup extends Omit<TileGroup, 'tiles'> { tiles: RawTile[] }

const SIZE = { row: 'Size · none = Average ±0' };

const RAW: Record<Screen, { title: string; stat: 'bs' | 'ws' | null; groups: RawGroup[] }> = {
  ranged: {
    title: 'Ranged Attack', stat: 'bs', groups: [
      { id: 'fire', title: 'Fire Mode', life: 'action', tiles: [
        t('fire.single', 'Single shot', 0, 'single', 'fire'),
        t('fire.semi', 'Semi-Auto', 10, 'semi', 'fire'),
        t('fire.full', 'Full Auto', 20, 'full', 'fire'),
        t('fire.suppress', 'Suppressing', -20, 'suppress', 'fire')] },
      { id: 'aim', title: 'Aim', life: 'action', tiles: [
        t('aim.half', 'Aim (Half)', 10, 'aimHalf', 'aim'),
        t('aim.full', 'Aim (Full)', 20, 'aim', 'aim')] },
      { id: 'range', title: 'Range', life: 'scene', tiles: [
        t('range.pointBlank', 'Point Blank', 30, 'pointBlank', 'range'),
        t('range.short', 'Short', 10, 'short', 'range'),
        t('range.normal', 'Standard', 0, 'normal', 'range'),
        t('range.long', 'Long', -10, 'long', 'range'),
        t('range.extreme', 'Extreme', -30, 'extreme', 'range')] },
      { id: 'opt', title: 'Shot Options', life: 'action', tiles: [
        t('opt.called', 'Called Shot', -20, 'called'),
        t('opt.offHand', 'Off-hand', -20, 'offHand'),
        t('opt.twoWeapons', 'Both weapons', -20, 'twoWeapons'),
        t('opt.oneHanded', 'One-handed', 0, 'oneHanded'),
        t('opt.braced', 'Braced', 0, 'braced', null, { life: 'scene' }),
        t('opt.pistolInMelee', 'Pistol in melee', 0, 'pistolMelee')] },
      { id: 'tgt', title: 'Target', life: 'scene', tiles: [
        t('tgt.inMelee', 'In melee', -20, 'inMelee'),
        t('tgt.stunned', 'Stunned', 20, 'stunned'),
        t('tgt.unaware', 'Unaware', 30, 'unaware'),
        t('size.minuscule', 'Minuscule', -30, 'size1', 'size', SIZE),
        t('size.puny', 'Puny', -20, 'size2', 'size', SIZE),
        t('size.scrawny', 'Scrawny', -10, 'size3', 'size', SIZE),
        t('size.hulking', 'Hulking', 10, 'size4', 'size', SIZE),
        t('size.enormous', 'Enormous', 20, 'size5', 'size', SIZE),
        t('size.massive', 'Massive', 30, 'size6', 'size', SIZE)] },
      { id: 'vis', title: 'Vision & Environment', life: 'scene', tiles: [
        t('vis.shadow', 'Fog · Shadow', -20, 'fog', 'vision'),
        t('vis.dark', 'Darkness', -30, 'dark', 'vision'),
        t('vis.concealed', 'Concealed', -30, 'concealed', 'vision'),
        t('env.weather', 'Harsh weather', -20, 'weather')] },
      { id: 'me', title: 'Me', life: 'scene', tiles: [
        t('me.fatigued', 'Fatigued', -10, 'fatigued'),
        t('me.prone', 'I’m prone', -10, 'prone'),
        t('me.pinned', 'Pinned', -20, 'pinned')] },
    ],
  },
  melee: {
    title: 'Melee Attack', stat: 'ws', groups: [
      { id: 'act', title: 'Attack Action', life: 'action', tiles: [
        t('act.standard', 'Standard', 0, 'standard', 'act'),
        t('act.charge', 'Charge', 10, 'charge', 'act'),
        t('act.allOut', 'All-Out', 20, 'allOut', 'act'),
        t('act.guarded', 'Guarded', -10, 'guarded', 'act'),
        t('act.stun', 'Strike to Stun', -20, 'stun', 'act'),
        t('act.swift', 'Swift · Lightning', 0, 'swift', 'act'),
        t('act.twoWeapons', 'Both weapons', -20, 'twoWeapons', 'act')] },
      { id: 'aim', title: 'Aim', life: 'action', tiles: [
        t('aim.half', 'Aim (Half)', 10, 'aimHalf', 'aim'),
        t('aim.full', 'Aim (Full)', 20, 'aim', 'aim')] },
      { id: 'opt', title: 'Options', life: 'action', tiles: [
        t('opt.called', 'Called Shot', -20, 'called'),
        t('opt.offHand', 'Off-hand', -20, 'offHand'),
        t('opt.unarmedVsArmed', 'Unarmed vs armed', -20, 'fist')] },
      { id: 'pos', title: 'Position', life: 'scene', hint: 'Ganging up: no bonus if the target has Combat Master', tiles: [
        t('pos.gang2', 'Outnumber 2:1', 10, 'gang2', 'gang'),
        t('pos.gang3', 'Outnumber 3:1+', 20, 'gang3', 'gang'),
        t('pos.higher', 'Higher ground', 10, 'higher'),
        t('ter.difficult', 'Difficult terrain', -10, 'mud', 'terrain'),
        t('ter.arduous', 'Arduous terrain', -30, 'snow', 'terrain')] },
      { id: 'tgt', title: 'Target', life: 'scene', tiles: [
        t('tgt.prone', 'Target prone', 10, 'prone'),
        t('tgt.stunned', 'Stunned', 20, 'stunned'),
        t('tgt.unaware', 'Unaware', 30, 'unaware'),
        t('tgt.grappled', 'Grappling other', 20, 'grapple'),
        t('tgt.helpless', 'Helpless', null, 'skull')] },
      { id: 'vis', title: 'Vision & Environment', life: 'scene', tiles: [
        t('vis.dark', 'Darkness', -20, 'dark'),
        t('env.weather', 'Harsh weather', -20, 'weather')] },
      { id: 'me', title: 'Me', life: 'scene', tiles: [
        t('me.fatigued', 'Fatigued', -10, 'fatigued'),
        t('me.prone', 'I’m prone', -10, 'prone'),
        t('me.frenzied', 'Frenzied', -10, 'frenzy')] },
    ],
  },
  defense: {
    title: 'Defense', stat: null, groups: [
      { id: 'react', title: 'Reaction', life: 'action', big: true, tiles: [
        t('def.dodge', 'Dodge', 0, 'dodge', 'react'),
        t('def.parry', 'Parry', 0, 'parry', 'react')] },
      { id: 'in', title: 'Incoming Attack', life: 'action', tiles: [
        t('in.ranged', 'Ranged attack', 0, 'single'),
        t('in.flexible', 'Flexible weapon', 0, 'flexible'),
        t('in.feinted', 'Feinted', 0, 'feint')] },
      { id: 'dmod', title: 'Modifiers', life: 'scene', tiles: [
        t('dmod.guarded', 'Used Guarded', 10, 'guarded', null, { life: 'action' }),
        t('me.prone', 'I’m prone', -20, 'prone'),
        t('ter.difficult', 'Difficult terrain', -10, 'mud', 'terrain'),
        t('ter.arduous', 'Arduous terrain', -30, 'snow', 'terrain'),
        t('me.fatigued', 'Fatigued', -10, 'fatigued')] },
    ],
  },
};

export const TILE_INDEX: Record<Screen, Record<string, Tile>> = { ranged: {}, melee: {}, defense: {} };

export const SCREENS = (Object.keys(RAW) as Screen[]).reduce((acc, s) => {
  const groups: TileGroup[] = RAW[s].groups.map((g) => ({
    ...g,
    tiles: g.tiles.map((tl) => {
      const tile: Tile = { ...tl, life: tl.life ?? g.life, group: g.id };
      TILE_INDEX[s][tile.id] = tile;
      return tile;
    }),
  }));
  acc[s] = { title: RAW[s].title, stat: RAW[s].stat, groups };
  return acc;
}, {} as Record<Screen, ScreenDef>);

export const PRESETS: Record<Screen, { name: string; sel: string[]; icon: string }[]> = {
  ranged: [
    { name: 'Aimed shot', sel: ['fire.single', 'aim.full'], icon: 'aim' },
    { name: 'Called head-shot', sel: ['fire.single', 'aim.full', 'opt.called'], icon: 'called' },
    { name: 'Snap burst', sel: ['fire.semi'], icon: 'semi' },
    { name: 'Spray (full auto)', sel: ['fire.full'], icon: 'full' },
    { name: 'Suppress', sel: ['fire.suppress'], icon: 'suppress' },
  ],
  melee: [
    { name: 'Charge in', sel: ['act.charge'], icon: 'charge' },
    { name: 'All-out swing', sel: ['act.allOut'], icon: 'allOut' },
    { name: 'Careful guard', sel: ['act.guarded', 'aim.half'], icon: 'guarded' },
    { name: 'Knock out', sel: ['act.stun'], icon: 'stun' },
  ],
  defense: [
    { name: 'Dodge gunfire', sel: ['def.dodge', 'in.ranged'], icon: 'dodge' },
    { name: 'Parry the blade', sel: ['def.parry'], icon: 'parry' },
  ],
};

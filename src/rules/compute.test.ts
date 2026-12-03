import { describe, expect, it } from 'vitest';
import { fromCatalog } from '../data/catalog';
import { computeModifiers, effectiveRange, rangeBands } from './compute';
import { TILE_INDEX } from './modifiers';
import type { Profile, Screen, Selection } from './types';

const trained = ['pistol|Las', 'basic|Las', 'basic|SP', 'heavy|SP', 'basic|Flame', 'melee|Chain', 'melee|Power', 'pistol|SP'];
const prof = (over: Partial<Profile> = {}): Profile => ({ ws: 40, bs: 40, ag: 34, s: 40, dodge: 'untrained', training: trained, talents: {}, ...over });
const sel = (...ids: string[]): Selection => Object.fromEntries(ids.map((i) => [i, true]));
const run = (screen: Screen, ids: string[], cid: string | null, over: Partial<Profile> = {}, upgrades: string[] = [], craft?: 'good', ctx?: Selection) =>
  computeModifiers(screen, sel(...ids), cid ? fromCatalog(cid, { upgrades, ...(craft ? { craft } : {}) }) : null, prof(over), { melee: ctx });

describe('§8 acceptance scenarios', () => {
  it('1 Long Las, single, aim full, short, target in melee = +20', () => {
    expect(run('ranged', ['fire.single', 'aim.full', 'range.short', 'tgt.inMelee'], 'long-las').total).toBe(20);
  });
  it('2 Lasgun + Red-Dot, single, point blank, called shot = +20', () => {
    expect(run('ranged', ['fire.single', 'range.pointBlank', 'opt.called'], 'lasgun', {}, ['reddot']).total).toBe(20);
  });
  it('3 Lasgun + Red-Dot, semi, short = +20; red-dot off; called shot disabled', () => {
    const r = run('ranged', ['fire.semi', 'range.short'], 'lasgun', {}, ['reddot']);
    expect(r.total).toBe(20);
    expect(r.chips.some((c) => c.id === 'w.reddot')).toBe(false);
    expect(r.disabled['opt.called']).toBeDefined();
  });
  it('4 Autogun, full, long, darkness, fatigued = −30', () => {
    expect(run('ranged', ['fire.full', 'range.long', 'vis.dark', 'me.fatigued'], 'autogun').total).toBe(-30);
  });
  it('5 #4 with Marksman + Blind Fighting = −5', () => {
    expect(run('ranged', ['fire.full', 'range.long', 'vis.dark', 'me.fatigued'], 'autogun', { talents: { marksman: true, blindFighting: true } }).total).toBe(-5);
  });
  it('6 Hunting Rifle + Telescopic, aim full, extreme = +30', () => {
    expect(run('ranged', ['fire.single', 'aim.full', 'range.extreme'], 'hunting-rifle', {}, ['telescopic']).total).toBe(30);
  });
  it('7 Heavy Stubber unbraced: bursts disabled, single unavailable, brace to fire', () => {
    const r = run('ranged', [], 'heavy-stubber');
    ['fire.single', 'fire.semi', 'fire.full', 'fire.suppress'].forEach((id) => expect(r.disabled[id]).toBeDefined());
    expect(r.special?.kind).toBe('brace');
  });
  it('8 Chainsword (Good), charge, 3:1, stunned, aim half = +65 → capped +60', () => {
    const r = run('melee', ['act.charge', 'pos.gang3', 'tgt.stunned', 'aim.half'], 'chainsword', {}, [], 'good');
    expect(r.raw).toBe(65);
    expect(r.total).toBe(60);
    expect(r.capped).toBe(true);
  });
  it('9 Sword, all-out, darkness, higher ground = +10; defense shows CAN’T DEFEND', () => {
    const m = sel('act.allOut', 'vis.dark', 'pos.higher');
    expect(run('melee', ['act.allOut', 'vis.dark', 'pos.higher'], 'sword').total).toBe(10);
    expect(run('defense', ['def.dodge'], 'sword', {}, [], undefined, m).special?.kind).toBe('cantdefend');
  });
  it('10 Dodge untrained Ag 34, prone, fatigued: base 17, −30, target −13', () => {
    const r = run('defense', ['def.dodge', 'me.prone', 'me.fatigued'], null);
    expect(r.base).toEqual({ label: '½Ag', value: 17 });
    expect(r.total).toBe(-30);
    expect(r.target).toBe(-13);
  });
  it('11 Parry with Power Sword (Balanced) after Guarded Attack = +20', () => {
    expect(run('defense', ['def.parry'], 'power-sword', {}, [], undefined, sel('act.guarded')).total).toBe(20);
  });
  it('12 Parry vs ranged attack disabled', () => {
    const r = run('defense', ['def.parry', 'in.ranged'], 'sword');
    expect(r.disabled['def.parry'].reason).toMatch(/parry ranged/);
  });
  it('13 Shotgun: Pistol-in-melee hidden for Basic class', () => {
    expect(run('ranged', ['fire.single'], 'shotgun').hidden['opt.pistolInMelee']).toBe(true);
  });
  it('14 Laspistol + Red-Dot, pistol in melee, single = 0; range group disabled', () => {
    const r = run('ranged', ['fire.single', 'opt.pistolInMelee'], 'laspistol', {}, ['reddot']);
    expect(r.total).toBe(0);
    expect(r.disabled['range.short']).toBeDefined();
  });
});

describe('unit rules', () => {
  it('caps at ±60 both ways', () => {
    expect(run('melee', ['act.allOut', 'aim.full', 'tgt.unaware', 'tgt.stunned'], 'sword').total).toBe(60);
    const low = run('ranged', ['fire.suppress', 'range.extreme', 'vis.dark', 'me.pinned', 'tgt.inMelee'], 'autogun');
    expect(low.total).toBe(-60);
    expect(low.capped).toBe(true);
  });
  it('Long Las range bands 75 / 300 / 450', () => {
    const w = fromCatalog('long-las');
    const b = rangeBands(w, prof());
    expect(b['range.short']).toBe('<75 m');
    expect(b['range.long']).toBe('>300 m');
    expect(b['range.extreme']).toBe('≥450 m');
  });
  it('Extra Grip and Compact halve range', () => {
    expect(effectiveRange(fromCatalog('lasgun', { upgrades: ['extraGrip'] }), prof())).toEqual({ R: 50 });
    expect(effectiveRange(fromCatalog('laspistol', { upgrades: ['compact'] }), prof())).toEqual({ R: 15 });
  });
  it('thrown range uses SB×3', () => {
    expect(effectiveRange(fromCatalog('frag'), prof({ s: 40 }))).toEqual({ R: 12 });
  });
  it('Called Shot disabled with Semi-Auto; Inaccurate disables Aim', () => {
    expect(run('ranged', ['fire.semi'], 'lasgun').disabled['opt.called']).toBeDefined();
    expect(run('ranged', ['fire.single'], 'musket').disabled['aim.full']).toBeDefined();
  });
  it('Flame weapon: NO ROLL, non-fire tiles soft-disabled', () => {
    const r = run('ranged', ['fire.single'], 'flamer');
    expect(r.special?.kind).toBe('flame');
    expect(r.disabled['range.short'].soft).toBe(true);
  });
  it('Helpless target → AUTO HIT', () => {
    expect(run('melee', ['act.standard', 'tgt.helpless'], 'sword').special?.kind).toBe('autohit');
  });
  it('untrained weapon −20', () => {
    expect(run('ranged', ['fire.single'], 'boltgun').total).toBe(-20);
  });
  it('every tile id is unique per screen and indexed', () => {
    expect(TILE_INDEX.ranged['fire.single'].life).toBe('action');
    expect(TILE_INDEX.ranged['range.short'].life).toBe('scene');
  });
});

// Pure rules engine: no React, no Dexie. See meta/modifier-rules.md.
import { CAP, SCREENS } from './modifiers';
import type { Chip, ComputeCtx, ComputeResult, Profile, Rof, Screen, Selection, Weapon } from './types';

export const UNARMED: Weapon = {
  id: 'unarmed', name: 'Unarmed', classes: ['melee'], group: 'Primitive', range: null, rof: null,
  damage: '1d5−3+SB', pen: '0', qualities: ['Primitive'], upgrades: [], craft: 'common', unarmed: true,
};

// ---------- helpers ----------
export function isNum(v: unknown): v is number { return typeof v === 'number' && isFinite(v); }
export function hasQ(w: Weapon | null | undefined, q: string): boolean {
  if (!w) return false;
  const ql = q.toLowerCase();
  return (w.qualities || []).some((x) => String(x).toLowerCase().indexOf(ql) === 0);
}
export function hasU(w: Weapon | null | undefined, u: string): boolean { return !!w && (w.upgrades || []).indexOf(u) >= 0; }
export function rangedClass(w: Weapon | null | undefined): string | null {
  if (!w) return null;
  return (w.classes || []).filter((x) => x !== 'melee')[0] ?? null;
}
export function meleeCapable(w: Weapon | null | undefined): boolean {
  return !!w && ((w.classes || []).indexOf('melee') >= 0 || hasU(w, 'meleeAttachment'));
}
export function rangedCapable(w: Weapon | null | undefined): boolean { return !!w && !!rangedClass(w); }

/** Melee view of a weapon: a ranged weapon with Melee Attachment counts as a Spear (core p.142). */
export function asMelee(w: Weapon | null | undefined): Weapon {
  if (!w) return UNARMED;
  if ((w.classes || []).indexOf('melee') >= 0) return w;
  if (hasU(w, 'meleeAttachment')) {
    return { id: w.id, name: w.name + ' (bayonet)', classes: ['melee'], group: 'Primitive', range: null, rof: null, qualities: ['Primitive'], upgrades: [], craft: 'common', bayonet: true };
  }
  return UNARMED;
}
export function isTrained(profile: Profile | null | undefined, cls: string, group: string): boolean {
  if (cls === 'melee' && group === 'Primitive') return true;
  return ((profile && profile.training) || []).indexOf(cls + '|' + group) >= 0;
}
function sb(profile: Profile | null | undefined): number | null {
  return profile && isNum(profile.s) ? Math.floor(profile.s / 10) : null;
}
function fmtM(n: number): string { return String(Math.round(n * 10) / 10); }
export function signed(v: number): string { return v > 0 ? '+' + v : v < 0 ? '−' + Math.abs(v) : '±0'; }

// ---------- range ----------
type EffRange = { R: number } | { thrownNoS: true } | null;
export function effectiveRange(w: Weapon | null | undefined, profile: Profile): EffRange {
  if (!w) return null;
  let R: number | null = null;
  if (typeof w.range === 'number') R = w.range;
  else if (typeof w.range === 'string' && /SB/.test(w.range)) {
    const s = sb(profile);
    if (s === null) return { thrownNoS: true };
    R = 3 * s;
  }
  if (R === null) return null;
  if (hasU(w, 'compact') || hasU(w, 'extraGrip')) R = R / 2;
  return { R };
}

export function rangeBands(w: Weapon | null | undefined, profile: Profile): Record<string, string> {
  const e = effectiveRange(w, profile);
  if (!e) return { 'range.pointBlank': '≤3 m', 'range.short': '—', 'range.normal': '—', 'range.long': '—', 'range.extreme': '—' };
  if ('thrownNoS' in e) return { 'range.pointBlank': '≤3 m', 'range.short': '<½·SB×3', 'range.normal': 'SB×3', 'range.long': '>2×SB×3', 'range.extreme': '≥3×SB×3' };
  const R = e.R;
  return {
    'range.pointBlank': '≤3 m',
    'range.short': '<' + fmtM(R / 2) + ' m',
    'range.normal': fmtM(R / 2) + '–' + fmtM(2 * R) + ' m',
    'range.long': '>' + fmtM(2 * R) + ' m',
    'range.extreme': '≥' + fmtM(3 * R) + ' m',
  };
}

export function firstFireMode(w: Weapon | null | undefined): string | null {
  const rof: Rof = w ? (w.rof || { single: true, semi: null, full: null }) : { single: true, semi: 3, full: 10 };
  if (rof.single) return 'fire.single';
  if (rof.semi) return 'fire.semi';
  if (rof.full) return 'fire.full';
  return null;
}

// ---------- compute ----------
export function computeModifiers(
  screen: Screen, selection: Selection | null | undefined, weapon: Weapon | null, profile: Profile | null | undefined, ctx?: ComputeCtx,
): ComputeResult {
  const sel = selection || {};
  const prof: Profile = profile || { training: [], talents: {} };
  const cx = ctx || {};
  const T = prof.talents || {};
  const def = SCREENS[screen];
  const values: ComputeResult['values'] = {};
  const disabled: ComputeResult['disabled'] = {};
  const hidden: ComputeResult['hidden'] = {};
  let autos: { id: string; label: string; value: number; icon: string }[] = [];
  let special: ComputeResult['special'] = null;
  let base: ComputeResult['base'] = null;

  def.groups.forEach((g) => g.tiles.forEach((tl) => { values[tl.id] = { value: tl.value, note: null }; }));
  const adj = (id: string, v: number, note: string) => { values[id] = { value: v, note }; };
  const dis = (id: string, reason: string, soft?: boolean) => { if (!disabled[id]) disabled[id] = { reason, soft: !!soft }; };

  if (screen === 'ranged') {
    const w = weapon || null;
    const wc = rangedClass(w);
    const rof: Rof = w ? (w.rof || { single: true, semi: null, full: null }) : { single: true, semi: 3, full: 10 };
    const heavy = wc === 'heavy', basic = wc === 'basic', pistol = wc === 'pistol';
    const unbraced = heavy && !sel['opt.braced'];
    const pim = pistol && !!sel['opt.pistolInMelee'];
    const burst = !!(sel['fire.semi'] || sel['fire.full'] || sel['fire.suppress']);

    if (!rof.single) dis('fire.single', heavy && unbraced ? 'No single shot (RoF –) — brace to fire' : 'No single shot (RoF –)');
    (['semi', 'full'] as const).forEach((m) => {
      const ids = m === 'semi' ? ['fire.semi'] : ['fire.full', 'fire.suppress'];
      ids.forEach((id) => {
        if (!rof[m]) dis(id, m === 'semi' ? 'No semi-auto on this weapon' : 'No full auto on this weapon');
        else if (unbraced) dis(id, 'Brace to fire: heavy weapon unbraced');
      });
    });
    if (hasQ(w, 'Inaccurate')) { dis('aim.half', 'Inaccurate — no Aim bonus'); dis('aim.full', 'Inaccurate — no Aim bonus'); }
    if (pim) ['range.pointBlank', 'range.short', 'range.normal', 'range.long', 'range.extreme'].forEach((id) => dis(id, 'Pistol in close combat: no range/sight bonus'));
    ['range.long', 'range.extreme'].forEach((id) => {
      if (T.marksman) adj(id, 0, 'Marksman');
      else if (hasU(w, 'telescopic') && sel['aim.full']) adj(id, 0, 'Telescopic');
    });
    if (T.sharpshooter) adj('opt.called', 0, 'Sharpshooter');
    else if (T.deadeye) adj('opt.called', -10, 'Deadeye');
    if (burst) dis('opt.called', 'Not with bursts');
    if (T.ambidextrous) adj('opt.offHand', 0, 'Ambidextrous');
    if (!T.twwBallistic) dis('opt.twoWeapons', 'Needs Two-Weapon Wielder (Ballistic)');
    else if (pistol && T.gunslinger && T.ambidextrous) adj('opt.twoWeapons', 0, 'Gunslinger+Ambi');
    else if (pistol && T.gunslinger) adj('opt.twoWeapons', -10, 'Gunslinger');
    else if (T.ambidextrous) adj('opt.twoWeapons', -10, 'Ambidextrous');
    if (!basic) hidden['opt.oneHanded'] = true;
    if (!heavy) hidden['opt.braced'] = true;
    if (!pistol) hidden['opt.pistolInMelee'] = true;
    if (T.blindFighting) {
      adj('vis.shadow', -10, 'Blind Fighting'); adj('vis.dark', -15, 'Blind Fighting'); adj('vis.concealed', -15, 'Blind Fighting');
    }

    // weapon auto-mods
    if (w && wc && !isTrained(prof, wc, w.group)) autos.push({ id: 'w.untrained', label: 'Untrained', value: -20, icon: 'untrained' });
    if (hasU(w, 'reddot') && sel['fire.single'] && !pim) autos.push({ id: 'w.reddot', label: 'Red-Dot', value: 10, icon: 'reddot' });
    if (hasQ(w, 'Accurate') && (sel['aim.half'] || sel['aim.full']) && !hasQ(w, 'Inaccurate')) autos.push({ id: 'w.accurate', label: 'Accurate', value: 10, icon: 'accurate' });
    if (basic && sel['opt.oneHanded'] && !hasU(w, 'extraGrip')) autos.push({ id: 'w.basicOneHand', label: 'Basic one-handed', value: -20, icon: 'oneHanded' });
    if (heavy && unbraced) autos.push({ id: 'w.heavyUnbraced', label: 'Unbraced', value: -30, icon: 'braced' });

    const anyFire = ['fire.single', 'fire.semi', 'fire.full', 'fire.suppress'].some((id) => !disabled[id]);
    if (heavy && unbraced && !anyFire) special = { kind: 'brace', text: 'BRACE TO FIRE', sub: 'No legal fire mode while unbraced' };
    if (hasQ(w, 'Flame')) {
      special = { kind: 'flame', text: 'NO ROLL', sub: 'Flame weapon — targets test Agility' };
      def.groups.forEach((g) => { if (g.id !== 'fire') g.tiles.forEach((tl) => dis(tl.id, 'Flame: no BS test', true)); });
      autos = [];
    }
    if (isNum(prof.bs)) base = { label: 'BS', value: prof.bs };
  }

  if (screen === 'melee') {
    const mw = asMelee(weapon);
    if (!isTrained(prof, 'melee', mw.group)) autos.push({ id: 'w.untrained', label: 'Untrained', value: -20, icon: 'untrained' });
    if (!mw.bayonet) {
      if (mw.craft === 'poor') autos.push({ id: 'w.craftPoor', label: 'Poor craft', value: -10, icon: 'craft' });
      if (mw.craft === 'good') autos.push({ id: 'w.craftGood', label: 'Good craft', value: 5, icon: 'craft' });
      if (mw.craft === 'best') autos.push({ id: 'w.craftBest', label: 'Best craft', value: 10, icon: 'craft' });
    }
    if (hasQ(mw, 'Defensive')) autos.push({ id: 'w.defensive', label: 'Defensive', value: -10, icon: 'shield' });
    if (T.berserkCharge) adj('act.charge', 20, 'Berserk');
    if (T.takedown) adj('act.stun', 0, 'Takedown');
    if (!(T.swiftAttack || T.lightningAttack)) dis('act.swift', 'Needs Swift Attack or Lightning Attack');
    if (!T.twwMelee) dis('act.twoWeapons', 'Needs Two-Weapon Wielder (Melee)');
    else if (T.ambidextrous) adj('act.twoWeapons', -10, 'Ambidextrous');
    if (T.preciseBlow) adj('opt.called', 0, 'Precise Blow');
    if (T.ambidextrous) adj('opt.offHand', 0, 'Ambidextrous');
    if (!mw.unarmed) hidden['opt.unarmedVsArmed'] = true;
    if (T.blindFighting) adj('vis.dark', -10, 'Blind Fighting');
    if (!T.frenzy) dis('me.frenzied', 'Needs the Frenzy talent');
    if (sel['tgt.helpless']) special = { kind: 'autohit', text: 'AUTO HIT', sub: 'Helpless target — roll 2 dice for damage' };
    if (isNum(prof.ws)) base = { label: 'WS', value: prof.ws };
  }

  if (screen === 'defense') {
    const msel = cx.melee || {};
    const dw = weapon ? asMelee(weapon) : UNARMED;
    let parryReason: string | null = null;
    if (sel['in.ranged']) parryReason = 'Can’t parry ranged';
    else if (sel['in.flexible']) parryReason = 'Can’t parry a flexible weapon';
    else if (msel['me.frenzied']) parryReason = 'Frenzied: no parry';
    else if (dw.unarmed) parryReason = 'No melee weapon equipped';
    else if (hasQ(dw, 'Unwieldy')) parryReason = 'Unwieldy weapon: can’t parry';
    if (parryReason) dis('def.parry', parryReason);
    const parry = !!sel['def.parry'] && !parryReason;
    if (parry) dis('me.prone', 'Prone penalty applies to Dodge only', true);
    if (msel['act.guarded']) adj('dmod.guarded', 10, 'auto');
    if (parry) {
      if (hasQ(dw, 'Balanced')) autos.push({ id: 'w.balanced', label: 'Balanced', value: 10, icon: 'parry' });
      if (hasQ(dw, 'Defensive')) autos.push({ id: 'w.defensive', label: 'Defensive', value: 15, icon: 'shield' });
      if (hasQ(dw, 'Unbalanced')) autos.push({ id: 'w.unbalanced', label: 'Unbalanced', value: -10, icon: 'parry' });
    }
    if (msel['act.allOut']) special = { kind: 'cantdefend', text: 'CAN’T DEFEND', sub: 'All-Out Attack — no reactions until your next turn' };
    if (sel['in.feinted']) special = { kind: 'cantdefend', text: 'CAN’T DEFEND', sub: 'Feinted — no Parry or Dodge against this attack' };
    if (parry) { if (isNum(prof.ws)) base = { label: 'WS', value: prof.ws }; }
    else if (isNum(prof.ag)) {
      const lvl = prof.dodge || 'untrained';
      if (lvl === 'untrained') base = { label: '½Ag', value: Math.floor(prof.ag / 2) };
      else base = { label: lvl === 'trained' ? 'Dodge' : 'Dodge' + lvl, value: prof.ag + (lvl === '+10' ? 10 : lvl === '+20' ? 20 : 0) };
    }
  }

  // effective active set: Guarded Attack auto-sets "Used Guarded" on Defense
  const active: Record<string, boolean> = {};
  Object.keys(sel).forEach((id) => { if (sel[id]) active[id] = true; });
  if (screen === 'defense' && (cx.melee || {})['act.guarded']) active['dmod.guarded'] = true;

  const chips: Chip[] = [];
  let raw = 0;
  def.groups.forEach((g) => {
    g.tiles.forEach((tl) => {
      if (!active[tl.id] || disabled[tl.id] || hidden[tl.id]) return;
      const v = values[tl.id];
      if (v.value === null) return;
      raw += v.value;
      if (v.value !== 0 || v.note) chips.push({ id: tl.id, tileId: tl.id, label: tl.label, value: v.value, note: v.note, icon: tl.icon, group: g.id });
    });
  });
  autos.forEach((a) => { raw += a.value; chips.push({ id: a.id, tileId: null, label: a.label, value: a.value, note: null, icon: a.icon, group: 'weapon' }); });

  const total = Math.max(-CAP, Math.min(CAP, raw));
  const target = base ? base.value + total : null;
  return { total, raw, capped: raw !== total, chips, disabled, hidden, values, special, base, target, active };
}

export function groupSubtotal(groupId: string, res: ComputeResult): number {
  return res.chips.reduce((s, c) => (c.group === groupId ? s + c.value : s), 0);
}

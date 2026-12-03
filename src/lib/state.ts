// App data + pure state operations (ported from the design prototype). All `d`-mutating helpers
// operate on a cloned AppData; the store clones before calling them.
import { fromCatalog, uid } from '../data/catalog';
import { computeModifiers, firstFireMode, meleeCapable, rangedCapable, rangedClass, UNARMED } from '../rules/compute';
import { TILE_INDEX } from '../rules/modifiers';
import type { ComputeResult, DodgeLevel, Profile, Screen, Selection, Weapon } from '../rules/types';

export const SCREEN_KEYS: Screen[] = ['ranged', 'melee', 'defense'];
export type KeepMode = 'smart' | 'keep' | 'clear';

export interface Character extends Profile {
  id: string;
  name: string;
  weapons: Weapon[];
  defaultWeaponId: string | null;
  dodge: DodgeLevel;
}

export interface Template { id: string; screen: Screen; name: string; sel: string[] }

export interface Session {
  sel: Record<Screen, Selection>;
  pins: Record<Screen, Selection>;
  weapon: Partial<Record<Screen, string>>;
  init: Partial<Record<Screen, boolean>>;
}

export interface AppData {
  v: 1;
  characters: Character[];
  activeId: string | null;
  templates: Template[];
  sessions: Record<string, Session>;
  settings: { keepMode: KeepMode; collapsed: Record<string, boolean> };
}

export function emptyData(): AppData {
  return { v: 1, characters: [], activeId: null, templates: [], sessions: {}, settings: { keepMode: 'smart', collapsed: {} } };
}

export function newCharacter(): Character {
  return { id: uid('c'), name: 'New Acolyte', ws: null, bs: null, ag: null, s: null, dodge: 'untrained', training: [], talents: {}, weapons: [], defaultWeaponId: null };
}

export function migrate(raw: unknown): AppData {
  const d = (raw && typeof raw === 'object' ? raw : {}) as Partial<AppData>;
  const out: AppData = { ...emptyData(), ...d } as AppData;
  out.settings = { ...emptyData().settings, ...(d.settings || {}) };
  if (!out.settings.collapsed) out.settings.collapsed = {};
  if (!Array.isArray(out.characters)) out.characters = [];
  if (!Array.isArray(out.templates)) out.templates = [];
  if (!out.sessions || typeof out.sessions !== 'object') out.sessions = {};
  out.characters.forEach((c) => {
    c.training = Array.isArray(c.training) ? c.training : [];
    c.talents = c.talents && typeof c.talents === 'object' ? c.talents : {};
    c.weapons = Array.isArray(c.weapons) ? c.weapons : [];
    c.dodge = c.dodge || 'untrained';
    c.weapons.forEach((w) => { w.upgrades = w.upgrades || []; w.qualities = w.qualities || []; w.craft = w.craft || 'common'; w.classes = w.classes || ['basic']; });
  });
  if (!out.characters.find((c) => c.id === out.activeId)) out.activeId = out.characters[0] ? out.characters[0].id : null;
  return out;
}

export function clone<T>(o: T): T { return JSON.parse(JSON.stringify(o)); }

export function demoData(): AppData {
  const d = emptyData();
  const kessra: Character = {
    id: 'c-kessra', name: 'Kessra Vane', ws: 38, bs: 42, ag: 34, s: 33, dodge: 'untrained',
    training: ['pistol|Las', 'basic|Las', 'basic|SP', 'heavy|SP', 'basic|Flame', 'melee|Chain'],
    talents: { deadeye: true },
    weapons: [
      fromCatalog('long-las', { id: 'w-longlas' }), fromCatalog('lasgun', { id: 'w-lasgun', upgrades: ['reddot'] }),
      fromCatalog('laspistol', { id: 'w-laspistol', upgrades: ['reddot'] }), fromCatalog('chainsword', { id: 'w-chain', craft: 'good' }),
      fromCatalog('sword', { id: 'w-sword' }), fromCatalog('heavy-stubber', { id: 'w-stubber' }), fromCatalog('flamer', { id: 'w-flamer' }),
    ],
    defaultWeaponId: 'w-longlas',
  };
  d.characters.push(kessra);
  d.activeId = kessra.id;
  return d;
}

// ---------- accessors ----------
export function charOf(d: AppData): Character | null { return d.characters.find((c) => c.id === d.activeId) || null; }
export function profileOf(d: AppData): Profile {
  return charOf(d) || { id: null, name: 'Nameless acolyte', training: [], talents: {}, weapons: [], defaultWeaponId: null, dodge: 'untrained' };
}
function blankSess(): Session {
  return { sel: { ranged: {}, melee: {}, defense: {} }, pins: { ranged: {}, melee: {}, defense: {} }, weapon: {}, init: {} };
}
export function sessRead(d: AppData): Session { return d.sessions[d.activeId || '_none'] || blankSess(); }
export function sessOf(d: AppData): Session {
  const k = d.activeId || '_none';
  if (!d.sessions[k]) d.sessions[k] = blankSess();
  const s = d.sessions[k];
  (['sel', 'pins'] as const).forEach((f) => { s[f] = s[f] || ({} as Session['sel']); SCREEN_KEYS.forEach((x) => { s[f][x] = s[f][x] || {}; }); });
  s.weapon = s.weapon || {}; s.init = s.init || {};
  return s;
}

export function weaponOptions(screen: Screen, prof: Profile): Weapon[] {
  const ws = prof.weapons || [];
  if (screen === 'ranged') return ws.filter(rangedCapable);
  return ws.filter(meleeCapable).concat([UNARMED]);
}
export function weaponOf(screen: Screen, prof: Profile, sess: Session): Weapon | null {
  const opts = weaponOptions(screen, prof);
  const id = sess.weapon && sess.weapon[screen];
  return opts.find((o) => o.id === id) || opts.find((o) => o.id === prof.defaultWeaponId) || opts[0] || null;
}
export function computeFor(d: AppData, screen: Screen, sel?: Selection): ComputeResult {
  const p = profileOf(d), s = sessRead(d);
  return computeModifiers(screen, sel || s.sel[screen] || {}, weaponOf(screen, p, s), p, { melee: s.sel.melee || {} });
}
export function tileLabel(screen: Screen, id: string): string { const t = TILE_INDEX[screen][id]; return t ? t.label : id; }

// ---------- selection ops (mutate d) ----------
/** Drop selections that became hidden/disabled; returns a toast message for the first dropped one. */
export function normalize(d: AppData, screen: Screen): string | null {
  const s = sessOf(d); const sel = s.sel[screen]; let msg: string | null = null;
  for (let i = 0; i < 4; i++) {
    const r = computeFor(d, screen, sel); let changed = false;
    Object.keys(sel).forEach((id) => {
      if (!sel[id] || !TILE_INDEX[screen][id]) { delete sel[id]; return; }
      if (r.hidden[id]) { delete sel[id]; changed = true; }
      else if (r.disabled[id] && !r.disabled[id].soft) { delete sel[id]; changed = true; if (!msg) msg = tileLabel(screen, id) + ' off — ' + r.disabled[id].reason; }
    });
    if (!changed) break;
  }
  if (screen === 'defense' && !sel['def.dodge'] && !sel['def.parry']) sel['def.dodge'] = true;
  return msg;
}

export function applyDefaults(d: AppData, screen: Screen, fresh: boolean): void {
  const s = sessOf(d); const sel = s.sel[screen];
  const p = profileOf(d); const w = weaponOf(screen, p, s);
  if (screen === 'ranged') {
    if (fresh && rangedClass(w) === 'heavy') sel['opt.braced'] = true;
    const hasFire = ['fire.single', 'fire.semi', 'fire.full', 'fire.suppress'].some((id) => sel[id]);
    if (!hasFire) { const r = computeFor(d, 'ranged', sel); const f = firstFireMode(w); if (f && !r.disabled[f]) sel[f] = true; }
  }
  if (screen === 'melee' && !Object.keys(sel).some((id) => id.indexOf('act.') === 0 && sel[id])) sel['act.standard'] = true;
  if (screen === 'defense' && !sel['def.dodge'] && !sel['def.parry']) sel['def.dodge'] = true;
}

export function enter(d: AppData, screen: Screen): void {
  const s = sessOf(d);
  applyDefaults(d, screen, !s.init[screen]);
  s.init[screen] = true;
  normalize(d, screen);
}

function clearExclusive(screen: Screen, sel: Selection, x: string | null, pins?: Selection): void {
  if (!x) return;
  Object.keys(sel).forEach((k) => { const o = TILE_INDEX[screen][k]; if (o && o.x === x) { delete sel[k]; if (pins) delete pins[k]; } });
}

/** Replace the selection with `ids`, keeping pinned tiles (and scene tiles when keepScene). */
export function setSel(d: AppData, screen: Screen, ids: string[], keepScene?: boolean): void {
  const s = sessOf(d); const sel: Selection = {};
  Object.keys(s.sel[screen] || {}).forEach((id) => {
    const t = TILE_INDEX[screen][id];
    if (s.sel[screen][id] && t && (s.pins[screen][id] || (keepScene && t.life === 'scene'))) sel[id] = true;
  });
  ids.forEach((id) => {
    const t = TILE_INDEX[screen][id]; if (!t) return;
    clearExclusive(screen, sel, t.x);
    sel[id] = true;
  });
  s.sel[screen] = sel;
}

export function toggleTile(d: AppData, screen: Screen, id: string): string | null {
  const s = sessOf(d); const sel = s.sel[screen]; const tl = TILE_INDEX[screen][id];
  if (sel[id]) delete sel[id];
  else {
    clearExclusive(screen, sel, tl.x);
    sel[id] = true;
    if (screen === 'melee' && id === 'me.frenzied') { Object.keys(sel).forEach((k) => { if (k.indexOf('act.') === 0) delete sel[k]; }); sel['act.allOut'] = true; }
  }
  const msg = normalize(d, screen);
  if (screen === 'ranged' && id === 'opt.braced') applyDefaults(d, 'ranged', false);
  if (screen === 'melee') normalize(d, 'defense');
  return msg;
}

export function pinTile(d: AppData, screen: Screen, id: string): string {
  const s = sessOf(d); const pins = s.pins[screen]; const sel = s.sel[screen]; const tl = TILE_INDEX[screen][id];
  if (pins[id]) { delete pins[id]; return tl.label + ' unpinned'; }
  pins[id] = true;
  if (!sel[id]) {
    clearExclusive(screen, sel, tl.x, pins);
    sel[id] = true; pins[id] = true;
    normalize(d, screen);
  }
  return tl.label + ' pinned — survives Next attack';
}

export function nextAttack(d: AppData, screen: Screen): void {
  const s = sessOf(d); const mode = d.settings.keepMode || 'smart'; const sel = s.sel[screen]; const pins = s.pins[screen];
  Object.keys(sel).forEach((id) => {
    if (pins[id]) return;
    const tl = TILE_INDEX[screen][id];
    if (!tl) { delete sel[id]; return; }
    if (mode === 'keep') return;
    if (mode === 'clear' || tl.life === 'action') delete sel[id];
  });
  applyDefaults(d, screen, mode === 'clear');
  normalize(d, screen);
  if (screen === 'melee') normalize(d, 'defense');
}

export function resetScreen(d: AppData, screen: Screen): void {
  const s = sessOf(d); s.sel[screen] = {}; s.pins[screen] = {}; s.init[screen] = false;
  enter(d, screen);
  if (screen === 'melee') normalize(d, 'defense');
}

export function pickWeapon(d: AppData, screen: Screen, id: string): string | null {
  const s = sessOf(d); s.weapon[screen] = id;
  const msg = normalize(d, screen);
  applyDefaults(d, screen, true);
  normalize(d, screen);
  if (screen === 'melee') normalize(d, 'defense');
  return msg;
}

export function applyTemplate(d: AppData, screen: Screen, ids: string[], name: string): string {
  setSel(d, screen, ids, true);
  const msg = normalize(d, screen);
  applyDefaults(d, screen, false);
  if (screen === 'melee') normalize(d, 'defense');
  return msg ? name + ' applied · ' + msg : name + ' applied';
}

// ---------- backup ----------
export function exportText(d: AppData): string {
  return JSON.stringify({ app: 'dh-combat-helper', v: 1, exportedAt: new Date().toISOString(), characters: d.characters, activeId: d.activeId, templates: d.templates, settings: d.settings }, null, 2);
}

export function parseImport(text: string): { data: AppData } | { error: string } {
  let obj: { characters?: unknown; activeId?: string; templates?: Template[]; settings?: AppData['settings'] };
  try { obj = JSON.parse(text); }
  catch (e) { return { error: 'Invalid JSON — ' + (e instanceof Error ? e.message : 'could not parse') }; }
  if (!obj || typeof obj !== 'object' || !Array.isArray(obj.characters)) return { error: 'Not a DH Combat Helper backup: missing "characters" list' };
  const chars = obj.characters as Character[];
  const bad = chars.findIndex((c) => !c || typeof c.name !== 'string' || (c.weapons && !Array.isArray(c.weapons)));
  if (bad >= 0) return { error: 'Acolyte #' + (bad + 1) + ' has no name or a broken weapon list' };
  const d = migrate({ characters: chars, activeId: obj.activeId, templates: obj.templates || [], settings: obj.settings || {}, sessions: {} });
  d.characters.forEach((c) => { if (!c.id) c.id = uid('c'); c.weapons.forEach((w) => { if (!w.id) w.id = uid('w'); }); });
  if (!d.characters.find((c) => c.id === d.activeId)) d.activeId = d.characters[0] ? d.characters[0].id : null;
  return { data: d };
}

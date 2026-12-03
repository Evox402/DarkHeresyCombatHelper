import { UPGRADES } from '../rules/modifiers';
import { rangedCapable } from '../rules/compute';
import type { Weapon } from '../rules/types';
import type { Character } from './state';

export function cap(s: string): string { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

export function rofText(w: Weapon): string | null {
  if (!w.rof) return null;
  return (w.rof.single ? 'S' : '–') + '/' + (w.rof.semi || '–') + '/' + (w.rof.full || '–');
}

export function weaponLine(w: Weapon, mode: 'ranged' | 'melee' | 'list'): string {
  const parts: string[] = [];
  const ranged = mode === 'ranged' || (mode !== 'melee' && rangedCapable(w));
  if (w.unarmed) return '1d5−3+SB I · Primitive';
  if (ranged && w.range !== null && w.range !== undefined) parts.push(typeof w.range === 'number' ? w.range + ' m' : w.range);
  const rof = ranged ? rofText(w) : null;
  if (rof) parts.push(rof);
  if (!ranged || mode === 'list') {
    if (w.damage) parts.push(w.damage);
    if (w.pen !== undefined && w.pen !== null) parts.push('Pen ' + w.pen);
  }
  const q = (w.qualities || []).filter((x) => x !== 'Primitive' || !ranged);
  if (q.length) parts.push(q.join(', '));
  return parts.join(' · ');
}

export function glyphs(w: Weapon): string[] {
  const g: string[] = [];
  (w.upgrades || []).forEach((u) => { const o = UPGRADES.find((x) => x.id === u); if (o) g.push(o.label); });
  if (w.craft && w.craft !== 'common') g.push(cap(w.craft));
  if (w.classes) g.push(w.classes.map(cap).join('/') + (w.group ? ' (' + w.group + ')' : ''));
  return g;
}

export function charLine(c: Character | null): string {
  if (!c) return 'No acolyte yet — tap to create';
  const st = (['ws', 'bs', 'ag', 's'] as const).map((k) => k.charAt(0).toUpperCase() + k.slice(1) + ' ' + (typeof c[k] === 'number' ? c[k] : '—')).join(' · ');
  return st + ' · ' + c.weapons.length + ' wpn';
}

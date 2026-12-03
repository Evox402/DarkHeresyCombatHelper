import raw from './catalog.json';
import type { Craft, Weapon } from '../rules/types';

export const CATALOG = raw as unknown as Weapon[];

let counter = 0;
export function uid(prefix = 'id'): string {
  counter += 1;
  return prefix + '-' + Math.random().toString(36).slice(2, 9) + counter.toString(36);
}

export function fromCatalog(catalogId: string, extra?: Partial<Weapon> & { craft?: Craft }): Weapon {
  const c = CATALOG.find((w) => w.id === catalogId);
  if (!c) throw new Error('Unknown catalog weapon: ' + catalogId);
  const w: Weapon = JSON.parse(JSON.stringify(c));
  w.catalogId = c.id; w.id = uid('w'); w.upgrades = []; w.craft = 'common';
  return Object.assign(w, extra ?? {});
}

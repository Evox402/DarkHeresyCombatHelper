import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { DhDb, exportAll, importAll, loadAll, parseBackup, saveAll } from './db';
import { demoData } from './state';

let db: DhDb;
beforeEach(async () => { db = new DhDb('t-' + Math.random()); await db.open(); });

describe('db', () => {
  it('empty db loads null', async () => { expect(await loadAll(db)).toBeNull(); });

  it('save → load round-trips AppData incl. weapons, selection session', async () => {
    const d = demoData();
    d.sessions['c-kessra'] = { sel: { ranged: { 'fire.single': true }, melee: {}, defense: {} }, pins: { ranged: { 'fire.single': true }, melee: {}, defense: {} }, weapon: { ranged: 'w-lasgun' }, init: { ranged: true } };
    d.templates.push({ id: 't1', screen: 'ranged', name: 'Mine', sel: ['fire.single'] });
    await saveAll(d, db);
    expect(await db.weapons.count()).toBe(7);
    expect(await loadAll(db)).toEqual(d);
  });

  it('export → clear → import restores the same data', async () => {
    const d = demoData();
    d.templates.push({ id: 't1', screen: 'melee', name: 'Charge', sel: ['act.charge'] });
    await saveAll(d, db);
    const text = await exportAll(db);
    await saveAll({ ...d, characters: [], templates: [], activeId: null, sessions: {} }, db);
    expect(await db.characters.count()).toBe(0);
    const r = await importAll(text, db);
    expect('data' in r).toBe(true);
    const back = await loadAll(db);
    expect(back?.characters).toEqual(d.characters);
    expect(back?.templates).toEqual(d.templates);
    expect(back?.activeId).toBe(d.activeId);
  });

  it('rejects bad input and leaves data untouched', async () => {
    const d = demoData(); await saveAll(d, db);
    const good = JSON.parse(await exportAll(db));
    for (const bad of ['nope', '{}', JSON.stringify({ ...good, app: 'x' }), JSON.stringify({ ...good, version: 99 }), JSON.stringify({ ...good, weapons: 1 }), JSON.stringify({ ...good, characters: [{ id: 'a' }] })]) {
      const r = await importAll(bad, db);
      expect('error' in r).toBe(true);
    }
    expect((await loadAll(db))?.characters.length).toBe(1);
    expect('error' in parseBackup(JSON.stringify({ ...good, version: 99 }))).toBe(true);
  });
});

describe('parseBackup validation', () => {
  it('regenerates duplicate weapon ids and rejects orphan weapons / bad keepMode', async () => {
    const d = demoData(); await saveAll(d, db);
    const good = JSON.parse(await exportAll(db));
    const dup = { ...good, weapons: good.weapons.map((w: { id: string }) => ({ ...w, id: 'same' })) };
    const r = parseBackup(JSON.stringify(dup));
    expect('data' in r && new Set(r.data.characters[0].weapons.map((w) => w.id)).size).toBe(7);
    expect('error' in parseBackup(JSON.stringify({ ...good, weapons: [{ ...good.weapons[0], characterId: 'nope' }] }))).toBe(true);
    expect('error' in parseBackup(JSON.stringify({ ...good, keepMode: 'x' }))).toBe(true);
  });
});

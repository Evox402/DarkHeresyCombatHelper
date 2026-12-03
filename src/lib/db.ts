// Dexie (IndexedDB) persistence: flat tables per SPEC (characters, weapons, templates, settings),
// plus versioned JSON backup. AppData stays the in-memory shape; this file converts to/from tables.
import Dexie, { type Table } from 'dexie';
import { uid } from '../data/catalog';
import type { Weapon } from '../rules/types';
import { emptyData, migrate, type AppData, type Character, type Session, type Template } from './state';

export const BACKUP_APP = 'dh-combat-helper';
export const BACKUP_VERSION = 1;

export type CharacterRow = Omit<Character, 'weapons'>;
export type WeaponRow = Weapon & { characterId: string; pos?: number };
export interface SettingsRow {
  id: 'app';
  activeCharacterId: string | null;
  keepMode: AppData['settings']['keepMode'];
  collapsed: Record<string, boolean>;
  sessions: Record<string, Session>;
}

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  characters: CharacterRow[];
  weapons: WeaponRow[];
  templates: Template[];
  activeCharacterId?: string | null;
  keepMode?: AppData['settings']['keepMode'];
}

export class DhDb extends Dexie {
  characters!: Table<CharacterRow, string>;
  weapons!: Table<WeaponRow, string>;
  templates!: Table<Template, string>;
  settings!: Table<SettingsRow, string>;

  constructor(name = 'dh-combat-helper') {
    super(name);
    this.version(1).stores({
      characters: 'id',
      weapons: 'id, characterId',
      templates: 'id, screen',
      settings: 'id',
    });
  }
}

let shared: DhDb | null = null;
export function getDb(): DhDb { return (shared ??= new DhDb()); }

// ---------- pure conversions ----------
export function toRows(d: AppData): { characters: CharacterRow[]; weapons: WeaponRow[]; templates: Template[]; settings: SettingsRow } {
  const characters: CharacterRow[] = []; const weapons: WeaponRow[] = [];
  d.characters.forEach((c) => {
    const { weapons: ws, ...row } = c;
    characters.push(row);
    ws.forEach((w, pos) => weapons.push({ ...w, characterId: c.id, pos }));
  });
  return {
    characters, weapons, templates: d.templates,
    settings: { id: 'app', activeCharacterId: d.activeId, keepMode: d.settings.keepMode, collapsed: d.settings.collapsed, sessions: d.sessions },
  };
}

export function fromRows(characters: CharacterRow[], weapons: WeaponRow[], templates: Template[], settings?: SettingsRow): AppData {
  const d = emptyData();
  d.characters = characters.map((c) => ({
    ...c,
    weapons: weapons.filter((w) => w.characterId === c.id).sort((a, b) => (a.pos ?? 0) - (b.pos ?? 0))
      .map((w) => { const { characterId, pos, ...rest } = w; void characterId; void pos; return rest as Weapon; }),
  }));
  d.templates = templates;
  if (settings) {
    d.activeId = settings.activeCharacterId;
    d.settings = { keepMode: settings.keepMode, collapsed: settings.collapsed };
    d.sessions = settings.sessions;
  }
  return migrate(d);
}

// ---------- DB I/O ----------
export async function loadAll(db: DhDb = getDb()): Promise<AppData | null> {
  const [characters, weapons, templates, settings] = await Promise.all([
    db.characters.toArray(), db.weapons.toArray(), db.templates.toArray(), db.settings.get('app'),
  ]);
  if (!settings && characters.length === 0) return null;
  return fromRows(characters, weapons, templates, settings);
}

/** Replace every table with `d` in one transaction. */
export async function saveAll(d: AppData, db: DhDb = getDb()): Promise<void> {
  const r = toRows(d);
  await db.transaction('rw', db.characters, db.weapons, db.templates, db.settings, async () => {
    await Promise.all([db.characters.clear(), db.weapons.clear(), db.templates.clear(), db.settings.clear()]);
    await Promise.all([db.characters.bulkPut(r.characters), db.weapons.bulkPut(r.weapons), db.templates.bulkPut(r.templates), db.settings.put(r.settings)]);
  });
}

// ---------- backup ----------
export function toBackup(d: AppData): Backup {
  const r = toRows(d);
  return {
    app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(),
    characters: r.characters, weapons: r.weapons, templates: r.templates,
    activeCharacterId: d.activeId, keepMode: d.settings.keepMode,
  };
}

export function backupText(d: AppData): string { return JSON.stringify(toBackup(d), null, 2); }

/** Validate a backup file's text; returns the data it describes, or why it was rejected. */
export function parseBackup(text: string): { data: AppData } | { error: string } {
  let o: Partial<Backup>;
  try { o = JSON.parse(text); }
  catch (e) { return { error: 'Invalid JSON — ' + (e instanceof Error ? e.message : 'could not parse') }; }
  if (!o || typeof o !== 'object' || o.app !== BACKUP_APP) return { error: 'Not a DH Combat Helper backup (missing app marker)' };
  if (typeof o.version !== 'number') return { error: 'Backup has no version number' };
  if (o.version > BACKUP_VERSION) return { error: 'Backup is from a newer app version (v' + o.version + ') — update the app first' };
  if (!Array.isArray(o.characters) || !Array.isArray(o.weapons) || !Array.isArray(o.templates)) return { error: 'Backup is missing characters, weapons or templates' };
  const bad = o.characters.findIndex((c) => !c || typeof c.name !== 'string' || typeof c.id !== 'string');
  if (bad >= 0) return { error: 'Acolyte #' + (bad + 1) + ' has no name or id' };
  const ids = new Set(o.characters.map((c) => c.id));
  const badW = o.weapons.findIndex((w) => !w || typeof w.name !== 'string' || !ids.has(w.characterId));
  if (badW >= 0) return { error: 'Weapon #' + (badW + 1) + ' has no name or belongs to an unknown acolyte' };
  if (o.keepMode && !['smart', 'keep', 'clear'].includes(o.keepMode)) return { error: 'Unknown keep mode "' + String(o.keepMode) + '"' };
  const seen = new Set<string>();
  const weapons = o.weapons.map((w) => { const id = w.id && !seen.has(w.id) ? w.id : uid('w'); seen.add(id); return { ...w, id }; });
  const d = fromRows(o.characters, weapons, o.templates);
  if (o.activeCharacterId && d.characters.some((c) => c.id === o.activeCharacterId)) d.activeId = o.activeCharacterId;
  if (o.keepMode) d.settings.keepMode = o.keepMode;
  return { data: d };
}

export async function exportAll(db: DhDb = getDb()): Promise<string> {
  const d = (await loadAll(db)) ?? emptyData();
  return backupText(d);
}

/** Validate then replace all data in one transaction. Existing data is untouched on error. */
export async function importAll(text: string, db: DhDb = getDb()): Promise<{ data: AppData } | { error: string }> {
  const r = parseBackup(text);
  if ('error' in r) return r;
  await saveAll(r.data, db);
  return r;
}

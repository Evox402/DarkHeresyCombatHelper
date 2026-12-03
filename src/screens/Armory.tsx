import { useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { uid } from '../data/catalog';
import { cap, glyphs, weaponLine } from '../lib/format';
import { backupText, parseBackup } from '../lib/db';
import { charOf, emptyData, newCharacter, type AppData, type Character } from '../lib/state';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';
import { TALENTS, TRAINING } from '../rules/modifiers';
import type { DodgeLevel } from '../rules/types';


export type ArmoryTab = 'acolyte' | 'weapons' | 'data';
interface ArmoryProps { tab: ArmoryTab }

const TAB_ROUTE: Record<ArmoryTab, string> = { acolyte: '/armory', weapons: '/armory/weapons', data: '/settings' };
const TAB_LABEL: Record<ArmoryTab, string> = { acolyte: 'Acolyte', weapons: 'Weapons', data: 'Data' };
const LEVELS: [DodgeLevel, string][] = [['untrained', 'Untrained'], ['trained', 'Trained'], ['+10', '+10'], ['+20', '+20']];

export function Armory({ tab }: ArmoryProps) {
  const nav = useNavigate();
  const { data } = useStore();
  const { setSheet } = useUi();
  const c = charOf(data);
  return (
    <div className="flex h-full flex-col">
      <header className="dh-header">
        <button className="dh-hbtn" onClick={() => nav('/')} aria-label="Back to home"><Icon d="M15 5l-7 7 7 7" sw={2.2} />Home</button>
        <div className="min-w-0 flex-1">
          <h1 className="m-0 font-goth text-[26px] leading-none text-accent">Armory</h1>
          <p className="mt-[3px] mb-0 truncate font-mono text-[11px] text-muted">{c ? c.name : 'No acolyte'}</p>
        </div>
        <button className="dh-hbtn min-w-[60px]" onClick={() => setSheet('chars')} aria-label="Switch acolyte"><Icon name="user" />Switch</button>
      </header>
      <nav className="flex flex-none bg-header px-2">
        {(Object.keys(TAB_ROUTE) as ArmoryTab[]).map((k) => (
          <button key={k} className={'dh-tab ' + (tab === k ? 'on' : '')} aria-pressed={tab === k} onClick={() => nav(TAB_ROUTE[k], { replace: true })}>{TAB_LABEL[k]}</button>
        ))}
      </nav>
      <div className="dh-scroll flex flex-1 flex-col gap-[18px] overflow-y-auto px-3.5 pt-3.5 pb-7">
        {tab === 'acolyte' && <AcolyteTab />}
        {tab === 'weapons' && <WeaponsTab />}
        {tab === 'data' && <DataTab />}
      </div>
    </div>
  );
}

function NoChar({ title, text }: { title: string; text: string }) {
  const { mutate } = useStore();
  const nav = useNavigate();
  return (
    <div className="dh-card flex flex-col gap-2.5 border-accent p-4">
      <h2 className="m-0 font-goth text-[28px] text-accent">{title}</h2>
      <p className="m-0 text-base text-muted">{text}</p>
      <button className="dh-btn primary" onClick={() => { mutate((d) => { const n = newCharacter(); d.characters.push(n); d.activeId = n.id; return 'Acolyte created — name them below'; }); nav('/armory'); }}>Create acolyte</button>
    </div>
  );
}

function AcolyteTab() {
  const { data, mutate, showToast } = useStore();
  const nav = useNavigate();
  const [confirm, setConfirm] = useState(false);
  const c = charOf(data);
  if (!c) return <NoChar title="Create your acolyte" text="Each phone keeps its own acolytes. Stats are optional — they only add the target number." />;
  const upd = (fn: (ch: Character) => void) => mutate((d) => { const ch = charOf(d); if (ch) fn(ch); });
  const num = (k: 'ws' | 'bs' | 'ag' | 's') => (e: ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value; const n = v === '' ? null : Math.max(0, Math.min(99, parseInt(v, 10)));
    upd((ch) => { ch[k] = n === null || isNaN(n) ? null : n; });
  };
  const dodgeHelp = typeof c.ag === 'number'
    ? 'Dodge base: ' + (c.dodge === 'untrained' ? '½Ag = ' + Math.floor(c.ag / 2) : 'Ag ' + c.ag + (c.dodge === '+10' ? ' + 10 = ' + (c.ag + 10) : c.dodge === '+20' ? ' + 20 = ' + (c.ag + 20) : ''))
    : 'Untrained Dodge uses ½Ag (core p96)';
  const addNew = () => mutate((d) => { const n = newCharacter(); d.characters.push(n); d.activeId = n.id; return 'Acolyte created — name them below'; });
  return (
    <div className="flex flex-col gap-[18px]">
      <div>
        <label className="dh-label" htmlFor="ac-name">Name</label>
        <input key={c.id} id="ac-name" className="dh-input name" type="text" defaultValue={c.name} autoComplete="off" onChange={(e) => { const v = e.target.value; upd((ch) => { ch.name = v; }); }} />
      </div>
      <div>
        <span className="dh-label">Characteristics (optional)</span>
        <div className="grid grid-cols-4 gap-2">
          {([['ws', 'WS'], ['bs', 'BS'], ['ag', 'Ag'], ['s', 'S']] as const).map(([k, l]) => (
            <div key={k} className="flex flex-col gap-1">
              <label htmlFor={'st-' + k} className="text-center text-[15px] font-bold text-accent">{l}</label>
              <input key={c.id + k} id={'st-' + k} className="dh-input h-[52px] text-center !text-[22px] !text-gain" type="number" inputMode="numeric" min={0} max={99} placeholder="—" defaultValue={typeof c[k] === 'number' ? String(c[k]) : ''} onChange={num(k)} />
            </div>
          ))}
        </div>
      </div>
      <div>
        <span className="dh-label">Dodge skill</span>
        <div className="flex">{LEVELS.map(([k, l]) => <button key={k} className={'dh-seg ' + (c.dodge === k ? 'on' : '')} aria-pressed={c.dodge === k} onClick={() => upd((ch) => { ch.dodge = k; })}>{l}</button>)}</div>
        <p className="mt-1.5 mb-0 font-mono text-xs text-muted">{dodgeHelp}</p>
      </div>
      <div>
        <span className="dh-label">Weapon training</span>
        <div className="flex flex-col gap-2.5">
          {Object.keys(TRAINING).map((cl) => (
            <div key={cl} className="flex flex-col gap-1.5">
              <span className="text-[15px] font-bold tracking-[.06em] text-accent uppercase">{cap(cl)}</span>
              <div className="flex flex-wrap gap-1.5">
                {TRAINING[cl].map((gp) => {
                  const key = cl + '|' + gp; const universal = cl === 'melee' && gp === 'Primitive'; const on = universal || c.training.indexOf(key) >= 0;
                  return <button key={key} className={'dh-pill ' + (on ? 'on' : '')} aria-pressed={on} onClick={() => { if (universal) { showToast('Melee (Primitive) is universal'); return; } upd((ch) => { const i = ch.training.indexOf(key); if (i >= 0) ch.training.splice(i, 1); else ch.training.push(key); }); }}>{gp}</button>;
                })}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-1.5 mb-0 text-[13px] text-muted">Melee (Primitive) is known by everyone. Untrained = −20.</p>
      </div>
      <div>
        <span className="dh-label">Talents</span>
        <div className="flex flex-col gap-1.5">
          {TALENTS.map((t) => {
            const on = !!c.talents[t.id];
            return (
              <button key={t.id} className="dh-row" aria-pressed={on} onClick={() => upd((ch) => { ch.talents[t.id] = !ch.talents[t.id]; if (t.id === 'sharpshooter' && ch.talents.sharpshooter) ch.talents.deadeye = true; })}>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-lg font-bold text-text">{t.label}</span>
                  <span className="text-sm text-muted">{t.effect}</span>
                </span>
                <span className={'dh-switch ' + (on ? 'on' : '')} aria-hidden="true"><span className="dh-knob" /></span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex gap-2">
        <button className="dh-btn ghost flex-1" onClick={addNew}>+ New acolyte</button>
        <button className="dh-btn danger flex-1" onClick={() => {
          if (!confirm) { setConfirm(true); return; }
          setConfirm(false);
          mutate((d) => { const ch = charOf(d); if (!ch) return; d.characters = d.characters.filter((x) => x.id !== ch.id); delete d.sessions[ch.id]; d.activeId = d.characters[0] ? d.characters[0].id : null; return ch.name + ' deleted'; });
          nav('/armory', { replace: true });
        }}>{confirm ? 'Tap again to delete' : 'Delete acolyte'}</button>
      </div>
    </div>
  );
}

function WeaponsTab() {
  const { data, mutate } = useStore();
  const nav = useNavigate();
  const c = charOf(data);
  if (!c) return <NoChar title="No acolyte yet" text="Weapons belong to an acolyte. Create one first." />;
  const addCustom = () => {
    const id = uid('w');
    mutate((d) => { const ch = charOf(d); if (!ch) return; ch.weapons.push({ id, name: 'Custom weapon', classes: ['basic'], group: 'SP', range: 50, rof: { single: true, semi: null, full: null }, damage: '1d10+3 I', pen: '0', qualities: [], upgrades: [], craft: 'common', twoHanded: false }); if (!ch.defaultWeaponId) ch.defaultWeaponId = id; return 'Custom weapon added to the armory'; });
    nav('/armory/weapons/' + id);
  };
  return (
    <div className="flex flex-col gap-2.5">
      <div className="grid grid-cols-2 gap-2">
        <button className="dh-btn primary" onClick={() => nav('/armory/catalog')}>Add from catalog</button>
        <button className="dh-btn" onClick={addCustom}>Custom weapon</button>
      </div>
      {!c.weapons.length && (
        <div className="dh-card flex flex-col items-center gap-2 border-dashed px-4 py-[22px] text-center">
          <Icon name="armory" size={44} sw={1.7} className="text-accent" />
          <h2 className="m-0 font-goth text-[26px] text-accent">Requisition a weapon</h2>
          <p className="m-0 text-base text-muted">Pick one of the 62 core weapons or build your own. Until then you fight Unarmed.</p>
        </div>
      )}
      {c.weapons.map((w) => {
        const isDef = w.id === c.defaultWeaponId;
        return (
          <div key={w.id} className="dh-card flex items-stretch">
            <button aria-label={isDef ? 'Default weapon' : 'Make ' + w.name + ' the default'} aria-pressed={isDef} className="flex w-[52px] flex-none items-center justify-center border-0 border-r border-border bg-transparent text-accent" onClick={() => mutate((d) => { const ch = charOf(d); if (ch) ch.defaultWeaponId = w.id; })}>
              <Icon name="star" size={24} sw={1.8} fill={isDef ? '#c9a54e' : 'none'} />
            </button>
            <button onClick={() => nav('/armory/weapons/' + w.id)} className="flex min-w-0 flex-1 flex-col gap-[3px] border-0 bg-transparent px-3 py-2.5 text-left">
              <span className="text-[19px] font-bold text-text">{w.name}</span>
              <span className="font-mono text-xs leading-snug text-muted">{weaponLine(w, 'list')}</span>
              <span className="flex flex-wrap gap-1">{glyphs(w).map((g) => <span key={g} className="dh-glyph">{g}</span>)}</span>
            </button>
            <span className="flex flex-none items-center pr-2.5 text-sm font-bold text-accent uppercase">Edit</span>
          </div>
        );
      })}
    </div>
  );
}

function DataTab() {
  const { data, replace, showToast } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState<AppData | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const doImport = (src: string) => {
    const r = parseBackup(src);
    if ('error' in r) { setError(r.error); setPending(null); return; }
    setError(null); setPending(r.data);
  };
  const confirmImport = () => {
    if (!pending) return;
    replace(pending); setText('');
    const n = pending.characters.length, t = pending.templates.length;
    setPending(null);
    showToast('Imported ' + n + ' acolyte' + (n === 1 ? '' : 's') + ' and ' + t + ' template' + (t === 1 ? '' : 's'));
  };
  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => doImport(String(rd.result || ''));
    rd.onerror = () => setError('Could not read the file');
    rd.readAsText(f);
    e.target.value = '';
  };
  const copy = () => {
    try { navigator.clipboard.writeText(backupText(data)).then(() => showToast('Backup copied — paste it somewhere safe'), () => showToast('Copy blocked — select the text and copy it')); }
    catch { showToast('Copy blocked — select the text and copy it'); }
  };
  return (
    <div className="flex flex-col gap-4">
      <div className="dh-card flex flex-col gap-2.5 p-3.5">
        <h2 className="m-0 font-goth text-2xl text-accent">Export</h2>
        <p className="m-0 text-[15px] text-muted">All acolytes, weapons and templates as one JSON backup.</p>
        <button className="dh-btn" onClick={() => setOpen(!open)}>{open ? 'Hide JSON' : 'Show export JSON'}</button>
        {open && (<>
          <textarea className="dh-textarea min-h-[150px]" readOnly aria-label="Exported JSON" value={backupText(data)} />
          <button className="dh-btn primary" onClick={copy}>Copy JSON</button>
        </>)}
      </div>
      <div className="dh-card flex flex-col gap-2.5 p-3.5">
        <h2 className="m-0 font-goth text-2xl text-accent">Import</h2>
        <p className="m-0 text-[15px] text-muted">Replaces everything on this device.</p>
        <button className="dh-btn" onClick={() => fileRef.current?.click()}>Choose backup file</button>
        <input ref={fileRef} type="file" accept="application/json,.json" onChange={onFile} className="sr-only" aria-label="Backup file" />
        <label className="dh-label mt-1 mb-0" htmlFor="paste">…or paste JSON</label>
        <textarea id="paste" className="dh-textarea" value={text} onChange={(e) => { setText(e.target.value); setError(null); }} placeholder='{ "characters": [ … ] }' />
        <button className="dh-btn primary" onClick={() => doImport(text)}>Import pasted JSON</button>
        {pending && (
          <div role="alertdialog" aria-label="Confirm import" className="flex flex-col gap-2.5 rounded-[3px] border border-accent bg-[#1e1608] p-3">
            <strong className="text-[17px] text-accent">Replace all data?</strong>
            <span className="text-[15px] text-text">
              This device's {data.characters.length} acolyte{data.characters.length === 1 ? '' : 's'} and {data.templates.length} template{data.templates.length === 1 ? '' : 's'} will
              be replaced by {pending.characters.length} acolyte{pending.characters.length === 1 ? '' : 's'} and {pending.templates.length} template{pending.templates.length === 1 ? '' : 's'} from the backup.
            </span>
            <div className="flex gap-2.5">
              <button className="dh-btn" onClick={() => setPending(null)}>Cancel</button>
              <button className="dh-btn danger" onClick={confirmImport}>Replace</button>
            </div>
          </div>
        )}
        {error && (
          <div role="alert" className="flex gap-2.5 rounded-[3px] border border-loss bg-[#1e0c0a] p-3">
            <Icon name="skull" className="flex-none text-loss" />
            <div className="flex flex-col gap-[3px]">
              <strong className="text-[17px] text-loss">Import failed — data unchanged</strong>
              <span className="font-mono text-[13px] text-text">{error}</span>
            </div>
          </div>
        )}
      </div>
      <div className="dh-card flex flex-col gap-2.5 border-[#6b2620] p-3.5">
        <h2 className="m-0 font-goth text-2xl text-loss">Purge the vault</h2>
        <p className="m-0 text-[15px] text-muted">Delete every acolyte, weapon and template on this device.</p>
        <button className="dh-btn danger" onClick={() => {
          if (!confirm) { setConfirm(true); return; }
          setConfirm(false); replace(emptyData()); showToast('Vault purged — all data deleted'); nav('/');
        }}>{confirm ? 'Tap again — this cannot be undone' : 'Reset all data'}</button>
      </div>
      <button onClick={() => nav('/about')} className="min-h-11 border-0 bg-transparent text-base font-semibold text-accent underline">Icon &amp; font credits</button>
    </div>
  );
}

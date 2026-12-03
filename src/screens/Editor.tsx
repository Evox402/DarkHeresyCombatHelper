import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Header } from '../components/Header';
import { cap } from '../lib/format';
import { charOf } from '../lib/state';
import { useStore } from '../lib/store';
import { QUALITIES, TRAINING, UPGRADES } from '../rules/modifiers';
import type { Craft, Weapon, WeaponClass } from '../rules/types';

const CLASSES: WeaponClass[] = ['pistol', 'basic', 'heavy', 'thrown', 'melee'];
const CRAFTS: Craft[] = ['poor', 'common', 'good', 'best'];

export function Editor() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data, mutate } = useStore();
  const [confirm, setConfirm] = useState(false);
  const c = charOf(data);
  const w = c && c.weapons.find((x) => x.id === id);
  if (!c || !w) return <Navigate to="/armory/weapons" replace />;

  const upd = (fn: (x: Weapon) => void) => mutate((d) => { const ch = charOf(d); const x = ch && ch.weapons.find((y) => y.id === id); if (x) fn(x); });
  const cl = w.classes[0];
  const ranged = cl !== 'melee';
  const legalUps = UPGRADES.filter((u) => (u.classes as readonly string[]).some((k) => (w.classes as string[]).indexOf(k) >= 0));
  const qset = QUALITIES.slice(); (w.qualities || []).forEach((q) => { if (qset.indexOf(q) < 0) qset.push(q); });
  const numOrNull = (v: string) => { const n = parseInt(v, 10); return isNaN(n) || n <= 0 ? null : n; };
  const isDef = c.defaultWeaponId === w.id;
  const toggleIn = (arr: string[], v: string) => { const i = arr.indexOf(v); if (i >= 0) arr.splice(i, 1); else arr.push(v); };

  return (
    <div className="flex h-full flex-col">
      <Header title={w.name || 'Weapon'} backLabel="Done" backTo="/armory/weapons">
        <button className="dh-hbtn min-w-[60px]" aria-pressed={isDef} aria-label={isDef ? 'Default weapon' : 'Make default weapon'} onClick={() => mutate((d) => { const ch = charOf(d); if (ch) ch.defaultWeaponId = w.id; })}>
          <Icon name="star" sw={1.8} fill={isDef ? '#c9a54e' : 'none'} />Default
        </button>
      </Header>
      <div className="dh-scroll flex flex-1 flex-col gap-4 overflow-y-auto px-3.5 pt-3.5 pb-7">
        <div><label className="dh-label" htmlFor="w-name">Name</label>
          <input key={w.id} id="w-name" className="dh-input name" type="text" defaultValue={w.name} onChange={(e) => { const v = e.target.value; upd((x) => { x.name = v; }); }} /></div>
        <div>
          <span className="dh-label">Class</span>
          <div className="flex">{CLASSES.map((k) => (
            <button key={k} className={'dh-seg text-[15px] ' + (cl === k ? 'on' : '')} aria-pressed={cl === k} onClick={() => upd((x) => {
              x.classes = [k];
              if (k === 'melee') { x.range = null; x.rof = null; }
              else { if (x.range === null || x.range === undefined) x.range = k === 'thrown' ? 'SB×3' : 30; if (!x.rof) x.rof = { single: true, semi: null, full: null }; }
              if (TRAINING[k].indexOf(x.group) < 0) x.group = TRAINING[k][0];
              x.upgrades = (x.upgrades || []).filter((u) => { const o = UPGRADES.find((y) => y.id === u); return !!o && (o.classes as readonly string[]).indexOf(k) >= 0; });
            })}>{cap(k)}</button>
          ))}</div>
        </div>
        <div>
          <span className="dh-label">Training group</span>
          <div className="flex flex-wrap gap-1.5">{(TRAINING[cl] || []).map((gp) => <button key={gp} className={'dh-pill ' + (w.group === gp ? 'on' : '')} aria-pressed={w.group === gp} onClick={() => upd((x) => { x.group = gp; })}>{gp}</button>)}</div>
        </div>
        {ranged && (
          <div className="flex flex-col gap-4">
            <div><label className="dh-label" htmlFor="w-range">Range (m, or SB×3 for thrown)</label>
              <input key={w.id + 'r'} id="w-range" className="dh-input" type="text" inputMode="numeric" defaultValue={w.range === null || w.range === undefined ? '' : String(w.range)}
                onChange={(e) => { const v = e.target.value.trim(); upd((x) => { x.range = /^\d+(\.\d+)?$/.test(v) ? parseFloat(v) : v || null; }); }} /></div>
            <div>
              <span className="dh-label">Rate of fire</span>
              <div className="grid grid-cols-3 items-end gap-2">
                <button className={'dh-pill h-[46px] ' + (w.rof && w.rof.single ? 'on' : '')} aria-pressed={!!(w.rof && w.rof.single)} onClick={() => upd((x) => { x.rof = x.rof || { single: false, semi: null, full: null }; x.rof.single = !x.rof.single; })}>Single</button>
                <div><label htmlFor="w-semi" className="mb-1 block text-[13px] text-muted">Semi (blank = –)</label>
                  <input key={w.id + 's'} id="w-semi" className="dh-input" type="number" inputMode="numeric" min={0} placeholder="–" defaultValue={w.rof && w.rof.semi ? String(w.rof.semi) : ''} onChange={(e) => { const v = numOrNull(e.target.value); upd((x) => { x.rof = x.rof || { single: false, semi: null, full: null }; x.rof.semi = v; }); }} /></div>
                <div><label htmlFor="w-full" className="mb-1 block text-[13px] text-muted">Full (blank = –)</label>
                  <input key={w.id + 'f'} id="w-full" className="dh-input" type="number" inputMode="numeric" min={0} placeholder="–" defaultValue={w.rof && w.rof.full ? String(w.rof.full) : ''} onChange={(e) => { const v = numOrNull(e.target.value); upd((x) => { x.rof = x.rof || { single: false, semi: null, full: null }; x.rof.full = v; }); }} /></div>
              </div>
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2">
          <div><label className="dh-label" htmlFor="w-dmg">Damage</label><input key={w.id + 'd'} id="w-dmg" className="dh-input" type="text" defaultValue={w.damage || ''} onChange={(e) => { const v = e.target.value; upd((x) => { x.damage = v; }); }} /></div>
          <div><label className="dh-label" htmlFor="w-pen">Pen</label><input key={w.id + 'p'} id="w-pen" className="dh-input" type="text" defaultValue={w.pen ?? ''} onChange={(e) => { const v = e.target.value; upd((x) => { x.pen = v; }); }} /></div>
        </div>
        <div>
          <span className="dh-label">Craftsmanship</span>
          <div className="flex">{CRAFTS.map((k) => <button key={k} className={'dh-seg ' + (w.craft === k ? 'on' : '')} aria-pressed={w.craft === k} onClick={() => upd((x) => { x.craft = k; })}>{cap(k)}</button>)}</div>
          <p className="mt-1.5 mb-0 font-mono text-xs text-muted">Melee: Poor −10 · Good +5 · Best +10</p>
        </div>
        <div>
          <span className="dh-label">Upgrades (legal for this class)</span>
          {legalUps.length ? (
            <div className="flex flex-wrap gap-1.5">{legalUps.map((o) => { const on = (w.upgrades || []).indexOf(o.id) >= 0; return <button key={o.id} className={'dh-pill ' + (on ? 'on' : '')} aria-pressed={on} onClick={() => upd((x) => toggleIn(x.upgrades, o.id))}>{o.label}</button>; })}</div>
          ) : <p className="m-0 text-[15px] text-muted">No upgrades apply to this class.</p>}
        </div>
        <div>
          <span className="dh-label">Qualities</span>
          <div className="flex flex-wrap gap-1.5">{qset.map((q) => { const on = (w.qualities || []).indexOf(q) >= 0; return <button key={q} className={'dh-pill min-h-10 text-[15px] ' + (on ? 'on' : '')} aria-pressed={on} onClick={() => upd((x) => toggleIn(x.qualities, q))}>{q}</button>; })}</div>
        </div>
        <button className="dh-btn danger" onClick={() => {
          if (!confirm) { setConfirm(true); return; }
          mutate((d) => { const ch = charOf(d); if (!ch) return; ch.weapons = ch.weapons.filter((x) => x.id !== id); if (ch.defaultWeaponId === id) ch.defaultWeaponId = ch.weapons[0] ? ch.weapons[0].id : null; return 'Weapon removed'; });
          nav('/armory/weapons', { replace: true });
        }}>{confirm ? 'Tap again to remove' : 'Remove weapon'}</button>
      </div>
    </div>
  );
}

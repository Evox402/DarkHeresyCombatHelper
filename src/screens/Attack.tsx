import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Icon, iconPath } from '../components/Icon';
import { groupSubtotal, rangeBands, signed } from '../rules/compute';
import { SCREENS, TILE_INDEX } from '../rules/modifiers';
import type { Screen, Tile } from '../rules/types';
import { glyphs, weaponLine } from '../lib/format';
import {
  charOf, computeFor, enter, newCharacter, nextAttack, pickWeapon, pinTile, profileOf,
  resetScreen, sessRead, toggleTile, weaponOf, weaponOptions, type KeepMode,
} from '../lib/state';
import { buzz, useStore } from '../lib/store';
import { useUi } from '../lib/ui';


const SCREEN_IDS: Screen[] = ['ranged', 'melee', 'defense'];
const cls = (v: number) => (v > 0 ? 'gain' : v < 0 ? 'loss' : 'zero');
const KEEP_LABEL: Record<KeepMode, string> = { smart: 'Smart', keep: 'Keep', clear: 'Clear' };
const KEEP_ICON: Record<KeepMode, string> = { smart: 'keepSmart', keep: 'keepAll', clear: 'clearAll' };
const KEEP_HINT: Record<KeepMode, string> = { smart: 'keeps scene', keep: 'keeps all', clear: 'clears all' };
const KEEP_MSG: Record<KeepMode, string> = {
  smart: 'Smart: Next attack clears action tiles, keeps the scene',
  keep: 'Keep all: Next attack keeps every tile',
  clear: 'Clear all: Next attack clears everything but pins',
};

export function Attack() {
  const { screen: param } = useParams();
  const screen = (SCREEN_IDS.includes(param as Screen) ? param : 'ranged') as Screen;
  const nav = useNavigate();
  const { data, mutate, showToast, firePurge } = useStore();
  const { setSheet } = useUi();
  const [flash, setFlash] = useState<string | null>(null);
  const [flick, setFlick] = useState<string | null>(null);
  const longPress = useRef<number>(0);
  const lpId = useRef<string | null>(null);
  const prevKey = useRef<string | null>(null);

  useEffect(() => { mutate((d) => { enter(d, screen); }); }, [screen, mutate]);

  const p = profileOf(data), s = sessRead(data);
  const sel = s.sel[screen] || {}, pins = s.pins[screen] || {};
  const w = weaponOf(screen, p, s);
  const r = computeFor(data, screen);
  const bands = screen === 'ranged' ? rangeBands(w, p) : {};
  const collapsed = data.settings.collapsed || {};
  const keep = data.settings.keepMode || 'smart';
  const def = SCREENS[screen];

  // flicker the total when it changes while staying on the same screen
  const key = screen + '|' + r.total + '|' + (r.special ? r.special.kind : '');
  useEffect(() => {
    const was = prevKey.current;
    prevKey.current = key;
    if (!was || was === key || was.split('|')[0] !== screen) return;
    const end = Date.now() + 300;
    const iv = window.setInterval(() => {
      if (Date.now() > end) { window.clearInterval(iv); setFlick(null); return; }
      setFlick((Math.random() < 0.5 ? '+' : '−') + Math.floor(Math.random() * 60));
    }, 45);
    return () => window.clearInterval(iv);
  }, [key, screen]);

  const onToggle = useCallback((id: string) => {
    const rr = computeFor(data, screen);
    const tl = TILE_INDEX[screen][id];
    if (rr.disabled[id]) { showToast(tl.label + ' — ' + rr.disabled[id].reason); buzz(20); return; }
    if (screen === 'defense' && id === 'dmod.guarded' && (sessRead(data).sel.melee || {})['act.guarded']) { showToast('Used Guarded is set by your Guarded Attack'); return; }
    buzz();
    mutate((d) => toggleTile(d, screen, id));
  }, [data, screen, mutate, showToast]);

  const onPin = useCallback((id: string) => {
    const rr = computeFor(data, screen);
    if (rr.disabled[id]) { showToast(TILE_INDEX[screen][id].label + ' — ' + rr.disabled[id].reason); return; }
    buzz(25);
    mutate((d) => pinTile(d, screen, id));
  }, [data, screen, mutate, showToast]);

  const chipGo = (tileId: string | null) => {
    if (!tileId) return;
    const groupId = TILE_INDEX[screen][tileId].group;
    const k = screen + ':' + groupId;
    if (collapsed[k]) mutate((d) => { delete d.settings.collapsed[k]; });
    setFlash(tileId);
    window.setTimeout(() => setFlash(null), 900);
    window.setTimeout(() => document.getElementById('tile-' + tileId)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 40);
  };

  const weapons = weaponOptions(screen, p);
  const wChips = r.chips.filter((c) => c.group === 'weapon');
  const wSum = wChips.reduce((a, c) => a + c.value, 0);
  const noWeapons = !(p.weapons || []).length;
  const statLabel = screen === 'ranged' ? 'BS' : screen === 'melee' ? 'WS' : sel['def.parry'] ? 'WS' : 'Ag';
  const defenseBase: Record<string, string> = {};
  if (screen === 'defense') {
    const lvl = p.dodge || 'untrained';
    defenseBase['def.dodge'] = typeof p.ag === 'number'
      ? (lvl === 'untrained' ? 'Untrained · ½Ag ' + Math.floor(p.ag / 2) : 'Ag ' + p.ag + (lvl === '+10' ? ' +10' : lvl === '+20' ? ' +20' : ''))
      : (lvl === 'untrained' ? 'Untrained · ½Ag' : 'Trained · Ag');
    defenseBase['def.parry'] = typeof p.ws === 'number' ? 'WS ' + p.ws : 'WS';
  }

  const renderTile = (tl: Tile, big: boolean) => {
    const v = r.values[tl.id]; const on = !!r.active[tl.id]; const off = !!r.disabled[tl.id];
    const valueText = big ? '' : v.value === null ? 'AUTO' : signed(v.value);
    const band = big ? defenseBase[tl.id] : bands[tl.id] || '';
    const note = v.note ? '✦ ' + v.note : '';
    const klass = ['dh-tile', on ? 'on' : '', on && v.value !== null && v.value < 0 ? 'neg' : '', off ? 'off' : '', big ? 'big' : '', flash === tl.id ? 'flash' : ''].join(' ');
    return (
      <button key={tl.id} id={'tile-' + tl.id} className={klass} aria-pressed={on}
        aria-label={tl.label + ' ' + (valueText || band) + (off ? ', unavailable: ' + r.disabled[tl.id].reason : '') + (pins[tl.id] ? ', pinned' : '')}
        onClick={() => { if (lpId.current === tl.id) { lpId.current = null; return; } onToggle(tl.id); }}
        onPointerDown={() => { lpId.current = null; window.clearTimeout(longPress.current); longPress.current = window.setTimeout(() => { lpId.current = tl.id; onPin(tl.id); }, 480); }}
        onPointerUp={() => window.clearTimeout(longPress.current)} onPointerLeave={() => window.clearTimeout(longPress.current)}
        onPointerCancel={() => window.clearTimeout(longPress.current)} onContextMenu={(e) => e.preventDefault()}>
        <span className="flex items-start justify-between gap-1">
          <Icon name={tl.icon} size={big ? 40 : 28} className="ic" />
          {valueText && <span className={'dh-badge ' + (v.value === null ? 'gain' : cls(v.value))}>{valueText}</span>}
        </span>
        <span className={'leading-[1.05] font-bold ' + (big ? 'text-2xl' : 'text-base')}>{tl.label}</span>
        {band && <span className="font-mono text-xs text-accent">{band}</span>}
        {note && <span className="font-mono text-[11px] text-accent">{note}</span>}
        {pins[tl.id] && <Icon name="lock" size={14} sw={2.4} label="Pinned" className="absolute right-1.5 bottom-1.5 text-accent" />}
      </button>
    );
  };

  const totalText = flick ?? signed(r.total);
  let targetMain = '', targetText = '', targetCls = 'gain';
  if (r.base && r.target !== null) {
    const tn = r.target;
    targetMain = tn <= 0 ? '0' : '≤ ' + tn;
    targetCls = tn <= 0 ? 'loss' : 'gain';
    targetText = r.base.label + ' ' + r.base.value + ' ' + signed(r.total) + (tn <= 0 ? ' → auto-fail' : ' → roll ≤ ' + tn);
  }
  const specialCls = r.special ? (r.special.kind === 'autohit' ? 'gain' : r.special.kind === 'flame' ? 'zero' : 'loss') : '';

  return (
    <div className="flex h-full flex-col">
      <header className="relative z-[5] flex h-[60px] flex-none items-center gap-0.5 border-b border-border bg-header p-1.5">
        <button className="dh-hbtn" onClick={() => nav('/')} aria-label="Back to home"><Icon d="M15 5l-7 7 7 7" sw={2.2} />Home</button>
        <div className="min-w-0 flex-1 pl-0.5">
          <h1 className="m-0 font-goth text-2xl leading-none whitespace-nowrap text-accent">{def.title}</h1>
          <p className="mt-[3px] mb-0 truncate font-mono text-[11px] text-muted">{p.name + (w && !w.unarmed ? ' · ' + w.name : '')}</p>
        </div>
        <button className="dh-hbtn" onClick={() => setSheet('tpl')} aria-label="Templates"><Icon name="list" />Preset</button>
        <button className="dh-hbtn min-w-14" aria-label={'Keep mode: ' + KEEP_LABEL[keep]} onClick={() => {
          const order: KeepMode[] = ['smart', 'keep', 'clear'];
          const m = order[(order.indexOf(keep) + 1) % 3];
          mutate((d) => { d.settings.keepMode = m; return KEEP_MSG[m]; });
        }}><Icon name={KEEP_ICON[keep]} />{KEEP_LABEL[keep]}</button>
        <button className="dh-hbtn" aria-label="Reset all tiles" onClick={() => { buzz(15); mutate((d) => { resetScreen(d, screen); return 'Reset — all tiles and pins cleared'; }); firePurge(); }}><Icon name="reset" />Reset</button>
      </header>

      <div className="dh-scroll relative flex-1 overflow-x-hidden overflow-y-auto">
        <section aria-label="Weapon" className="pt-2.5 pb-1.5">
          <div className="flex items-center justify-between px-3 pb-1.5">
            <span className="dh-label m-0">{screen === 'defense' ? 'Parry weapon' : 'Weapon'}</span>
            <span className={'font-mono text-[13px] ' + cls(wSum)}>{wChips.length ? 'weapon mods ' + signed(wSum) : ''}</span>
          </div>
          <div className="dh-scroll flex gap-2 overflow-x-auto px-3 pb-0.5">
            {weapons.map((o) => {
              const on = !!w && o.id === w.id;
              return (
                <button key={o.id} className={'dh-wcard ' + (on ? 'on' : '')} aria-pressed={on} onClick={() => { buzz(); mutate((d) => pickWeapon(d, screen, o.id)); }}>
                  <span className="flex items-center gap-1.5">
                    {o.id === p.defaultWeaponId && <Icon name="star" size={14} fill="#c9a54e" label="Default weapon" />}
                    <span className="truncate text-[17px] font-bold whitespace-nowrap text-text">{o.name}</span>
                  </span>
                  <span className="font-mono text-xs leading-tight text-muted">{weaponLine(o, screen === 'ranged' ? 'ranged' : 'melee')}</span>
                  <span className="flex flex-wrap gap-1">{glyphs(o).slice(0, 3).map((g) => <span key={g} className="dh-glyph">{g}</span>)}</span>
                </button>
              );
            })}
            {screen === 'ranged' && !weapons.length && (
              <button className="dh-wcard on" aria-pressed="true">
                <span className="text-[17px] font-bold text-text">Unarmed · generic</span>
                <span className="font-mono text-xs text-muted">No ranged weapon — all fire modes, no weapon mods</span>
              </button>
            )}
            {noWeapons && (
              <button className="dh-wcard w-[150px] items-center justify-center border-dashed border-accent text-accent" onClick={() => {
                if (charOf(data)) nav('/armory/catalog');
                else { mutate((d) => { const n = newCharacter(); d.characters.push(n); d.activeId = n.id; }); nav('/armory'); }
              }}>
                <Icon d="M12 5v14 M5 12h14" />
                <span className="text-center text-[15px] font-bold">Requisition a weapon</span>
              </button>
            )}
          </div>
        </section>

        {def.groups.map((g) => {
          const k = screen + ':' + g.id; const open = !collapsed[k];
          const tiles = g.tiles.filter((tl) => !r.hidden[tl.id]);
          const plain = tiles.filter((t) => !t.row), sized = tiles.filter((t) => t.row);
          const sub = groupSubtotal(g.id, r);
          const anyOn = g.tiles.some((tl) => r.active[tl.id] && !r.disabled[tl.id]);
          return (
            <section key={g.id} className="mt-1">
              <button className="dh-ghead" aria-expanded={open} onClick={() => mutate((d) => { if (d.settings.collapsed[k]) delete d.settings.collapsed[k]; else d.settings.collapsed[k] = true; })}>
                <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="#7a1d16" /><circle cx="10" cy="10" r="5" fill="none" stroke="#b8453a" strokeWidth="1.3" /><path d="M10 6v8 M6 10h8" stroke="#d7a094" strokeWidth="1.2" /></svg>
                <span className="flex-1 text-base font-bold tracking-[.1em] uppercase">{g.title}</span>
                <span className={'font-mono text-base ' + (anyOn ? cls(sub) : 'zero')}>{anyOn ? signed(sub) : '·'}</span>
                <Icon d="M6 9l6 6 6-6" size={18} sw={2.2} className={'dh-chev ' + (open ? '' : 'shut')} />
              </button>
              {open && (
                <div className="flex flex-col gap-2 px-3 pt-2 pb-1.5">
                  {g.hint && <p className="m-0 text-sm text-muted italic">{g.hint}</p>}
                  {plain.length > 0 && <div className={'grid gap-2 ' + (g.big ? 'grid-cols-2' : 'grid-cols-3')}>{plain.map((tl) => renderTile(tl, !!g.big))}</div>}
                  {sized.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      <span className="dh-label mt-0.5 mb-0">{sized[0].row}</span>
                      <div className="grid grid-cols-3 gap-2">{sized.map((tl) => renderTile(tl, false))}</div>
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
        <p className="mx-3 mt-2.5 mb-[18px] text-center text-[13px] text-muted">Tap to toggle · long-press to pin (survives Next attack) · tap a group header to fold it</p>
      </div>

      <div className="dh-bar relative z-[6] flex flex-none flex-col gap-2 border-t-2 border-accent bg-linear-to-b from-[#16130a] to-[#0b0c08] px-3 pt-2.5 pb-3">
        <span className="dh-rivet top-[5px] left-[5px]" /><span className="dh-rivet top-[5px] right-[5px]" />
        {!r.special ? (
          <div className="flex min-h-[72px] items-end gap-2.5" aria-live="polite">
            <div className="flex min-w-[150px] flex-col gap-0.5">
              <span className="font-mono text-[11px] tracking-[.14em] text-muted">TOTAL MODIFIER</span>
              <span className={'dh-total ' + cls(r.total) + (flick ? ' flick' : '')}>{totalText}</span>
              {r.capped && <span className="font-mono text-xs text-accent">{'capped at ±60 (raw ' + signed(r.raw) + ')'}</span>}
            </div>
            <div className="flex min-w-0 flex-1 flex-col items-end gap-0.5 pb-1">
              {r.base ? (
                <>
                  <span className="font-mono text-[11px] tracking-[.14em] text-muted">TARGET NUMBER</span>
                  <span className={'font-mono text-[30px] leading-none ' + targetCls}>{targetMain}</span>
                  <span className="text-right font-mono text-[13px] text-accent">{targetText}</span>
                </>
              ) : (
                <span className="text-right text-sm leading-tight text-muted">{'Enter ' + statLabel + ' in the Armory to see your target number'}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex min-h-[72px] flex-col justify-center gap-1" aria-live="polite">
            <span className={'dh-special ' + specialCls}>{r.special.text}</span>
            <span className="text-base text-text">{r.special.sub}</span>
          </div>
        )}
        <div className="dh-scroll flex min-h-[34px] gap-1.5 overflow-x-auto">
          {r.chips.map((c) => (
            <button key={c.id} className={'dh-chip ' + cls(c.value)} onClick={() => chipGo(c.tileId)} aria-label={c.label + ' ' + signed(c.value) + (c.tileId ? ', show tile' : '')}>
              <Icon d={iconPath(c.icon)} size={16} className="text-accent" />
              <span className="text-text">{c.label + (c.note ? ' (' + c.note + ')' : '')}</span>
              <span className={'font-mono ' + cls(c.value)}>{signed(c.value)}</span>
            </button>
          ))}
          {!r.chips.length && <span className="self-center font-mono text-[13px] text-muted">No modifiers active</span>}
        </div>
        <button className="dh-btn primary min-h-[52px] text-[19px]" onClick={() => { buzz(15); mutate((d) => { nextAttack(d, screen); }); firePurge(); }}>
          <Icon name="next" sw={2.2} />Next attack
          <span className="font-mono text-xs font-normal tracking-normal opacity-80">{'· ' + KEEP_HINT[keep]}</span>
        </button>
      </div>
    </div>
  );
}

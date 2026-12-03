import { useState } from 'react';
import { Icon, iconPath } from './Icon';
import { Sheet } from './Sheet';
import { applyTemplate, sessOf, tileLabel, type Template } from '../lib/state';
import { useStore } from '../lib/store';
import { uid } from '../data/catalog';
import { PRESETS, SCREENS } from '../rules/modifiers';
import type { Screen } from '../rules/types';

interface TemplatesSheetProps { screen: Screen; onClose: () => void }

export function TemplatesSheet({ screen, onClose }: TemplatesSheetProps) {
  const { data, mutate } = useStore();
  const [name, setName] = useState('');
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const names = (ids: string[]) => ids.map((id) => tileLabel(screen, id)).join(' · ') || 'empty';
  const saved = data.templates.filter((t) => t.screen === screen);
  const apply = (ids: string[], n: string) => { mutate((d) => applyTemplate(d, screen, ids, n)); onClose(); };
  const save = () => {
    mutate((d) => {
      const s = sessOf(d);
      const ids = Object.keys(s.sel[screen]).filter((k) => s.sel[screen][k]);
      const n = name.trim() || 'My preset ' + (d.templates.filter((t) => t.screen === screen).length + 1);
      const t: Template = { id: uid('t'), screen, name: n, sel: ids };
      d.templates.push(t);
      return 'Saved template “' + n + '”';
    });
    setName('');
  };
  return (
    <Sheet title={'Templates · ' + SCREENS[screen].title} label="Templates" onClose={onClose} rivets>
      <div className="flex items-end gap-2">
        <div className="flex-1"><label className="dh-label" htmlFor="tpl-name">Save current selection as</label>
          <input id="tpl-name" className="dh-input name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sniper nest" /></div>
        <button className="dh-btn primary h-[46px] min-h-[46px]" onClick={save}>Save</button>
      </div>
      <span className="dh-label mt-1 mb-0">Saved</span>
      {!saved.length && <p className="m-0 text-[15px] text-muted">Nothing saved for this screen yet.</p>}
      {saved.map((t) => (
        <div key={t.id} className="dh-card flex items-center gap-1 p-1">
          {renameId !== t.id ? (<>
            <button onClick={() => apply(t.sel, t.name)} className="flex min-h-[52px] min-w-0 flex-1 flex-col gap-0.5 border-0 bg-transparent px-2 py-1 text-left">
              <span className="text-lg font-bold text-text">{t.name}</span>
              <span className="text-[13px] text-muted">{names(t.sel)}</span>
            </button>
            <button className="dh-hbtn" aria-label={'Rename ' + t.name} onClick={() => { setRenameId(t.id); setRenameText(t.name); }}><Icon name="edit" size={20} />Rename</button>
            <button className="dh-hbtn text-loss" aria-label={'Delete ' + t.name} onClick={() => mutate((d) => { d.templates = d.templates.filter((y) => y.id !== t.id); return 'Deleted “' + t.name + '”'; })}><Icon name="trash" size={20} />Delete</button>
          </>) : (<>
            <input className="dh-input name flex-1 !text-lg" type="text" value={renameText} onChange={(e) => setRenameText(e.target.value)} aria-label="New name" />
            <button className="dh-btn primary min-h-[46px]" onClick={() => { mutate((d) => { const x = d.templates.find((y) => y.id === t.id); if (x) x.name = renameText.trim() || x.name; }); setRenameId(null); }}>OK</button>
          </>)}
        </div>
      ))}
      <span className="dh-label mt-1 mb-0">Shipped presets</span>
      {PRESETS[screen].map((p) => (
        <button key={p.name} className="dh-row" onClick={() => apply(p.sel, p.name)}>
          <Icon d={iconPath(p.icon)} className="text-accent" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-lg font-bold text-text">{p.name}</span>
            <span className="text-[13px] text-muted">{names(p.sel)}</span>
          </span>
        </button>
      ))}
    </Sheet>
  );
}

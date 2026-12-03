import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Icon } from '../components/Icon';
import { CATALOG, fromCatalog } from '../data/catalog';
import { weaponLine } from '../lib/format';
import { charOf } from '../lib/state';
import { useStore } from '../lib/store';

const ORDER = ['pistol', 'basic', 'heavy', 'thrown', 'melee'] as const;
const LABEL: Record<(typeof ORDER)[number], string> = { pistol: 'Pistol', basic: 'Basic', heavy: 'Heavy', thrown: 'Thrown', melee: 'Melee' };

export function Catalog() {
  const nav = useNavigate();
  const { mutate } = useStore();
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const items = CATALOG.filter((w) => !query || w.name.toLowerCase().indexOf(query) >= 0 || (w.group || '').toLowerCase().indexOf(query) >= 0);
  const sections = ORDER.map((cl) => ({ cl, list: items.filter((w) => w.classes[0] === cl) })).filter((s) => s.list.length);
  const add = (catalogId: string) => {
    const w = fromCatalog(catalogId);
    mutate((d) => { const c = charOf(d); if (!c) return; c.weapons.push(w); if (!c.defaultWeaponId) c.defaultWeaponId = w.id; return w.name + ' added to the armory'; });
    nav('/armory/weapons/' + w.id, { replace: true });
  };
  return (
    <div className="flex h-full flex-col">
      <Header title="Requisition" backLabel="Back" backTo="/armory/weapons" />
      <div className="flex-none border-b border-border px-3 py-2.5">
        <label className="dh-label" htmlFor="cat-q">Search {CATALOG.length} core weapons</label>
        <input id="cat-q" className="dh-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="lasgun, chain, bolt…" autoComplete="off" />
      </div>
      <div className="dh-scroll flex-1 overflow-y-auto px-3 pt-1.5 pb-6">
        {sections.map(({ cl, list }) => (
          <section key={cl} className="mt-2.5">
            <h2 className="m-0 mb-1.5 text-[15px] font-bold tracking-[.12em] text-accent uppercase">{LABEL[cl]} <span className="font-mono text-xs text-muted">{list.length}</span></h2>
            <div className="flex flex-col gap-1.5">
              {list.map((w) => (
                <button key={w.id} className="dh-row" onClick={() => add(w.id)}>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-lg font-bold text-text">{w.name}</span>
                    <span className="font-mono text-xs text-muted">{weaponLine(w, 'list')}</span>
                  </span>
                  <Icon d="M12 5v14 M5 12h14" className="text-accent" />
                </button>
              ))}
            </div>
          </section>
        ))}
        {!sections.length && <p className="my-6 text-center text-base text-muted">No weapon matches. Try “Custom weapon” in the Armory.</p>}
      </div>
    </div>
  );
}

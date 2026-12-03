import { useNavigate } from 'react-router-dom';
import { Emblem } from '../components/Emblem';
import { Icon } from '../components/Icon';
import { charLine } from '../lib/format';
import { charOf, newCharacter } from '../lib/state';
import { useStore } from '../lib/store';
import { useUi } from '../lib/ui';

export function Home() {
  const { data, mutate } = useStore();
  const { setSheet } = useUi();
  const nav = useNavigate();
  const c = charOf(data);
  const stat = (k: 'ws' | 'bs' | 'ag') => (c && typeof c[k] === 'number' ? c[k] : '—');
  const createChar = () => { mutate((d) => { const n = newCharacter(); d.characters.push(n); d.activeId = n.id; return 'Acolyte created — name them below'; }); nav('/armory'); };
  const tiles = [
    { label: 'Ranged', sub: 'BS ' + stat('bs'), icon: 'aim', to: '/ranged' },
    { label: 'Melee', sub: 'WS ' + stat('ws'), icon: 'standard', to: '/melee' },
    { label: 'Defense', sub: 'Ag ' + stat('ag') + ' · WS ' + stat('ws'), icon: 'guarded', to: '/defense' },
    { label: 'Armory', sub: c ? c.weapons.length + ' weapons' : 'Create acolyte', icon: 'armory', to: '/armory' },
  ];
  return (
    <div className="flex h-full flex-col">
      <header className="flex flex-col gap-3 px-4 pt-4 pb-2.5">
        <div className="flex items-center gap-2.5">
          <Emblem width={72} height={38} stroke={2.6} />
          <div className="min-w-0 flex-1">
            <h1 className="m-0 font-goth text-[31px] leading-none text-accent">DH Combat Helper</h1>
            <p className="mt-1 mb-0 font-mono text-xs text-gain">COGITATOR ONLINE · OFFLINE VAULT</p>
          </div>
        </div>
        <button onClick={() => setSheet('chars')} aria-label="Switch acolyte" className="flex min-h-[52px] items-center gap-2.5 rounded-[3px] border border-bronze bg-[#14110a] px-3 py-1.5 text-left text-accent">
          <Icon name="user" size={24} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-xl font-bold text-text">{c ? c.name : 'No acolyte'}</span>
            <span className="font-mono text-xs text-muted">{charLine(c)}</span>
          </span>
          <span className="text-[13px] font-bold tracking-[.06em] uppercase">Switch</span>
          <Icon d="M6 9l6 6 6-6" size={18} sw={2.2} />
        </button>
      </header>

      {!c && (
        <div className="dh-card mx-4 mb-2.5 flex flex-col gap-2 border-accent p-3.5">
          <span className="dh-rivet top-1 left-1" /><span className="dh-rivet top-1 right-1" />
          <h2 className="m-0 font-goth text-[26px] text-accent">Create your acolyte</h2>
          <p className="m-0 text-base leading-tight text-muted">Add a name and your WS, BS and Ag to see target numbers. The attack screens already work without one.</p>
          <button className="dh-btn primary" onClick={createChar}>Create acolyte</button>
        </div>
      )}

      <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-3 px-4 pt-1 pb-3">
        {tiles.map((t) => (
          <button key={t.label} className="dh-home" onClick={() => nav(t.to)}>
            <span className="dh-rivet top-1.5 left-1.5" /><span className="dh-rivet top-1.5 right-1.5" />
            <span className="dh-rivet bottom-1.5 left-1.5" /><span className="dh-rivet right-1.5 bottom-1.5" />
            <Icon name={t.icon} size={62} sw={1.7} />
            <span className="text-[27px] font-bold tracking-[.08em] text-text uppercase">{t.label}</span>
            <span className="font-mono text-[13px] text-gain">{t.sub}</span>
          </button>
        ))}
      </div>
      <footer className="flex items-center justify-between px-4 pb-3.5">
        <button onClick={() => nav('/about')} className="min-h-11 border-0 bg-transparent px-1 text-[15px] font-semibold text-accent underline">About &amp; credits</button>
        <button onClick={() => nav('/settings')} className="min-h-11 border-0 bg-transparent px-1 text-[15px] font-semibold text-accent underline">Settings / Data</button>
      </footer>
    </div>
  );
}

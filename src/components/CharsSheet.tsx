import { useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { charLine } from '../lib/format';
import { newCharacter } from '../lib/state';
import { useStore } from '../lib/store';

interface CharsSheetProps { onClose: () => void }

export function CharsSheet({ onClose }: CharsSheetProps) {
  const { data, mutate } = useStore();
  const nav = useNavigate();
  return (
    <Sheet title="Acolytes on this device" label="Acolytes" onClose={onClose}>
      {data.characters.map((c) => {
        const cur = c.id === data.activeId;
        return (
          <button key={c.id} className={'dh-row ' + (cur ? 'border-accent' : '')} aria-pressed={cur} onClick={() => { mutate((d) => { d.activeId = c.id; return 'Active: ' + c.name; }); onClose(); }}>
            <Icon name="user" size={24} className="text-accent" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[19px] font-bold text-text">{c.name}</span>
              <span className="font-mono text-xs text-muted">{charLine(c)}</span>
            </span>
            {cur && <span className="font-mono text-xs text-gain">ACTIVE</span>}
          </button>
        );
      })}
      {!data.characters.length && <p className="m-0 text-[15px] text-muted">No acolytes yet.</p>}
      <button className="dh-btn primary" onClick={() => { mutate((d) => { const n = newCharacter(); d.characters.push(n); d.activeId = n.id; return 'Acolyte created — name them below'; }); onClose(); nav('/armory'); }}>+ New acolyte</button>
    </Sheet>
  );
}

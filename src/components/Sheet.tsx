import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface SheetProps {
  title: string;
  label: string;
  onClose: () => void;
  rivets?: boolean;
  children: ReactNode;
}

export function Sheet({ title, label, onClose, rivets, children }: SheetProps) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end">
      <button onClick={onClose} aria-label={'Close ' + label} className="absolute inset-0 border-0 bg-black/65" />
      <div role="dialog" aria-label={label} className="dh-sheet max-h-[78%]">
        {rivets && <><span className="dh-rivet top-1.5 left-2" /><span className="dh-rivet top-1.5 right-2" /></>}
        <div className="flex items-center px-3.5 pt-3 pb-2">
          <h2 className="m-0 flex-1 font-goth text-[26px] text-accent">{title}</h2>
          <button className="dh-hbtn" onClick={onClose} aria-label="Close"><Icon d="M6 6l12 12 M18 6L6 18" sw={2.2} />Close</button>
        </div>
        <div className="dh-scroll flex flex-col gap-3 overflow-y-auto px-3.5 pb-4">{children}</div>
      </div>
    </div>
  );
}

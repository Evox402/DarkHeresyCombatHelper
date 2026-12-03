import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from './Icon';

interface HeaderProps {
  title: string;
  subtitle?: string;
  backLabel?: string;
  backTo?: string;
  children?: ReactNode;
}

export function Header({ title, subtitle, backLabel = 'Back', backTo, children }: HeaderProps) {
  const nav = useNavigate();
  return (
    <header className="dh-header">
      <button className="dh-hbtn" onClick={() => (backTo ? nav(backTo) : nav(-1))} aria-label={'Back: ' + backLabel}>
        <Icon d="M15 5l-7 7 7 7" sw={2.2} />{backLabel}
      </button>
      <div className="min-w-0 flex-1 pl-0.5">
        <h1 className="m-0 truncate font-goth text-[26px] leading-none text-accent">{title}</h1>
        {subtitle && <p className="mt-[3px] mb-0 truncate font-mono text-[11px] text-muted">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

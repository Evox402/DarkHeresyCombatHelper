import { Header } from '../components/Header';

const CARDS = [
  { title: 'Icons', text: 'Original silhouette icons drawn for this app in the style of game-icons.net. Any icon later taken from game-icons.net is CC BY 3.0 and gets listed here with its author.' },
  { title: 'Fonts', text: 'Pirata One, VT323, Share Tech Mono, Barlow Condensed. All are SIL Open Font License, bundled with the app (no network).' },
  { title: 'Full list', text: 'CREDITS.md in the repository lists every asset, font and library with its licence.' },
  { title: 'Legal', text: 'Dark Heresy and Warhammer 40,000 belong to their owners. This unofficial fan tool uses no official artwork, logos or scans. The emblems are original drawings.' },
];

export function About() {
  return (
    <div className="flex h-full flex-col">
      <Header title="About & credits" backLabel="Back" />
      <div className="dh-scroll flex flex-1 flex-col gap-3.5 overflow-y-auto p-4 text-[17px] leading-snug">
        <p className="m-0">An unofficial, offline helper for <em>Dark Heresy</em> (1st ed.) players. It sums attack and reaction modifiers. Every number comes from the core rulebook tables (pages cited in the rules file), capped at ±60.</p>
        {CARDS.map((c) => (
          <div key={c.title} className="dh-card flex flex-col gap-1.5 px-3.5 py-3">
            <strong className="text-[15px] tracking-[.06em] text-accent uppercase">{c.title}</strong>
            <span className="text-base text-muted">{c.text}</span>
          </div>
        ))}
        <p className="m-0 font-mono text-xs text-gain">BUILD 0.1 · NO NETWORK CALLS</p>
      </div>
    </div>
  );
}

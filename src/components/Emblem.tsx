interface EmblemProps { width: number; height: number; stroke?: number; skullDetail?: boolean }

const COG = 'M81.7 28.2 L86.7 28.1 L86.7 35.9 L81.7 35.8 L80.7 39.6 L85.1 42.0 L81.2 48.7 L76.9 46.1 L74.1 48.9 L76.7 53.2 L70.0 57.1 L67.6 52.7 L63.8 53.7 L63.9 58.7 L56.1 58.7 L56.2 53.7 L52.4 52.7 L50.0 57.1 L43.3 53.2 L45.9 48.9 L43.1 46.1 L38.8 48.7 L34.9 42.0 L39.3 39.6 L38.3 35.8 L33.3 35.9 L33.3 28.1 L38.3 28.2 L39.3 24.4 L34.9 22.0 L38.8 15.3 L43.1 17.9 L45.9 15.1 L43.3 10.8 L50.0 6.9 L52.4 11.3 L56.2 10.3 L56.1 5.3 L63.9 5.3 L63.8 10.3 L67.6 11.3 L70.0 6.9 L76.7 10.8 L74.1 15.1 L76.9 17.9 L81.2 15.3 L85.1 22.0 L80.7 24.4Z';

/** Original emblem drawn for this app (no Games Workshop artwork). */
export function Emblem({ width, height, stroke = 2.2, skullDetail }: EmblemProps) {
  return (
    <svg viewBox="0 0 120 64" width={width} height={height} aria-hidden="true" className="flex-none text-accent">
      <g fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round">
        <path d="M33 26c-9-4-19-4-29 0 M34 32c-10-3-21-2-31 2 M35 38c-9-2-18-1-26 4 M87 26c9-4 19-4 29 0 M86 32c10-3 21-2 31 2 M85 38c9-2 18-1 26 4" />
      </g>
      <path d={COG} fill="none" stroke="currentColor" strokeWidth={stroke - 0.2} />
      <path d="M60 18c-7 0-12 5-12 11.5 0 4 2 6.5 4.5 8V42h15v-4.5c2.5-1.5 4.5-4 4.5-8C72 23 67 18 60 18z" fill="currentColor" />
      <circle cx="55.5" cy="30" r="3" fill="#0a0b08" /><circle cx="64.5" cy="30" r="3" fill="#0a0b08" />
      {skullDetail && <path d="M58 36l2-3 2 3z M56.5 42v-3 M60 42v-3 M63.5 42v-3" fill="#0a0b08" stroke="#0a0b08" strokeWidth="1.2" />}
    </svg>
  );
}

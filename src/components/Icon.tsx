import icons from '../data/icons.json';

interface IconProps {
  name?: string;
  d?: string;
  size?: number;
  className?: string;
  sw?: number;
  fill?: string;
  label?: string;
}

const ICONS = icons as Record<string, string>;

export function Icon({ name, d, size = 22, className, sw = 2, fill = 'none', label }: IconProps) {
  const path = d ?? (name ? ICONS[name] : undefined) ?? ICONS.aim;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill={fill} stroke="currentColor" strokeWidth={sw}
      strokeLinecap="round" strokeLinejoin="round" className={className}
      aria-hidden={label ? undefined : true} role={label ? 'img' : undefined} aria-label={label}>
      <path d={path} />
    </svg>
  );
}

export function iconPath(name: string): string { return ICONS[name] ?? ICONS.weapon; }

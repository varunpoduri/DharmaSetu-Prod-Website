import React, { useMemo } from 'react';
import { SacredIcon, type SacredIconName } from './SacredIcon';

export type MedallionTone = 'gold' | 'darkpink' | 'mocha';
export type MedallionSize = 'sm' | 'md' | 'lg' | 'xl';

/** Pixel size of the medallion, its icon, and how many lotus petals edge it. */
const SIZES: Record<MedallionSize, { px: number; icon: number; petals: number }> = {
  sm: { px: 40, icon: 20, petals: 12 },
  md: { px: 64, icon: 30, petals: 16 },
  lg: { px: 96, icon: 44, petals: 20 },
  xl: { px: 128, icon: 58, petals: 24 },
};

/** Colours per tone: disc fill, gold ring work, and the icon itself. */
const TONES: Record<MedallionTone, { disc: string; ring: string; inner: string; icon: string }> = {
  gold: { disc: '#FFFDF9', ring: '#E7C056', inner: 'rgba(231,192,86,0.55)', icon: '#7A5C17' },
  darkpink: { disc: '#440523', ring: '#E7C056', inner: 'rgba(231,192,86,0.45)', icon: '#E7C056' },
  mocha: { disc: '#FAF5ED', ring: 'rgba(66,43,28,0.55)', inner: 'rgba(66,43,28,0.22)', icon: '#422B1C' },
};

const r2 = (n: number) => Math.round(n * 100) / 100;
const polar = (r: number, deg: number): [number, number] => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [r2(50 + r * Math.cos(a)), r2(50 + r * Math.sin(a))];
};

/** Lotus-edged disc: petal tips on rTip, joined by inward curves through rValley (100×100 box). */
const lotusEdge = (n: number, rTip: number, rValley: number) => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i;
    const b = a + 360 / n;
    const [tx, ty] = polar(rTip, a);
    const [cx, cy] = polar(rValley, (a + b) / 2);
    const [ux, uy] = polar(rTip, b);
    d += `${i === 0 ? `M${tx} ${ty}` : ''}Q${cx} ${cy} ${ux} ${uy}`;
  }
  return `${d}Z`;
};

export interface IconMedallionProps {
  icon: SacredIconName;
  size?: MedallionSize;
  tone?: MedallionTone;
  /** Accessible label. Leave empty when a visible heading already names the item. */
  title?: string;
  className?: string;
}

/**
 * The signature icon container: a lotus-edged disc with a fine gold ring,
 * echoing the Dharma Setu emblem. Replaces emoji-in-a-circle patterns.
 */
export const IconMedallion: React.FC<IconMedallionProps> = ({ icon, size = 'md', tone = 'gold', title, className = '' }) => {
  const s = SIZES[size];
  const t = TONES[tone];
  const edge = useMemo(() => lotusEdge(s.petals, 49, 41.5), [s.petals]);
  const dots = useMemo(() => {
    if (size === 'sm') return [];
    const n = s.petals;
    return Array.from({ length: n }, (_, i) => polar(37.6, (360 / n) * i + 180 / n));
  }, [size, s.petals]);

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: s.px, height: s.px }}
      {...(title ? { role: 'img', 'aria-label': title } : {})}
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
        <path d={edge} fill={t.disc} stroke={t.ring} strokeWidth={1} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <circle cx="50" cy="50" r="40.5" fill="none" stroke={t.ring} strokeWidth={1} vectorEffect="non-scaling-stroke" />
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={size === 'md' ? 0.9 : 0.75} fill={t.inner} />
        ))}
      </svg>
      <SacredIcon name={icon} size={s.icon} className="relative" style={{ color: t.icon }} />
    </span>
  );
};

export default IconMedallion;

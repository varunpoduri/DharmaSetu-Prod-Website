import React from 'react';
import { SacredIcon, type SacredIconName } from './SacredIcon';

export type BadgeTone = 'neutral' | 'gold' | 'darkpink' | 'success';

const TONES: Record<BadgeTone, string> = {
  neutral: 'bg-ds-parchment text-ds-text-muted border-ds-border',
  gold: 'bg-[#FBF3DC] text-ds-gold-ink border-[#E7C056]/60',
  darkpink: 'bg-[#F7ECEF] text-ds-darkpink border-[#440523]/15',
  success: 'bg-[#EEF5EC] text-[#2F5D34] border-[#2F5D34]/20',
};

export interface BadgeProps {
  tone?: BadgeTone;
  size?: 'sm' | 'md';
  icon?: SacredIconName;
  className?: string;
  children: React.ReactNode;
}

/** Pill label in the brand palette. Use for status, category and "new" markers. */
export const Badge: React.FC<BadgeProps> = ({ tone = 'neutral', size = 'sm', icon, className = '', children }) => {
  const sizing = size === 'sm' ? 'h-6 px-2.5 text-[11px] gap-1' : 'h-7 px-3 text-xs gap-1.5';
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border font-semibold uppercase tracking-[0.12em] ${sizing} ${TONES[tone]} ${className}`}
    >
      {icon ? <SacredIcon name={icon} size={size === 'sm' ? 13 : 15} /> : null}
      {children}
    </span>
  );
};

export default Badge;

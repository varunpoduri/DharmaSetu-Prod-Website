import React from 'react';

export type OrnamentTone = 'gold' | 'darkpink' | 'mocha' | 'light';

const TONE_COLOR: Record<OrnamentTone, string> = {
  gold: '#C9A240',
  darkpink: '#440523',
  mocha: '#422B1C',
  light: '#E7C056',
};

export interface OrnamentDividerProps {
  /** Total width in px (height scales). Default 220. */
  width?: number;
  tone?: OrnamentTone;
  className?: string;
}

/**
 * Geometric divider: tapering rules either side of a small lotus with a bindu.
 * Decorative only (hidden from assistive tech).
 */
export const OrnamentDivider: React.FC<OrnamentDividerProps> = ({ width = 220, tone = 'gold', className = '' }) => {
  const color = TONE_COLOR[tone];
  return (
    <svg
      viewBox="0 0 220 24"
      width={width}
      height={(width * 24) / 220}
      className={className}
      aria-hidden="true"
      focusable="false"
      style={{ color }}
    >
      {/* tapering rules */}
      <path d="M92 11.4 L10 12 L92 12.6 Z" fill="currentColor" />
      <path d="M128 11.4 L210 12 L128 12.6 Z" fill="currentColor" />
      {/* end beads and small diamonds */}
      <circle cx="6" cy="12" r="1.6" fill="currentColor" />
      <circle cx="214" cy="12" r="1.6" fill="currentColor" />
      <path d="M84 12 l3-3 3 3 -3 3z M130 12 l3-3 3 3 -3 3z" fill="currentColor" opacity="0.85" />
      {/* lotus */}
      <g fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M110 3.6c2.2 2.2 3.3 4.6 3.3 7s-1.1 4.6-3.3 6.4c-2.2-1.8-3.3-4-3.3-6.4s1.1-4.8 3.3-7z" fill="currentColor" fillOpacity="0.18" />
        <path d="M106.6 9.2c-2.8.3-4.8 1.8-5.6 4.1 1.6 2.5 4.9 3.9 9 3.9M113.4 9.2c2.8.3 4.8 1.8 5.6 4.1-1.6 2.5-4.9 3.9-9 3.9" />
        <path d="M101 13.3c-1.6.1-2.8.8-3.4 1.7 2.4 1.8 6.9 2.6 12.4 2.2M119 13.3c1.6.1 2.8.8 3.4 1.7-2.4 1.8-6.9 2.6-12.4 2.2" />
      </g>
      <circle cx="110" cy="21.4" r="1.2" fill="currentColor" />
    </svg>
  );
};

export default OrnamentDivider;

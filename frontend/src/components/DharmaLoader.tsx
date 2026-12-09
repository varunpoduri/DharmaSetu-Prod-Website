import React from 'react';

interface DharmaLoaderProps {
  /** Short, plain status such as "Loading bookings". Decorative phrases fall back to "Loading". */
  text?: string;
  /** Deprecated: decorative second lines are no longer shown. */
  subtext?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  fullScreen?: boolean;
  /** Use on dark pink or mocha backgrounds. */
  tone?: 'light' | 'dark';
}

const SIZES = {
  sm: { mark: 32, text: 'text-xs' },
  md: { mark: 44, text: 'text-sm' },
  lg: { mark: 56, text: 'text-sm' },
} as const;

/** Phrases from the old loader copy that read as hype; they are replaced with a plain status. */
const DECORATIVE = /(sacred|divine|celestial|awaken|unroll|connecting to|entering|mapping|retriev|cosmic|portal)/i;

export const loaderLabel = (text?: string) => {
  const clean = (text ?? '').trim();
  if (!clean || DECORATIVE.test(clean)) return 'Loading';
  return clean.replace(/[.…]+$/, '');
};

/**
 * The one loading state: the Dharma Setu emblem breathing gently, with a plain label.
 * The pulse stops for visitors who prefer reduced motion.
 */
export const DharmaLoader: React.FC<DharmaLoaderProps> = ({
  text,
  size = 'md',
  className = '',
  fullScreen = false,
  tone = 'light',
}) => {
  const s = SIZES[size];
  const label = loaderLabel(text);
  const dark = tone === 'dark';

  const content = (
    <div role="status" aria-live="polite" className={`flex select-none flex-col items-center justify-center gap-3 px-4 py-8 ${className}`}>
      <img
        src={`/brand/dharmasetu-emblem-${dark ? 'gold' : 'darkpink'}.webp`}
        alt=""
        width={s.mark}
        height={s.mark}
        draggable={false}
        className="ds-breathe object-contain"
        style={{ width: s.mark, height: s.mark }}
      />
      <p className={`${s.text} font-medium tracking-wide ${dark ? 'text-ds-parchment/85' : 'text-ds-text-muted'}`}>{label}</p>
    </div>
  );

  if (fullScreen) {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ds-parchment">{content}</div>;
  }

  return content;
};

export default DharmaLoader;

import React from 'react';
import { useContentVersion } from '../contexts/ContentVersion';

interface DharmaLoaderProps {
  /** Short, plain status such as "Loading bookings". Decorative phrases fall back to "Loading". */
  text?: string;
  /** Second line (usually Sanskrit). Shown only with Content: Old; the redesign hides it. */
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

/** Original loader defaults, restored for Content: Old. */
const OLD_DEFAULT_TEXT = 'Connecting to the Divine...';
const OLD_DEFAULT_SUBTEXT = 'धर्मो रक्षति रक्षितः';
/** Ring sizes for the restored slow-turning mandala rings (Content: Old). */
const OLD_RING = { sm: 52, md: 76, lg: 100 } as const;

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
  subtext,
  size = 'md',
  className = '',
  fullScreen = false,
  tone = 'light',
}) => {
  const { isOld } = useContentVersion();
  const s = SIZES[size];
  const dark = tone === 'dark';

  if (isOld) {
    // Original behaviour: the caller's own phrase (e.g. "Unrolling Celestial Scrolls...") and its
    // Sanskrit second line, around the emblem with two slow counter-turning gold rings.
    const label = text ?? OLD_DEFAULT_TEXT;
    const second = subtext ?? OLD_DEFAULT_SUBTEXT;
    const ring = OLD_RING[size];
    const oldContent = (
      <div role="status" aria-live="polite" className={`flex select-none flex-col items-center justify-center px-4 py-8 ${className}`}>
        <div className="relative mb-4 flex items-center justify-center" style={{ width: ring, height: ring }}>
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-ds-gold/60 animate-[spin_16s_linear_infinite]" />
          <div className="absolute inset-2 rounded-full border border-dotted border-ds-gold/50 animate-[spin_24s_linear_infinite_reverse]" />
          <img
            src={`/brand/dharmasetu-emblem-${dark ? 'gold' : 'darkpink'}.webp`}
            alt=""
            width={s.mark}
            height={s.mark}
            draggable={false}
            className="ds-breathe relative object-contain"
            style={{ width: s.mark, height: s.mark }}
          />
        </div>
        {label && (
          <p className={`${s.text} text-center font-semibold tracking-wider ${dark ? 'text-ds-parchment' : 'text-ds-text'}`}>{label}</p>
        )}
        {second && (
          <span lang="sa" className={`mt-1 text-center font-deva text-xs italic tracking-widest ${dark ? 'text-ds-gold' : 'text-ds-gold-ink'}`}>
            {second}
          </span>
        )}
      </div>
    );
    if (fullScreen) {
      return <div className="fixed inset-0 z-50 flex items-center justify-center bg-ds-parchment">{oldContent}</div>;
    }
    return oldContent;
  }

  const label = loaderLabel(text);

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

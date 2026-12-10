import React from 'react';
import type { View } from '../../types';
import { routeToPath } from '../../routes';
import type { SacredIconName } from '../sacred';

/** One emblem per Veda: Agni opens the Rigveda, the Yajurveda serves the fire altar,
 *  the Samaveda is sung by the udgatr, and the Atharvaveda holds the healing hymns of herbs. */
export const VEDA_ICON: Record<string, SacredIconName> = {
  rigveda: 'agni',
  yajurveda: 'havan',
  samaveda: 'sama-gana',
  atharvaveda: 'tulsi',
};

export const REVIEW_NOTE = 'Content is being reviewed by a Vedic scholar before launch.';

export type GoFn = (view: View, id?: string, hash?: string) => void;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export const FOCUS_RING =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';

/** A real link (crawlable, opens in a new tab) that routes in-app on a plain click. */
export const RouteLink = ({
  view, id, hash, onGo, className, children, ariaLabel, ariaCurrent,
}: {
  view: View;
  id?: string;
  hash?: string;
  onGo: GoFn;
  className?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  ariaCurrent?: 'page';
}) => (
  <a
    href={`${routeToPath(view, id)}${hash ? `#${hash}` : ''}`}
    aria-label={ariaLabel}
    aria-current={ariaCurrent}
    className={className}
    onClick={(e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      onGo(view, id, hash);
    }}
  >
    {children}
  </a>
);

export const ReviewNote = () => (
  <p
    role="note"
    className="flex items-start gap-3 rounded-xl border border-ds-border border-l-4 border-l-ds-gold bg-white px-4 py-3 text-sm text-ds-text-muted"
  >
    <span aria-hidden="true" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ds-gold" />
    <span>{REVIEW_NOTE}</span>
  </p>
);

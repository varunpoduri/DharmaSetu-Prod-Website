import React from 'react';
import { SectionHeading, SacredIcon } from './sacred';
import { navigate, routeToPath } from '../routes';

/**
 * Props for an internal link: a real href (crawlable, opens in a new tab with
 * a modifier key) plus client-side navigation on a plain click.
 */
export const linkTo = (view: string, id?: string | number | null) => ({
  href: routeToPath(view, id),
  onClick: (e: React.MouseEvent<HTMLElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate(view, id);
    document.getElementById('main-content')?.scrollTo({ top: 0 });
  },
});

/*
 * Shared layout pieces for Home and the detail pages.
 * Spacing rhythm: every section is py-16 / md:py-24 inside a max-w-6xl container.
 */

export const SECTION_PAD = 'py-16 md:py-24';
export const CONTAINER = 'mx-auto w-full max-w-6xl px-4 sm:px-6';

/** Button recipes: the shared site-wide classes documented at the top of index.css. */
export const BTN_PRIMARY = 'btn-primary';
export const BTN_SECONDARY = 'btn-secondary';
export const BTN_TERTIARY = 'btn-tertiary';

/** Inline notice for a section that failed to load, with a retry action. */
export const SectionError: React.FC<{ message?: string; onRetry?: () => void }> = ({
  message = 'This section could not be loaded. Check your connection and try again.',
  onRetry,
}) => (
  <div
    role="alert"
    className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#8B1E1E]/20 bg-[#FBF1EE] px-6 py-8 text-center sm:flex-row sm:text-left"
  >
    <SacredIcon name="diya" size={22} className="shrink-0 text-[#8B1E1E]" />
    <p className="text-[15px] text-ds-text">{message}</p>
    {onRetry ? (
      <button type="button" onClick={onRetry} className={BTN_TERTIARY}>
        Try again
      </button>
    ) : null}
  </div>
);

interface SectionProps {
  title: string;
  /** Kept for compatibility with older callers; headings no longer carry an icon. */
  icon?: React.ReactNode;
  eyebrow?: string;
  subtitle?: string;
  children: React.ReactNode;
  id: string;
  onViewAll?: () => void;
  viewAllText?: string;
  /** Preferred over onViewAll: a real link to an internal view. */
  viewAll?: { view: string; label: string };
  className?: string;
}

/** A page section: left-aligned heading with the lotus divider, optional "view all" link, then content. */
export const Section = ({ title, eyebrow, subtitle, children, id, onViewAll, viewAllText, viewAll, className = '' }: SectionProps) => (
  <section id={id} aria-labelledby={`${id}-title`} className={`${SECTION_PAD} ${className}`}>
    <div className={CONTAINER}>
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <SectionHeading id={`${id}-title`} align="left" eyebrow={eyebrow} title={title} subtitle={subtitle} />
        {viewAll ? (
          <a {...linkTo(viewAll.view)} className={`${BTN_TERTIARY} shrink-0`}>
            {viewAll.label}
            <span aria-hidden="true">&rarr;</span>
          </a>
        ) : onViewAll && viewAllText ? (
          <button type="button" onClick={onViewAll} className={`${BTN_TERTIARY} shrink-0`}>
            {viewAllText}
            <span aria-hidden="true">&rarr;</span>
          </button>
        ) : null}
      </div>
      {children}
    </div>
  </section>
);

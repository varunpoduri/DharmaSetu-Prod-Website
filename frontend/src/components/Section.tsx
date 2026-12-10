import React, { useRef } from 'react';
import { useInView } from '../hooks/useInView';
import { SacredIcon } from './sacred';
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
  icon?: React.ReactNode;
  children: React.ReactNode;
  id: string;
  onViewAll?: () => void;
  viewAllText?: string;
  /** Optional extras: a small label above the title and a line of copy below it. */
  eyebrow?: string;
  subtitle?: string;
  /** A real link to an internal view, used instead of onViewAll when given. */
  viewAll?: { view: string; label: string };
  className?: string;
}

export const Section = ({ title, icon, children, id, onViewAll, viewAllText, eyebrow, subtitle, viewAll, className = '' }: SectionProps) => {
  const titleRef = useRef<HTMLDivElement>(null);
  const isVisible = useInView(titleRef as React.RefObject<Element>, { once: true, threshold: 0.5 });

  const viewAllClass = 'group flex items-center gap-2 text-[#6B1717] hover:text-[#801C1C] font-serif font-semibold transition-colors text-sm md:text-base pb-1 cursor-pointer';
  const viewAllInner = (label: string) => (
    <>
      <span className="border-b border-[#B8860B]/40 group-hover:border-[#6B1717] pb-0.5 transition-colors">{label}</span>
      <span className="text-amber-700 transform group-hover:translate-x-1 transition-transform">&rarr;</span>
    </>
  );

  return (
    <section id={id} className={`scroll-mt-[var(--anchor-offset,5rem)] py-16 md:py-24 relative ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div
            ref={titleRef}
            className={`flex items-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            {/* Sacred round medallion icon container */}
            {icon && (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#801C1C] to-[#4A0E0E] text-amber-300 mr-4 shadow-md border border-amber-400/40 flex items-center justify-center flex-shrink-0">
                {icon}
              </div>
            )}
            <div>
              {eyebrow && <p className="ds-eyebrow mb-2">{eyebrow}</p>}
              <h2 className="font-cormorant text-3xl md:text-5xl font-bold text-[#3B0F0F] tracking-tight leading-none">{title}</h2>
              {/* Sacred Golden Lotus Filigree Divider */}
              <div className="flex items-center gap-2 mt-2.5">
                <div className="h-px w-12 bg-gradient-to-r from-amber-600 to-amber-400" />
                <SacredIcon name="kamal" size={14} className="text-ds-gold-ink" />
                <div className="h-px w-8 bg-gradient-to-r from-amber-400 to-transparent" />
              </div>
              {subtitle && <p className="mt-3 max-w-2xl text-sm md:text-base text-[#6D4C41] leading-relaxed">{subtitle}</p>}
            </div>
          </div>
          {viewAll ? (
            <a {...linkTo(viewAll.view)} className={viewAllClass}>
              {viewAllInner(viewAll.label)}
            </a>
          ) : onViewAll && viewAllText ? (
            <button type="button" onClick={onViewAll} className={viewAllClass}>
              {viewAllInner(viewAllText)}
            </button>
          ) : null}
        </div>
        <div className={`transition-all duration-1000 delay-300 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {children}
        </div>
      </div>
    </section>
  );
};

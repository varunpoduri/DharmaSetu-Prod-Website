import React from 'react';
import { SectionHeading } from '../components/sacred';
import type { Faq } from './faqs';

export interface FaqSectionProps {
  faqs: Faq[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  /** Anchor id. Default "faq" (linked from the header dropdown). */
  id?: string;
  /** 'light' on parchment or white, 'dark' on dark pink. */
  tone?: 'light' | 'dark';
  className?: string;
}

/**
 * Visible FAQ in the brand style: native <details>/<summary> disclosures, so it works with
 * the keyboard and screen readers and without JavaScript. The same questions feed the
 * page's FAQPage JSON-LD (seo/schemas.ts), so keep them in seo/faqs.ts.
 */
export const FaqSection: React.FC<FaqSectionProps> = ({
  faqs,
  eyebrow = 'Questions',
  title = 'Frequently asked questions',
  subtitle,
  id = 'faq',
  tone = 'light',
  className = '',
}) => {
  if (!faqs.length) return null;
  const headingId = `${id}-heading`;
  const dark = tone === 'dark';
  return (
    <section id={id} aria-labelledby={headingId} className={`scroll-mt-28 ${className}`}>
      <SectionHeading id={headingId} eyebrow={eyebrow} title={title} subtitle={subtitle} tone={tone} />
      <div className="mx-auto mt-8 max-w-3xl space-y-3">
        {faqs.map(f => (
          <details
            key={f.q}
            className={`group rounded-2xl border px-5 py-1 shadow-[0_1px_2px_rgba(66,43,28,0.04)] transition-colors sm:px-6 ${
              dark ? 'border-white/15 bg-white/5 open:bg-white/10' : 'border-ds-border bg-white open:border-[#D9C48E]'
            }`}
          >
            <summary
              className={`flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-left font-cormorant text-xl font-semibold leading-snug focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ds-maroon [&::-webkit-details-marker]:hidden ${
                dark ? 'text-ds-ivory' : 'text-ds-text'
              }`}
            >
              <span>{f.q}</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 20 20"
                className={`h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180 ${dark ? 'text-ds-gold' : 'text-ds-gold-ink'}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 8l5 5 5-5" />
              </svg>
            </summary>
            <p className={`pb-4 pr-8 text-[15px] leading-relaxed ${dark ? 'text-[#EADFCB]' : 'text-ds-text-muted'}`}>{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FaqSection;

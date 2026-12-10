/**
 * Static HTML that vite.config.ts writes inside `<div id="root">` of each pre-rendered page,
 * for crawlers and answer engines that don't run JavaScript (and for visitors without it).
 *
 * React's createRoot().render() replaces it as soon as the app starts (index.tsx uses
 * createRoot, not hydrateRoot), so visitors see the app. It must say the same things as
 * the app shows on that page: same title, description, facts and FAQs. No hidden text.
 *
 * Pure string building, no browser APIs.
 */
import type { Faq } from './faqs';

export const escapeHtml = (s: unknown): string =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export interface FallbackLink {
  href: string;
  label: string;
}

export interface FallbackSection {
  heading: string;
  paragraphs?: string[];
  /** Simple list; `term` is shown in bold before the text. */
  items?: { term?: string; text: string }[];
  /** Ordered list instead of bullets. */
  ordered?: boolean;
}

export interface FallbackPage {
  /** Small line above the H1 (section or module name). */
  eyebrow?: string;
  h1: string;
  description: string;
  /** Label/value facts shown as a definition list. */
  facts?: [string, string][];
  sections?: FallbackSection[];
  faqs?: Faq[];
  /** Breadcrumb trail (excluding the current page). */
  breadcrumbs?: FallbackLink[];
  related?: FallbackLink[];
  note?: string;
}

/** Main sections of the site, linked from every fallback page. */
export const SITE_LINKS: FallbackLink[] = [
  { href: '/', label: 'Home' },
  { href: '/paroksha-seva', label: 'Paroksha Seva' },
  { href: '/dharma-mart', label: 'Dharma Mart' },
  { href: '/dharma-gurukul', label: 'Dharma Gurukul' },
  { href: '/meditation-zone', label: 'Meditation Zone' },
  { href: '/chanting-zone', label: 'Chanting Zone' },
  { href: '/daily-sadhana', label: 'Daily Sadhana' },
  { href: '/vedic-scriptures', label: 'Vedic Scriptures' },
  { href: '/panchang', label: 'Panchang' },
];

/** Minimal brand styling so the fallback reads well during the moment before the app loads. */
const STYLE =
  '<style>.ds-prerender{max-width:46rem;margin:0 auto;padding:2.5rem 1.25rem 4rem;font:16px/1.65 Inter,system-ui,sans-serif;color:#3B0F0F}' +
  '.ds-prerender h1,.ds-prerender h2{font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;line-height:1.15;margin:1.6em 0 .4em}' +
  '.ds-prerender h1{font-size:2.4rem;margin-top:.3em}.ds-prerender h2{font-size:1.6rem}.ds-prerender h3{font-size:1.05rem;margin:1em 0 .2em}' +
  '.ds-prerender p,.ds-prerender li,.ds-prerender dd{color:#5C4A3A}.ds-prerender a{color:#6B1717}' +
  '.ds-prerender .eyebrow{font-size:.75rem;letter-spacing:.22em;text-transform:uppercase;color:#7A5C17;font-weight:600}' +
  '.ds-prerender dl{display:grid;grid-template-columns:max-content 1fr;gap:.3rem 1rem}.ds-prerender dt{font-weight:600}.ds-prerender dd{margin:0}' +
  '.ds-prerender nav ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.4rem 1rem}</style>';

const para = (s: string) => `<p>${escapeHtml(s)}</p>`;

const linkList = (links: FallbackLink[]) =>
  `<ul>${links.map(l => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`).join('')}</ul>`;

/** Semantic, lightweight HTML for one page: <main> with one H1, facts, sections, FAQ and links. */
export const renderFallback = (page: FallbackPage): string => {
  const out: string[] = [STYLE, '<div class="ds-prerender">'];
  if (page.breadcrumbs?.length) {
    out.push(
      `<nav aria-label="Breadcrumb"><ol style="list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:.5rem;font-size:.85rem">${page.breadcrumbs
        .map(b => `<li><a href="${escapeHtml(b.href)}">${escapeHtml(b.label)}</a> /</li>`)
        .join('')}</ol></nav>`,
    );
  }
  out.push('<main>');
  if (page.eyebrow) out.push(`<p class="eyebrow">${escapeHtml(page.eyebrow)}</p>`);
  out.push(`<h1>${escapeHtml(page.h1)}</h1>`, para(page.description));
  if (page.facts?.length) {
    out.push(`<dl>${page.facts.filter(([, v]) => v).map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('')}</dl>`);
  }
  for (const s of page.sections ?? []) {
    out.push(s.heading ? `<section><h2>${escapeHtml(s.heading)}</h2>` : '<section>');
    for (const p of s.paragraphs ?? []) out.push(para(p));
    if (s.items?.length) {
      const tag = s.ordered ? 'ol' : 'ul';
      out.push(
        `<${tag}>${s.items
          .map(i => `<li>${i.term ? `<strong>${escapeHtml(i.term)}</strong>${i.text ? ': ' : ''}` : ''}${escapeHtml(i.text)}</li>`)
          .join('')}</${tag}>`,
      );
    }
    out.push('</section>');
  }
  if (page.faqs?.length) {
    out.push('<section id="faq"><h2>Frequently asked questions</h2>');
    for (const f of page.faqs) out.push(`<h3>${escapeHtml(f.q)}</h3>`, para(f.a));
    out.push('</section>');
  }
  if (page.note) out.push(`<p><em>${escapeHtml(page.note)}</em></p>`);
  if (page.related?.length) out.push(`<section><h2>Related pages</h2>${linkList(page.related)}</section>`);
  out.push('</main>');
  out.push(`<nav aria-label="Dharma Setu">${linkList(SITE_LINKS)}</nav>`);
  out.push('</div>');
  return out.join('');
};

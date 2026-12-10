import { useEffect, useMemo } from 'react';

/**
 * Injects (or replaces) one `<script type="application/ld+json" id="...">` in <head>.
 *
 * - `ld-page` (default): the page's WebPage, BreadcrumbList and FAQPage. App sets it on
 *   every navigation, so pages normally don't need to.
 * - `ld-detail`: the main entity of a detail page (HinduTemple, Product, Article, sevas).
 *   Call it from that page with a builder from ./schemas, e.g.
 *   `useStructuredData(temple ? graph(templeSchema(origin, temple)) : null, 'ld-detail')`.
 *
 * Pre-rendered HTML ships the same ids, so the first render replaces them in place rather
 * than adding duplicates. Pass `null` to leave nothing for that id. The script is removed
 * when the component unmounts.
 */
export const useStructuredData = (data: object | null | undefined, id = 'ld-page') => {
  const json = useMemo(() => (data ? JSON.stringify(data) : ''), [data]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById(id);
    if (!json) {
      existing?.remove();
      return;
    }
    const el = existing instanceof HTMLScriptElement ? existing : document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    el.removeAttribute('data-prerendered');
    // `<` is escaped so text in the data can never close the script element.
    el.textContent = json.replace(/</g, '\\u003c');
    if (!el.isConnected) document.head.appendChild(el);
    return () => {
      if (el.textContent === json.replace(/</g, '\\u003c')) el.remove();
    };
  }, [json, id]);
};

/**
 * Removes JSON-LD that came with the pre-rendered HTML of the first page (`data-prerendered`),
 * once the visitor has moved to another page and no component has replaced it.
 */
export const clearPrerenderedStructuredData = () => {
  if (typeof document === 'undefined') return;
  document.head.querySelectorAll('script[type="application/ld+json"][data-prerendered]').forEach(el => el.remove());
};

/** Site origin at run time (absolute URLs in JSON-LD). */
export const siteOrigin = (): string => (typeof window === 'undefined' ? '' : window.location.origin);

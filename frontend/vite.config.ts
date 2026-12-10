import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'fs';
import { pathToFileURL } from 'url';
import { createHash } from 'crypto';
// Pure modules (no browser APIs), bundled into this config by esbuild.
import { calculateDayDetails } from './src/utils/vedicCalendar';
import { calculatePanchangExtras, panchangSummary, tithiLabel } from './src/utils/panchangExtras';
import { parseDateKey, todayKeyIST, toDateKey, panchangTitle, formatLongDate } from './src/routes';
import { PAGE_FAQS, type Faq } from './src/seo/faqs';
import {
  DEFAULT_OG_IMAGE,
  VIEW_SEO,
  breadcrumbsFor,
  graph,
  pageGraph,
  productPath,
  productSchema,
  scriptureArticleSchema,
  scripturePath,
  sevaListSchema,
  siteGraph,
  templeFaqs,
  templePath,
  templeSchema,
  type Crumb,
  type PageInput,
  type ProductLike,
  type SevaLike,
  type TempleLike,
} from './src/seo/schemas';
import { renderFallback, type FallbackLink, type FallbackPage, type FallbackSection } from './src/seo/fallback';
import { MODULE_CONTENT } from './src/seo/pageContent';

const SITE_NAME = 'Dharma Setu';

/**
 * Public live pages that get their own prerendered index.html and a sitemap entry.
 * Path -> PAGE_META keys in src/routes.ts (first key found wins). Keep in sync with
 * SLUG_TO_ROUTE / PAGE_META there; titles and descriptions are read from that file.
 */
const PRERENDER_PAGES: Record<string, string[]> = {
  '/paroksha-seva': ['divyaMarga'],
  '/dharma-mart': ['mart'],
  '/dharma-gurukul': ['knowledge'],
  '/meditation-zone': ['meditationZone'],
  '/chanting-zone': ['chantingZone'],
  '/daily-sadhana': ['dailySadhana', 'divyaMarga/sadhana'],
  '/vedic-scriptures': ['library'],
  '/vedic-scriptures/rigveda': ['library/rigveda'],
  '/vedic-scriptures/yajurveda': ['library/yajurveda'],
  '/vedic-scriptures/samaveda': ['library/samaveda'],
  '/vedic-scriptures/atharvaveda': ['library/atharvaveda'],
  '/panchang': ['panchang'],
  '/satsang': ['satsang'],
  '/explore': ['explore'],
  '/privacy': ['privacy'],
};

/** Internal view for each prerendered module path (for FAQs, schema and fallback content). */
const PAGE_VIEW: Record<string, string> = {
  '/': 'home',
  '/paroksha-seva': 'divyaMarga',
  '/dharma-mart': 'mart',
  '/dharma-gurukul': 'knowledge',
  '/meditation-zone': 'meditationZone',
  '/chanting-zone': 'chantingZone',
  '/daily-sadhana': 'dailySadhana',
  '/vedic-scriptures': 'library',
  '/panchang': 'panchang',
  '/satsang': 'satsang',
  '/explore': 'explore',
  '/privacy': 'privacy',
};

const readJson = (rel: string): any => {
  try {
    return JSON.parse(fs.readFileSync(path.resolve(__dirname, rel), 'utf-8'));
  } catch {
    return null; // optional data file
  }
};
const fileDate = (rel: string): string | undefined => {
  try {
    return fs.statSync(path.resolve(__dirname, rel)).mtime.toISOString().slice(0, 10);
  } catch {
    return undefined;
  }
};

function readTemples(): any[] {
  const temples = readJson('./public/data/temples.json');
  return Array.isArray(temples) ? temples.filter(t => t && t.id != null) : [];
}

/** Products with a URL slug (product pages). The `slug` field may be missing on older data. */
function readProducts(): any[] {
  const products = readJson('./public/data/products.json');
  return Array.isArray(products) ? products.filter(p => p && p.name) : [];
}
const productSlug = (p: any): string | null => (typeof p?.slug === 'string' && /^[a-z0-9][a-z0-9-]*$/i.test(p.slug) ? p.slug : null);

function readSevas(): SevaLike[] {
  const sevas = readJson('./public/data/remote_sevas.json');
  return Array.isArray(sevas) ? sevas.filter(s => s && s.name) : [];
}

function readTracks(): { title: string; description?: string; deity?: string }[] {
  const tracks = readJson('./public/data/meditation.json');
  return Array.isArray(tracks) ? tracks.filter(t => t && t.title) : [];
}

/**
 * Loads a TypeScript data module (src/data/...) at build time by bundling it with esbuild.
 * Defensive: these files are still being written, so any failure returns null and the
 * pages that depend on them fall back to their runtime JSON-LD.
 */
const tsModuleCache = new Map<string, Promise<any | null>>();
function loadTsModule(rel: string): Promise<any | null> {
  if (!tsModuleCache.has(rel)) {
    tsModuleCache.set(rel, (async () => {
      const entry = path.resolve(__dirname, rel);
      if (!fs.existsSync(entry)) return null;
      try {
        const { build } = await import('esbuild');
        const result = await build({
          entryPoints: [entry],
          bundle: true,
          format: 'esm',
          platform: 'node',
          write: false,
          logLevel: 'silent',
          packages: 'external',
          loader: { '.css': 'empty', '.png': 'empty', '.webp': 'empty', '.jpg': 'empty', '.svg': 'empty' },
        });
        const code = result.outputFiles[0].text;
        const dir = path.resolve(__dirname, '../node_modules/.cache/dharmasetu-seo');
        fs.mkdirSync(dir, { recursive: true });
        const file = path.join(dir, `${createHash('sha1').update(code).digest('hex').slice(0, 12)}.mjs`);
        fs.writeFileSync(file, code);
        return await import(pathToFileURL(file).href);
      } catch (err) {
        console.warn(`[seo] could not load ${rel} at build time: ${(err as Error).message?.split('\n')[0]}`);
        return null;
      }
    })());
  }
  return tsModuleCache.get(rel)!;
}

/** Reads PAGE_META from src/routes.ts (a TS file can't be imported here at build time). */
function readPageMeta(): Record<string, { title: string; description: string }> {
  const src = fs.readFileSync(path.resolve(__dirname, './src/routes.ts'), 'utf-8');
  const str = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|` + '`[^`]*`';
  const unquote = (raw: string): string => {
    const q = raw[0];
    const inner = raw.slice(1, -1);
    if (q === '`') return inner.replace(/\$\{SITE\}/g, SITE_NAME);
    return inner.replace(/\\(.)/g, '$1');
  };
  const consts: Record<string, string> = {};
  for (const m of src.matchAll(new RegExp(String.raw`const\s+([A-Z_]+)\s*=\s*(${str})\s*;`, 'g'))) consts[m[1]] = unquote(m[2]);
  const value = (raw: string) => (/^['"`]/.test(raw) ? unquote(raw) : consts[raw] ?? '');
  const start = src.indexOf('export const PAGE_META');
  const block = start >= 0 ? src.slice(start, src.indexOf('\n};', start)) : '';
  const entry = new RegExp(String.raw`(?:'([^']+)'|"([^"]+)"|([\w$]+))\s*:\s*\{\s*title:\s*(${str}|[A-Z_]+)\s*,\s*description:\s*(${str}|[A-Z_]+)\s*,?\s*\}`, 'g');
  const meta: Record<string, { title: string; description: string }> = {};
  for (const m of block.matchAll(entry)) meta[m[1] ?? m[2] ?? m[3]] = { title: value(m[4]), description: value(m[5]) };
  return meta;
}

/** Festival names by date ("YYYY-MM-DD") from public/data/festivals.json. */
function readFestivalsByDate(): Record<string, string[]> {
  try {
    const list = JSON.parse(fs.readFileSync(path.resolve(__dirname, './public/data/festivals.json'), 'utf-8'));
    const byDate: Record<string, string[]> = {};
    for (const f of Array.isArray(list) ? list : []) {
      const d = new Date(f?.date);
      if (!f?.name || isNaN(d.getTime())) continue;
      (byDate[toDateKey(d)] ??= []).push(String(f.name));
    }
    return byDate;
  } catch { return {}; /* festivals list optional */ }
}

interface PanchangDayPage {
  route: string;
  key: string;
  title: string;
  description: string;
  date: Date;
  facts: [string, string][];
  festivals: string[];
}

let panchangCache: PanchangDayPage[] | null = null;

/**
 * Panchang day pages (/panchang/YYYY-MM-DD) pre-rendered at build time, from 30 days
 * before to 365 days after the build date in India, with that day's tithi and nakshatra
 * in the description.
 */
function panchangPages(): PanchangDayPage[] {
  if (panchangCache) return panchangCache;
  const start = parseDateKey(todayKeyIST());
  const festivals = readFestivalsByDate();
  const pages: PanchangDayPage[] = [];
  for (let i = -30; start && i <= 365; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12);
    const key = toDateKey(date);
    let description: string;
    let facts: [string, string][] = [['Date', formatLongDate(date)]];
    try {
      const day = calculateDayDetails(date);
      const ex = calculatePanchangExtras(date);
      description = panchangSummary(day, ex);
      facts = [
        ['Date', formatLongDate(date)],
        ['Vara (weekday)', `${day.weekdayName} (${day.weekdaySanskrit})`],
        ['Lunar month', ex.purnimantaMonth && ex.purnimantaMonth !== ex.amantaMonth ? `${ex.amantaMonth} (amanta), ${ex.purnimantaMonth} (purnimanta)` : ex.amantaMonth],
        ['Paksha', day.paksha],
        ['Tithi', `${tithiLabel(day)} until ${day.tithiEndsAt}`],
        ['Nakshatra', `${day.nakshatra} until ${day.nakshatraEndsAt}`],
        ['Yoga', `${ex.yoga} until ${ex.yogaEndsAt}`],
        ['Karana', `${ex.karana} until ${ex.karanaEndsAt}`],
        ['Sunrise', day.muhurats.sunrise],
        ['Sunset', day.muhurats.sunset],
        ['Rahu kaal', ex.rahuKaal.label],
        ['Yamaganda', ex.yamaganda.label],
        ['Gulika kaal', ex.gulika.label],
        ['Abhijit muhurat', ex.abhijit.label],
        ['Brahma muhurta', day.muhurats.brahmaMuhurta],
        ...(day.vrataName ? [['Vrata', day.vrataName] as [string, string]] : []),
        ['Day of', day.rulingDeity],
      ];
    } catch {
      description = 'Tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu kaal and Abhijit muhurat for New Delhi (IST).';
    }
    const fest = festivals[key] ?? [];
    pages.push({
      route: `/panchang/${key}`,
      key,
      title: panchangTitle(date),
      description: fest.length ? `${fest.join(', ')}. ${description}` : description,
      date,
      facts,
      festivals: fest,
    });
  }
  panchangCache = pages;
  return pages;
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const truncate = (s: string, max = 158) => {
  const clean = s.replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${cut.slice(0, space > max * 0.6 ? space : cut.length).replace(/[\s,.;:—-]+$/, '')}…`;
};

/** A description of about 120–160 characters: the main text, topped up with extra sentences, then trimmed. */
const fitDescription = (main: string, extras: string[] = []) => {
  let text = main.replace(/\s+/g, ' ').trim();
  for (const extra of extras) {
    if (text.length >= 120) break;
    const e = extra.replace(/\s+/g, ' ').trim();
    if (e) text = `${text}${/[.!?…]$/.test(text) || !text ? ' ' : '. '}${e}`.trim();
  }
  return truncate(text);
};

/** "Title | Dharma Setu". */
const withSite = (title: string) => (title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`);
/** Adds the site name unless the title would run past ~65 characters (search results cut it there). */
const pageTitle = (title: string) => (withSite(title).length <= 65 ? withSite(title) : title);

/** Head and body for one pre-rendered page. */
interface PageSpec {
  route: string;
  title: string;
  description: string;
  /** Canonical path (defaults to the route). */
  canonical?: string;
  ogType?: 'website' | 'article' | 'product';
  image?: string;
  /** Extra <meta property> tags, e.g. product:price:amount. */
  extraMeta?: [string, string][];
  ldPage?: object;
  ldDetail?: object | null;
  fallback?: FallbackPage;
  /** Leave out of the sitemap (duplicates that point their canonical elsewhere). */
  noSitemap?: boolean;
  lastmod?: string;
}

/** JSON for a <script> element: `<` escaped so text in the data can't close the element. */
const ldJson = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');

/** Sets title, description, canonical, Open Graph and Twitter tags, JSON-LD and the #root fallback in a built index.html. */
function withHead(html: string, head: { title: string; description: string; url: string; image?: string; ogType?: string; extraMeta?: [string, string][]; ldPage?: object; ldDetail?: object | null; fallbackHtml?: string }) {
  const t = escapeHtml(head.title);
  const d = escapeHtml(head.description);
  const u = escapeHtml(head.url);
  let out = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${t}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${u}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${d}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${u}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${t}$2`)
    .replace(/(<meta name="twitter:description" content=")[^"]*(")/, `$1${d}$2`);
  if (head.ogType) out = out.replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${escapeHtml(head.ogType)}$2`);
  if (head.image) {
    const img = escapeHtml(head.image);
    out = out
      .replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${img}$2`)
      .replace(/(<meta name="twitter:image" content=")[^"]*(")/, `$1${img}$2`);
    // The 1200x630 size in index.html describes the default card image only.
    if (!head.image.endsWith(DEFAULT_OG_IMAGE)) out = out.replace(/\s*<meta property="og:image:(?:width|height)" content="[^"]*" \/>/g, '');
  }
  const extra: string[] = [];
  for (const [prop, content] of head.extraMeta ?? []) extra.push(`<meta property="${escapeHtml(prop)}" content="${escapeHtml(content)}" />`);
  // One page-level JSON-LD (replaced by the app on navigation) and an optional entity block.
  out = out.replace(/<script type="application\/ld\+json" id="ld-page">[\s\S]*?<\/script>\s*/g, '');
  if (head.ldPage) extra.push(`<script type="application/ld+json" id="ld-page">${ldJson(head.ldPage)}</script>`);
  if (head.ldDetail) extra.push(`<script type="application/ld+json" id="ld-detail" data-prerendered="true">${ldJson(head.ldDetail)}</script>`);
  if (extra.length) out = out.replace('</head>', `  ${extra.join('\n  ')}\n</head>`);
  if (head.fallbackHtml) out = out.replace(/<div id="root">\s*<\/div>/, `<div id="root">${head.fallbackHtml}</div>`);
  return out;
}

// ---------------------------------------------------------------------------
// Page specs: every pre-rendered page with its head, JSON-LD and fallback content
// ---------------------------------------------------------------------------

const crumbLinks = (crumbs: Crumb[]): FallbackLink[] => crumbs.slice(0, -1).map(c => ({ href: c.path, label: c.name }));

const formatINR = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? `₹${n.toLocaleString('en-IN')}` : '');

/** Builds every page once per build (shared by the sitemap and the prerender plugins). */
let specsPromise: Promise<PageSpec[]> | null = null;
function collectPages(siteUrl: string): Promise<PageSpec[]> {
  specsPromise ??= buildPageSpecs(siteUrl.replace(/\/+$/, ''));
  return specsPromise;
}

async function buildPageSpecs(base: string): Promise<PageSpec[]> {
  const meta = readPageMeta();
  const today = new Date().toISOString().slice(0, 10);
  const specs: PageSpec[] = [];
  const temples = readTemples();
  const products = readProducts();
  const sevas = readSevas();
  const tracks = readTracks();
  const vedasMod = await loadTsModule('./src/data/vedas.ts');
  const scripturesMod = await loadTsModule('./src/data/scriptures/index.ts');
  const vedas: any[] = Array.isArray(vedasMod?.VEDAS) ? vedasMod.VEDAS : [];
  const topics: any[] = Array.isArray(scripturesMod?.SCRIPTURE_TOPICS) ? scripturesMod.SCRIPTURE_TOPICS.filter((t: any) => t?.slug && t?.name) : [];
  const groups: any[] = Array.isArray(scripturesMod?.SCRIPTURE_GROUPS) ? scripturesMod.SCRIPTURE_GROUPS : [];
  const topicBySlug = new Map(topics.map(t => [String(t.slug), t]));
  const vedaById = new Map(vedas.map(v => [String(v.id), v]));
  const scripturesDate = fileDate('./src/data/scriptures/index.ts') ?? today;

  // --- Module pages (home and PRERENDER_PAGES) ---
  const modulePages: [string, string[]][] = [['/', ['home']], ...Object.entries(PRERENDER_PAGES)];
  for (const [route, keys] of modulePages) {
    const m = keys.map(k => meta[k]).find(Boolean);
    if (!m) { console.warn(`[seo] prerender: no PAGE_META for ${route}`); continue; }
    const vedaId = route.startsWith('/vedic-scriptures/') ? route.split('/')[2] : null;
    const view = PAGE_VIEW[route] ?? (vedaId ? 'library' : 'home');
    const seo = VIEW_SEO[view] ?? VIEW_SEO.home;
    const content = MODULE_CONTENT[view];
    const faqs = PAGE_FAQS[view] ?? [];
    const title = pageTitle(m.title);
    const veda = vedaId ? vedaById.get(vedaId) : undefined;
    const crumbs = vedaId
      ? breadcrumbsFor('library', { name: veda?.name ?? m.title.split(' — ')[0], path: route })
      : breadcrumbsFor(view);
    const page: PageInput = {
      path: route,
      name: m.title,
      description: m.description,
      type: vedaId ? 'WebPage' : seo.type,
      about: vedaId ? [veda?.name ?? 'Vedas', 'Vedas'] : seo.about,
      breadcrumbs: crumbs,
      faqs,
      mainEntityId: vedaId && veda ? `${base}${route}#article` : undefined,
    };

    const sections: FallbackSection[] = [...(content?.sections ?? [])];
    let ldDetail: object | null = null;
    let related = content?.related ?? [];
    if (view === 'divyaMarga' && sevas.length) {
      sections.push({
        heading: 'Sevas open for booking',
        items: sevas.map(s => ({
          term: `${s.name} — ${[s.templeName, s.templeLocation].filter(Boolean).join(', ')}`,
          text: [formatINR(s.cost), s.duration, s.description].filter(Boolean).join(' · '),
        })),
      });
      ldDetail = graph(sevaListSchema(base, sevas, route));
    }
    if (view === 'mart' && products.length) {
      sections.push({
        heading: 'Products',
        items: products.map(p => ({ term: `${p.name} — ${formatINR(p.price)}`, text: [p.type, p.desc].filter(Boolean).join(' · ') })),
      });
      const withSlug = products.filter(productSlug);
      if (withSlug.length) related = [...related, ...withSlug.slice(0, 12).map(p => ({ href: productPath({ slug: productSlug(p)! }), label: String(p.name) }))];
    }
    if (view === 'meditationZone' && tracks.length) {
      sections.push({ heading: 'All tracks', items: tracks.map(t => ({ term: t.title, text: [t.deity, t.description].filter(Boolean).join(' · ') })) });
    }
    if (view === 'panchang') {
      const days = panchangPages().filter(p => p.key >= todayKeyIST()).slice(0, 7);
      related = [...days.map(p => ({ href: p.route, label: `Panchang for ${formatLongDate(p.date)}` })), ...related];
    }
    if (route === '/vedic-scriptures') {
      if (vedas.length) {
        sections.push({ heading: 'The four Vedas', items: vedas.map(v => ({ term: `${v.name} (${v.devanagari})`, text: String(v.epithet ?? '') })) });
        related = [...vedas.map(v => ({ href: `/vedic-scriptures/${v.id}`, label: String(v.name) })), ...related];
      }
      for (const g of groups) {
        const items = (Array.isArray(g.slugs) ? g.slugs : []).map((s: string) => topicBySlug.get(s)).filter(Boolean);
        if (items.length) sections.push({ heading: String(g.name), paragraphs: [String(g.blurb ?? '')], items: items.map((t: any) => ({ term: String(t.name), text: String(t.epithet ?? '') })) });
      }
      if (topics.length) related = [...related, ...topics.map(t => ({ href: scripturePath(t), label: String(t.name) }))];
    }
    if (veda) {
      const stats = (Array.isArray(veda.headline) ? veda.headline : []).map((s: any) => `${s.value} ${s.label}`).join(', ');
      sections.push({ heading: `About the ${veda.name}`, paragraphs: (Array.isArray(veda.overview) ? veda.overview : []).map(String) });
      if (Array.isArray(veda.funFacts) && veda.funFacts.length) sections.push({ heading: 'Did you know', items: veda.funFacts.map((f: any) => ({ text: String(f) })) });
      ldDetail = graph(scriptureArticleSchema(base, { slug: veda.id, name: veda.name, devanagari: veda.devanagari, metaTitle: m.title, metaDescription: m.description, reviewStatus: veda.reviewStatus }, { path: route, dateModified: fileDate('./src/data/vedas.ts') }));
      related = [{ href: '/vedic-scriptures', label: 'Vedic Scriptures' }, ...vedas.filter(v => v.id !== veda.id).map(v => ({ href: `/vedic-scriptures/${v.id}`, label: String(v.name) }))];
      if (stats) sections.unshift({ heading: 'At a glance', paragraphs: [stats] });
    }

    specs.push({
      route,
      title,
      description: fitDescription(m.description, veda ? [String(veda.epithet ?? '')] : content?.intro ?? []),
      ogType: veda ? 'article' : 'website',
      ldPage: pageGraph(base, page),
      ldDetail,
      lastmod: veda ? fileDate('./src/data/vedas.ts') : today,
      fallback: {
        eyebrow: veda ? 'Vedic Scriptures' : content?.eyebrow,
        h1: veda ? `${veda.name} (${veda.devanagari})` : content?.h1 ?? m.title,
        description: veda ? String(veda.epithet ?? m.description) : content?.intro[0] ?? m.description,
        sections: [...(veda ? [] : (content?.intro.slice(1) ?? []).map(p => ({ heading: '', paragraphs: [p] }))), ...sections],
        faqs,
        breadcrumbs: crumbLinks(crumbs),
        related,
        note: veda?.reviewStatus === 'pending-scholar-review' || view === 'library' ? 'This content is pending review by a Vedic scholar.' : content?.note,
      },
    });
  }

  // --- Panchang day pages ---
  const panchangFaqs = PAGE_FAQS.panchang;
  const days = panchangPages();
  days.forEach((p, i) => {
    const longDate = formatLongDate(p.date);
    const crumbs = breadcrumbsFor('panchang', { name: longDate, path: p.route });
    const links: FallbackLink[] = [];
    if (days[i - 1]) links.push({ href: days[i - 1].route, label: `Previous day: ${formatLongDate(days[i - 1].date)}` });
    if (days[i + 1]) links.push({ href: days[i + 1].route, label: `Next day: ${formatLongDate(days[i + 1].date)}` });
    links.push({ href: '/panchang', label: 'Today’s Panchang' }, { href: '/daily-sadhana', label: 'Daily Sadhana' });
    specs.push({
      route: p.route,
      title: p.title,
      description: truncate(p.description, 160),
      ogType: 'website',
      ldPage: pageGraph(base, {
        path: p.route,
        name: p.title.replace(` | ${SITE_NAME}`, ''),
        description: p.description,
        about: ['Panchang', 'Hindu calendar', ...(p.festivals.length ? p.festivals : [])],
        datePublished: today,
        dateModified: today,
        breadcrumbs: crumbs,
      }),
      lastmod: today,
      fallback: {
        eyebrow: 'Panchang · New Delhi (IST)',
        h1: `Panchang for ${longDate}`,
        description: p.description,
        facts: [...p.facts, ...(p.festivals.length ? [['Festivals', p.festivals.join(', ')] as [string, string]] : [])],
        sections: [{ heading: 'How this panchang is calculated', paragraphs: [MODULE_CONTENT.panchang.intro[1]] }],
        faqs: panchangFaqs,
        breadcrumbs: crumbLinks(crumbs),
        related: links,
      },
    });
  });

  // --- Temple pages ---
  const templesDate = fileDate('./public/data/temples.json') ?? today;
  const firstByKey = new Map<string, any>();
  for (const t of temples) {
    // The same temple listed twice (same name and place, or the same sthala puranam) points its canonical at the first.
    const keys = [`${String(t.name).trim().toLowerCase()}|${String(t.location ?? '').trim().toLowerCase()}`];
    const spSummary = String(t.sthalaPuranam?.summary ?? '').trim().toLowerCase();
    if (spSummary) keys.push(`sp|${spSummary}`);
    const first = keys.map(k => firstByKey.get(k)).find(Boolean);
    for (const k of keys) if (!firstByKey.has(k)) firstByKey.set(k, first ?? t);
    const tl = t as TempleLike & Record<string, any>;
    const route = templePath(tl);
    const name = String(t.name || 'Temple').trim();
    const sp = (t.sthalaPuranam && typeof t.sthalaPuranam === 'object') ? t.sthalaPuranam : null;
    const faqs = templeFaqs(tl);
    const titleOptions = [`${name} — history and sthala puranam`, `${name} — sthala puranam`, name].map(withSite);
    const title = titleOptions.find(o => o.length <= 65) ?? titleOptions[titleOptions.length - 1];
    const summary = String(sp?.summary || t.history || t.description || meta.templeDetail?.description || '');
    const description = fitDescription(summary, [t.deity ? `Deity: ${t.deity}` : '', t.location ? `Location: ${t.location}` : '', t.darshanTimings ? `Darshan ${t.darshanTimings}` : '']);
    const img = [t.imageUrl, t.image].find((s: any) => typeof s === 'string' && /^(https?:\/\/|\/)/.test(s));
    const crumbs = breadcrumbsFor('templeDetail', { name, path: route });
    const sameDeity = temples.filter(o => o !== t && o.deity && t.deity && String(o.deity).split(/[ (]/).some((w: string) => w.length > 3 && !/^Lord$|^Shri$/i.test(w) && String(t.deity).includes(w))).slice(0, 5);
    const sections: FallbackSection[] = [];
    if (sp?.summary) sections.push({ heading: 'Sthala puranam', paragraphs: [String(sp.summary)] });
    for (const s of Array.isArray(sp?.sections) ? sp.sections : []) {
      const heading = String(s?.title ?? s?.heading ?? '').trim();
      const paras = (Array.isArray(s?.paragraphs) ? s.paragraphs : [s?.text ?? s?.body ?? s?.content]).filter((x: any) => typeof x === 'string' && x.trim());
      if (heading || paras.length) sections.push({ heading: heading || 'Sthala puranam', paragraphs: paras });
    }
    const moments = (Array.isArray(sp?.keyMoments) ? sp.keyMoments : [])
      .map((k: any) => (typeof k === 'string' ? { text: k } : { term: String(k?.title ?? k?.label ?? k?.year ?? ''), text: String(k?.text ?? k?.description ?? k?.summary ?? '') }))
      .filter((k: any) => k.text || k.term);
    if (moments.length) sections.push({ heading: 'Key moments', items: moments });
    const isDuplicate = first && first !== t;
    specs.push({
      route,
      title: isDuplicate ? pageTitle(`${name} (${t.id})`) : title,
      description,
      canonical: isDuplicate ? templePath(first) : undefined,
      noSitemap: Boolean(isDuplicate),
      ogType: 'article',
      image: img ? `${base}${img.startsWith('/') ? '' : '/'}${img}` : undefined,
      ldPage: pageGraph(base, { path: route, name, description, type: 'ItemPage', about: ['Hindu temple', ...(t.deity ? [String(t.deity)] : [])], breadcrumbs: crumbs, image: img, mainEntityId: `${base}${route}#temple` }),
      ldDetail: graph(templeSchema(base, tl, route), faqs.length ? { '@type': 'FAQPage', '@id': `${base}${route}#faq`, mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) } : null),
      lastmod: templesDate,
      fallback: {
        eyebrow: 'Temple history',
        h1: name,
        description: String(t.history || sp?.summary || ''),
        facts: [
          ['Deity', String(t.deity ?? '')],
          ['Location', String(t.location ?? '')],
          ['Darshan timings', String(t.darshanTimings ?? '')],
          ['Best time to visit', String(t.bestTimeToVisit ?? '')],
        ],
        sections,
        faqs,
        breadcrumbs: crumbLinks(crumbs),
        related: [...sameDeity.map(o => ({ href: templePath(o), label: String(o.name) })), { href: '/paroksha-seva', label: 'Paroksha Seva' }],
      },
    });
  }

  // --- Product pages (/dharma-mart/<slug>), once products carry a slug ---
  const productsDate = fileDate('./public/data/products.json') ?? today;
  for (const p of products) {
    const slug = productSlug(p);
    if (!slug) continue;
    const pl = { ...p, slug } as ProductLike;
    const route = productPath(pl);
    const name = String(p.name).trim();
    const img = [p.imageUrl, p.image].find((s: any) => typeof s === 'string' && /^(https?:\/\/|\/)/.test(s));
    const crumbs = breadcrumbsFor('mart', { name, path: route });
    const description = fitDescription(String(p.detailedDesc || p.desc || ''), [typeof p.price === 'number' ? `${formatINR(p.price)} at the Dharma Mart` : '', p.type ? `Category: ${p.type}` : '', 'Pooja samagri and devotional products from Indian artisans and temples']);
    const sameType = products.filter(o => o !== p && o.type === p.type && productSlug(o)).slice(0, 6);
    specs.push({
      route,
      title: pageTitle(`${name} — Dharma Mart`).length <= 65 ? pageTitle(`${name} — Dharma Mart`) : pageTitle(name),
      description,
      ogType: 'product',
      image: img ? `${base}${img}` : undefined,
      extraMeta: typeof p.price === 'number' ? [['product:price:amount', String(p.price)], ['product:price:currency', 'INR']] : [],
      ldPage: pageGraph(base, { path: route, name, description, type: 'ItemPage', about: [String(p.type || 'Puja samagri')], breadcrumbs: crumbs, image: img, mainEntityId: `${base}${route}#product` }),
      ldDetail: graph(productSchema(base, pl, route)),
      lastmod: productsDate,
      fallback: {
        eyebrow: 'Dharma Mart',
        h1: name,
        description: String(p.detailedDesc || p.desc || ''),
        facts: [
          ['Price', formatINR(p.price)],
          ['Original price', typeof p.originalPrice === 'number' && p.originalPrice > p.price ? formatINR(p.originalPrice) : ''],
          ['Category', String(p.type ?? '')],
        ],
        breadcrumbs: crumbLinks(crumbs),
        related: [...sameType.map(o => ({ href: productPath({ slug: productSlug(o)! }), label: String(o.name) })), { href: '/dharma-mart', label: 'All products in the Dharma Mart' }],
      },
    });
  }

  // --- Vedic Scriptures topic pages (/vedic-scriptures/<slug>), when the data can be loaded ---
  const taken = new Set(specs.map(s => s.route));
  for (const t of topics) {
    const route = scripturePath(t);
    if (taken.has(route)) continue;
    const name = String(t.name);
    const faqs: Faq[] = Array.isArray(t.faqs) ? t.faqs.filter((f: any) => f?.q && f?.a) : [];
    const crumbs = breadcrumbsFor('library', { name, path: route });
    const description = fitDescription(String(t.metaDescription || t.epithet || ''), [String(t.epithet ?? '')]);
    const sections: FallbackSection[] = [];
    if (t.verse?.devanagari) sections.push({ heading: 'Verse', paragraphs: [String(t.verse.devanagari), String(t.verse.roman ?? ''), `${t.verse.meaning ?? ''} (${t.verse.reference ?? ''})`].filter(Boolean) });
    for (const s of Array.isArray(t.sections) ? t.sections : []) {
      sections.push({
        heading: String(s.title ?? ''),
        paragraphs: (Array.isArray(s.paragraphs) ? s.paragraphs : []).map(String),
        items: Array.isArray(s.points) ? s.points.map((pt: any) => ({ term: String(pt.term ?? ''), text: String(pt.text ?? '') })) : undefined,
      });
    }
    if (Array.isArray(t.keyTexts) && t.keyTexts.length) sections.push({ heading: 'Key texts', items: t.keyTexts.map((k: any) => ({ term: String(k.name ?? ''), text: String(k.note ?? '') })) });
    const related = (Array.isArray(t.related) ? t.related : [])
      .map((slug: string) => (topicBySlug.get(slug) ? { href: scripturePath({ slug }), label: String(topicBySlug.get(slug).name) } : vedaById.get(slug) ? { href: `/vedic-scriptures/${slug}`, label: String(vedaById.get(slug).name) } : null))
      .filter(Boolean) as FallbackLink[];
    specs.push({
      route,
      title: pageTitle(String(t.metaTitle || name)),
      description,
      ogType: 'article',
      ldPage: pageGraph(base, { path: route, name: String(t.metaTitle || name), description, about: [name, 'Hindu scriptures'], breadcrumbs: crumbs, faqs, mainEntityId: `${base}${route}#article`, dateModified: scripturesDate }),
      ldDetail: graph(scriptureArticleSchema(base, t, { path: route, dateModified: scripturesDate })),
      lastmod: scripturesDate,
      fallback: {
        eyebrow: 'Vedic Scriptures',
        h1: t.devanagari ? `${name} (${t.devanagari})` : name,
        description: String(t.epithet || t.metaDescription || ''),
        facts: Array.isArray(t.facts) ? t.facts.map((f: any) => [String(f.label ?? ''), String(f.value ?? '')] as [string, string]) : [],
        sections,
        faqs,
        breadcrumbs: crumbLinks(crumbs),
        related: [...related, { href: '/vedic-scriptures', label: 'Vedic Scriptures' }],
        note: t.reviewStatus === 'pending-scholar-review' ? 'This content is pending review by a Vedic scholar.' : undefined,
      },
    });
  }

  return specs;
}

/** llms-full.txt: the main text of the site in Markdown, for AI answer engines. */
async function llmsFullText(base: string, specs: PageSpec[]): Promise<string> {
  const lines: string[] = [
    `# ${SITE_NAME} — full text`,
    '',
    `> The main textual content of ${base}/ in one file: what each section offers, its FAQs, the Vedic Scriptures overviews (pending scholar review), temples, sevas and products. Generated at build time from the same data the site shows. Panchang values are calculated for New Delhi (IST) and are approximate.`,
    '',
  ];
  const section = (s: FallbackSection) => {
    if (s.heading) lines.push(`### ${s.heading}`, '');
    for (const p of s.paragraphs ?? []) if (p) lines.push(p, '');
    for (const i of s.items ?? []) lines.push(`- ${i.term ? `**${i.term}**${i.text ? ': ' : ''}` : ''}${i.text}`);
    if (s.items?.length) lines.push('');
  };
  const page = (spec: PageSpec) => {
    const f = spec.fallback;
    if (!f) return;
    lines.push(`## ${f.h1}`, '', `URL: ${base}${spec.route}`, '', f.description, '');
    for (const [k, v] of f.facts ?? []) if (v) lines.push(`- ${k}: ${v}`);
    if (f.facts?.length) lines.push('');
    for (const s of f.sections ?? []) section(s);
    if (f.faqs?.length) {
      lines.push('### Frequently asked questions', '');
      for (const q of f.faqs) lines.push(`**${q.q}**`, '', q.a, '');
    }
    if (f.note) lines.push(`_${f.note}_`, '');
  };
  // Module pages and scripture pages in full; temples and products as compact lists; panchang days left out (calculated daily).
  for (const s of specs) if (!s.route.startsWith('/temple/') && !s.route.startsWith('/panchang/') && !s.route.startsWith('/dharma-mart/')) page(s);
  const temples = specs.filter(s => s.route.startsWith('/temple/') && !s.noSitemap);
  if (temples.length) {
    lines.push('## Temples', '');
    for (const s of temples) {
      const f = s.fallback!;
      const fact = (k: string) => f.facts?.find(([l]) => l === k)?.[1];
      lines.push(`- [${f.h1}](${base}${s.route}) — ${[fact('Deity'), fact('Location')].filter(Boolean).join(', ')}. ${f.description}`.trim());
    }
    lines.push('');
  }
  const products = specs.filter(s => s.route.startsWith('/dharma-mart/'));
  if (products.length) {
    lines.push('## Dharma Mart products', '');
    for (const s of products) {
      const f = s.fallback!;
      lines.push(`- [${f.h1}](${base}${s.route}) — ${f.facts?.find(([l]) => l === 'Price')?.[1] ?? ''}. ${f.description}`.trim());
    }
    lines.push('');
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

/**
 * Writes a copy of the built index.html for each public page (module pages, temples,
 * panchang days, products and scripture topics) with the right head tags, JSON-LD and a
 * readable static fallback inside #root, so crawlers and AI engines see the page without
 * running JavaScript. The app replaces the fallback on load and keeps the tags in step on
 * navigation. Vercel serves dist/<path>/index.html at /<path> before applying rewrites.
 */
function prerenderPages(siteUrl: string) {
  let outDir = '';
  return {
    name: 'dharmasetu-prerender-pages',
    apply: 'build' as const,
    configResolved(config: any) { outDir = config.build.outDir; },
    async writeBundle(this: any) {
      const base = siteUrl.replace(/\/+$/, '');
      const abs = (p: string) => (/^https?:\/\//.test(p) ? p : `${base}${p.startsWith('/') ? '' : '/'}${p}`);
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf-8');
      const ogImage = (template.match(/<meta property="og:image" content="([^"]*)"/) || [])[1];
      const defaultImage = abs(ogImage || DEFAULT_OG_IMAGE);
      const specs = await collectPages(siteUrl);
      for (const spec of specs) {
        const html = withHead(template, {
          title: spec.title,
          description: spec.description,
          url: `${base}${spec.canonical ?? spec.route}`,
          image: spec.image ? abs(spec.image) : defaultImage,
          ogType: spec.ogType ?? 'website',
          extraMeta: spec.extraMeta,
          ldPage: spec.ldPage,
          ldDetail: spec.ldDetail,
          fallbackHtml: spec.fallback ? renderFallback(spec.fallback) : undefined,
        });
        const file = spec.route === '/' ? indexPath : path.join(outDir, ...spec.route.split('/').filter(Boolean).map(decodeURIComponent), 'index.html');
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html);
      }
      fs.writeFileSync(path.join(outDir, 'llms-full.txt'), await llmsFullText(base, specs));
    },
  };
}

/** Crawlers for AI answer engines that may read the site (a business decision: remove a name to opt out). */
const AI_CRAWLERS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended'];
const ROBOTS_DISALLOW = ['/admin/', '/api/', '/search/', '/my-bookings', '/settings', '/saved-insights'];

/**
 * Emits sitemap.xml and robots.txt at build time. The site address comes from
 * SITE_URL, or Vercel's VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL.
 */
function seoFiles(siteUrl: string) {
  return {
    name: 'dharmasetu-seo-files',
    apply: 'build' as const,
    async generateBundle(this: any) {
      const base = siteUrl.replace(/\/+$/, '');
      const specs = await collectPages(siteUrl);
      const today = new Date().toISOString().slice(0, 10);
      const urls = specs
        .filter(s => !s.noSitemap)
        .map(s => `  <url><loc>${escapeHtml(`${base}${s.route}`)}</loc><lastmod>${s.lastmod ?? today}</lastmod></url>`)
        .join('\n');
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
      const rules = ['Allow: /', ...ROBOTS_DISALLOW.map(p => `Disallow: ${p}`)].join('\n');
      const robots = [
        `User-agent: *\n${rules}`,
        `# AI answer engines (owner decision; remove a user-agent line to opt that crawler out)\n${AI_CRAWLERS.map(b => `User-agent: ${b}`).join('\n')}\n${rules}`,
        `Sitemap: ${base}/sitemap.xml`,
      ].join('\n\n');
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` });
    },
  };
}

/** Fills the site URL into index.html (absolute URLs in the site-wide JSON-LD and head tags). */
function siteUrlInHtml(siteUrl: string) {
  const base = siteUrl.replace(/\/+$/, '');
  return {
    name: 'dharmasetu-site-url',
    transformIndexHtml(html: string) {
      const site = ldJson(siteGraph(base));
      return html
        .replace(/<script type="application\/ld\+json" id="ld-site">[\s\S]*?<\/script>/, `<script type="application/ld+json" id="ld-site">${site}</script>`)
        .replace(/(<link rel="canonical" href=")\/(")/, `$1${base}/$2`)
        .replace(/(<meta property="og:url" content=")\/(")/, `$1${base}/$2`)
        .replace(/(<meta (?:property="og:image"|name="twitter:image") content=")(\/[^"]*)(")/g, `$1${base}$2$3`);
    },
  };
}

function mvpDashboardPath(req: any, res: any, next: () => void) {
  const url = (req.url || '').split('?')[0];
  if (url === '/mvp-dashboard' || url.startsWith('/mvp-dashboard/')) {
    res.statusCode = 302;
    res.setHeader('Location', '/admin/mvp-dashboard');
    return res.end();
  }
  if (url === '/admin/mvp-dashboard' || url === '/admin/mvp-dashboard/') req.url = '/admin/mvp-dashboard/index.html';
  next();
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '../', '');
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const siteUrl = env.SITE_URL || process.env.SITE_URL || (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000');
  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
      // Serve /data as static files in local development as a fallback
      middlewareMode: false,
      proxy: {
        '/api': {
          target: 'http://localhost:5000',
          changeOrigin: true,
          secure: false,
        },
        '/ws': {
          target: 'ws://localhost:5000',
          ws: true,
          changeOrigin: true,
        },
      },
    },
    preview: {
      port: 4173,
      host: '0.0.0.0',
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        // Single source for the web app manifest (emitted as /manifest.webmanifest and linked automatically).
        manifest: {
          name: 'Dharma Setu',
          short_name: 'Dharma Setu',
          description: 'Bridging Faith & Technology: Paroksha Seva, Dharma Mart, Dharma Gurukul and Meditation Zone.',
          theme_color: '#440523',
          background_color: '#440523',
          display: 'standalone',
          start_url: '/',
          scope: '/',
          orientation: 'any',
          categories: ['lifestyle', 'education'],
          lang: 'en',
          icons: [
            { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
            { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          // Prerendered per-page HTML (dist/<page>/index.html) is for crawlers; the SW serves the root shell.
          globIgnores: ['**/node_modules/**/*', '*/**/index.html'],
          // The MVP dashboard and the API are not part of the single-page app.
          navigateFallbackDenylist: [/^\/admin\//, /^\/mvp-dashboard/, /^\/api\//, /^\/sitemap\.xml$/, /^\/robots\.txt$/, /^\/llms(-full)?\.txt$/],
          runtimeCaching: [
            {
              urlPattern: /\/data\/.*/,
              // Network first so a deploy's new data shows at once; the cache is the offline fallback.
              handler: 'NetworkFirst',
              options: {
                cacheName: 'dharma-data-cache',
                networkTimeoutSeconds: 4,
                expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
              },
            },
          ],
        },
      }),
      siteUrlInHtml(siteUrl),
      seoFiles(siteUrl),
      prerenderPages(siteUrl),
      // In `vite preview`, serve dist/<path>/index.html at /<path> (no trailing slash) like Vercel does
      {
        name: 'preview-prerendered-pages',
        configurePreviewServer(server) {
          const outDir = server.config.build.outDir;
          server.middlewares.use((req, _res, next) => {
            const url = (req.url || '').split('?')[0];
            if (url.length > 1 && !url.endsWith('/') && !path.extname(url)) {
              const rel = decodeURIComponent(url).replace(/^\/+/, '');
              const file = path.resolve(outDir, rel, 'index.html');
              if (file.startsWith(path.resolve(outDir) + path.sep) && fs.existsSync(file)) req.url = `${url}/index.html`;
            }
            next();
          });
        },
      },
      // Serve the MVP dashboard at /admin/mvp-dashboard in dev and preview (old /mvp-dashboard links redirect there)
      {
        name: 'mvp-dashboard-path',
        configureServer(server) {
          server.middlewares.use(mvpDashboardPath);
        },
        configurePreviewServer(server) {
          server.middlewares.use(mvpDashboardPath);
        },
      },
      // Custom plugin to serve the frontend public data directory at /data/*
      {
        name: 'serve-data-directory',
        configureServer(server) {
          server.middlewares.use('/data', (req, res, next) => {
            const dataDir = path.resolve(__dirname, './public/data');
            const filePath = path.join(dataDir, req.url || '');

            // Security: ensure we don't escape the data directory
            if (!filePath.startsWith(dataDir)) {
              res.statusCode = 403;
              res.end('Forbidden');
              return;
            }

            if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
              const content = fs.readFileSync(filePath);
              const ext = path.extname(filePath).toLowerCase();
              const mimeTypes: Record<string, string> = {
                '.json': 'application/json',
                '.txt': 'text/plain',
                '.html': 'text/html',
              };
              res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
              res.setHeader('Cache-Control', 'no-cache');
              res.end(content);
            } else {
              res.statusCode = 404;
              res.end('Not Found');
            }
          });
        },
      },
    ],
    define: {
      // API keys are now handled server-side only. Never expose secrets in the frontend bundle.
      'process.env.NODE_ENV': JSON.stringify(mode),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      }
    },
    build: {
      outDir: path.resolve(__dirname, '../dist'),
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react') || id.includes('node_modules/motion')) {
              return 'vendor';
            }
            if (id.includes('/src/services/aiService')) {
              return 'ai';
            }
            if (id.includes('/src/data/')) {
              return 'data';
            }
          },
        },
      },
    },
  };
});
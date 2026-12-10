/**
 * schema.org JSON-LD builders for Dharma Setu.
 *
 * Used in two places with the same output:
 *   - at build time by vite.config.ts, which writes the JSON-LD into each pre-rendered page,
 *   - at run time through useStructuredData(), which replaces it as the visitor navigates.
 *
 * Pure functions, no browser APIs. Every builder takes the site origin (`base`, no trailing
 * slash) so URLs are absolute. Inputs are read defensively: data files are still gaining
 * fields (product `slug`, temple `sthalaPuranam`), so a missing field means the property
 * is left out rather than guessed.
 *
 * Google only honours FAQPage markup for questions and answers that are visible on the page:
 * pass only FAQs the page renders.
 */
import type { Faq } from './faqs';

export const SITE_NAME = 'Dharma Setu';
export const SITE_LOGO = '/brand/dharmasetu-primary-logo.png';
export const DEFAULT_OG_IMAGE = '/brand/og-image.png';
export const SITE_LANGUAGE = 'en-IN';

type Json = Record<string, unknown>;

const clean = (s: unknown): string => (typeof s === 'string' ? s.replace(/\s+/g, ' ').trim() : '');
const trimBase = (base: string) => base.replace(/\/+$/, '');

/** Absolute URL for a path or URL. */
export const absUrl = (base: string, p: string): string =>
  /^https?:\/\//.test(p) ? p : `${trimBase(base)}${p.startsWith('/') ? '' : '/'}${p}`;

export const orgId = (base: string) => `${trimBase(base)}/#organization`;
export const websiteId = (base: string) => `${trimBase(base)}/#website`;

/** Wraps nodes in one JSON-LD document. Empty nodes are dropped. */
export const graph = (...nodes: (Json | null | undefined | false)[]): Json => ({
  '@context': 'https://schema.org',
  '@graph': nodes.filter(Boolean) as Json[],
});

// ---------------------------------------------------------------------------
// Site-wide
// ---------------------------------------------------------------------------

/** No sameAs: the site has no official social profiles yet. Add them here when it does. */
export const organizationSchema = (base: string): Json => ({
  '@type': 'Organization',
  '@id': orgId(base),
  name: SITE_NAME,
  url: `${trimBase(base)}/`,
  logo: { '@type': 'ImageObject', url: absUrl(base, SITE_LOGO) },
  description:
    'Dharma Setu brings Sanatana Dharma online: Paroksha Seva remote poojas, the Dharma Mart, Dharma Gurukul learning and a Meditation Zone.',
});

/** The site's search lives at /search/<query> (view "search"). */
export const websiteSchema = (base: string): Json => ({
  '@type': 'WebSite',
  '@id': websiteId(base),
  name: SITE_NAME,
  url: `${trimBase(base)}/`,
  inLanguage: SITE_LANGUAGE,
  publisher: { '@id': orgId(base) },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${trimBase(base)}/search/{search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
});

export const siteGraph = (base: string): Json => graph(organizationSchema(base), websiteSchema(base));

// ---------------------------------------------------------------------------
// Page-level
// ---------------------------------------------------------------------------

export interface Crumb {
  name: string;
  /** Site path, e.g. "/paroksha-seva". */
  path: string;
}

export const breadcrumbSchema = (base: string, crumbs: Crumb[]): Json | null =>
  crumbs.length < 2
    ? null
    : {
        '@type': 'BreadcrumbList',
        '@id': `${absUrl(base, crumbs[crumbs.length - 1].path)}#breadcrumb`,
        itemListElement: crumbs.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.name,
          item: absUrl(base, c.path),
        })),
      };

export const faqSchema = (base: string, path: string, faqs: Faq[] | undefined): Json | null =>
  !faqs?.length
    ? null
    : {
        '@type': 'FAQPage',
        '@id': `${absUrl(base, path)}#faq`,
        mainEntity: faqs.map(f => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      };

export type PageType = 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ItemPage' | 'FAQPage';

export interface PageInput {
  path: string;
  name: string;
  description: string;
  type?: PageType;
  /** Topics the page is about, as plain names ("Panchang") or schema objects. */
  about?: (string | Json)[];
  image?: string;
  datePublished?: string;
  dateModified?: string;
  breadcrumbs?: Crumb[];
  faqs?: Faq[];
  /** @id of the main entity on the page (temple, product, article), if any. */
  mainEntityId?: string;
}

const thing = (a: string | Json): Json => (typeof a === 'string' ? { '@type': 'Thing', name: a } : a);

export const webPageSchema = (base: string, p: PageInput): Json => {
  const url = absUrl(base, p.path);
  const node: Json = {
    '@type': p.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: clean(p.name),
    description: clean(p.description),
    inLanguage: SITE_LANGUAGE,
    isPartOf: { '@id': websiteId(base) },
    publisher: { '@id': orgId(base) },
  };
  if (p.about?.length) node.about = p.about.map(thing);
  if (p.image) node.primaryImageOfPage = { '@type': 'ImageObject', url: absUrl(base, p.image) };
  if (p.datePublished) node.datePublished = p.datePublished;
  if (p.dateModified) node.dateModified = p.dateModified;
  if (p.breadcrumbs && p.breadcrumbs.length >= 2) node.breadcrumb = { '@id': `${url}#breadcrumb` };
  if (p.mainEntityId) node.mainEntity = { '@id': p.mainEntityId };
  return node;
};

/** WebPage + BreadcrumbList + FAQPage (when the page shows FAQs) as one graph. */
export const pageGraph = (base: string, p: PageInput, ...extra: (Json | null | undefined)[]): Json =>
  graph(webPageSchema(base, p), breadcrumbSchema(base, p.breadcrumbs ?? []), faqSchema(base, p.path, p.faqs), ...extra);

// ---------------------------------------------------------------------------
// Route descriptions: page type, topic and breadcrumb parent for each view
// ---------------------------------------------------------------------------

export interface ViewSeo {
  /** Breadcrumb name. */
  label: string;
  path: string;
  type: PageType;
  about: string[];
  /** Parent view for breadcrumbs (home is implied). */
  parent?: string;
}

/** Keyed by internal view (routes.ts). Paths match routeToPath(). */
export const VIEW_SEO: Record<string, ViewSeo> = {
  home: { label: 'Home', path: '/', type: 'WebPage', about: ['Sanatana Dharma', 'Hinduism'] },
  divyaMarga: { label: 'Paroksha Seva', path: '/paroksha-seva', type: 'CollectionPage', about: ['Puja', 'Hindu temple worship', 'Sankalpa'] },
  mart: { label: 'Dharma Mart', path: '/dharma-mart', type: 'CollectionPage', about: ['Puja samagri', 'Hindu devotional items'] },
  knowledge: { label: 'Dharma Gurukul', path: '/dharma-gurukul', type: 'CollectionPage', about: ['Hindu scriptures', 'Sanatana Dharma'] },
  meditationZone: { label: 'Meditation Zone', path: '/meditation-zone', type: 'CollectionPage', about: ['Dhyana', 'Meditation', 'Mantra'] },
  chantingZone: { label: 'Chanting Zone', path: '/chanting-zone', type: 'WebPage', about: ['Japa', 'Mantra', 'Japamala'], parent: 'meditationZone' },
  dailySadhana: { label: 'Daily Sadhana', path: '/daily-sadhana', type: 'WebPage', about: ['Sadhana', 'Hindu daily practice'] },
  library: { label: 'Vedic Scriptures', path: '/vedic-scriptures', type: 'CollectionPage', about: ['Vedas', 'Hindu scriptures'] },
  panchang: { label: 'Panchang', path: '/panchang', type: 'WebPage', about: ['Panchang', 'Hindu calendar'] },
  templeDetail: { label: 'Temple', path: '/temple', type: 'ItemPage', about: ['Hindu temple'] },
  satsang: { label: 'Satsang Community', path: '/satsang', type: 'CollectionPage', about: ['Satsang', 'Hindu community'] },
  explore: { label: 'Explore', path: '/explore', type: 'CollectionPage', about: ['Sanatana Dharma'] },
  privacy: { label: 'Privacy Policy', path: '/privacy', type: 'WebPage', about: ['Privacy policy'] },
  search: { label: 'Search', path: '/search', type: 'WebPage', about: [] },
};

/** Breadcrumbs for a view, ending with the page itself (`leaf` names a detail page). */
export const breadcrumbsFor = (view: string, leaf?: Crumb): Crumb[] => {
  const crumbs: Crumb[] = [{ name: 'Home', path: '/' }];
  const seo = VIEW_SEO[view];
  if (view === 'home' || !seo) return leaf ? [...crumbs, leaf] : crumbs;
  const parent = seo.parent ? VIEW_SEO[seo.parent] : undefined;
  if (parent) crumbs.push({ name: parent.label, path: parent.path });
  // Detail views whose list page is not live (temples) have no list crumb.
  if (view !== 'templeDetail') crumbs.push({ name: seo.label, path: seo.path });
  if (leaf && leaf.path !== crumbs[crumbs.length - 1].path) crumbs.push(leaf);
  return crumbs;
};

// ---------------------------------------------------------------------------
// Entities
// ---------------------------------------------------------------------------

/** "6:00 AM - 8:00 PM" -> "Mo-Su 06:00-20:00"; anything else -> undefined. */
export const openingHoursFrom = (timings: unknown): string | undefined => {
  const m = /^\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*(?:-|–|—|to)\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)\s*$/i.exec(clean(timings));
  if (!m) return undefined;
  const to24 = (h: string, min: string | undefined, ap: string) => {
    let hour = Number(h) % 12;
    if (ap.toUpperCase() === 'PM') hour += 12;
    return `${String(hour).padStart(2, '0')}:${min ?? '00'}`;
  };
  return `Mo-Su ${to24(m[1], m[2], m[3])}-${to24(m[4], m[5], m[6])}`;
};

/** "Prabhas Patan, Veraval, Gujarat" -> PostalAddress (last part is the state). */
export const addressFrom = (location: unknown): Json | undefined => {
  const parts = clean(location).split(',').map(s => s.trim()).filter(Boolean);
  if (!parts.length) return undefined;
  const region = parts.length > 1 ? parts[parts.length - 1] : undefined;
  const locality = parts.length > 1 ? parts.slice(0, -1).join(', ') : parts[0];
  return { '@type': 'PostalAddress', addressLocality: locality, ...(region ? { addressRegion: region } : {}), addressCountry: 'IN' };
};

export interface TempleLike {
  id?: string | number;
  name?: string;
  location?: string;
  history?: string;
  description?: string;
  deity?: string;
  lat?: number;
  lng?: number;
  darshanTimings?: string;
  imageUrl?: string;
  image?: string;
  sthalaPuranam?: { summary?: string; faqs?: Faq[] };
}

export const templePath = (t: TempleLike) => `/temple/${encodeURIComponent(String(t.id))}`;

/** HinduTemple (a PlaceOfWorship) for /temple/<id>. */
export const templeSchema = (base: string, t: TempleLike, path = templePath(t)): Json => {
  const url = absUrl(base, path);
  const img = [t.imageUrl, t.image].find(s => typeof s === 'string' && /^(https?:\/\/|\/)/.test(s));
  const node: Json = {
    '@type': 'HinduTemple',
    '@id': `${url}#temple`,
    name: clean(t.name) || 'Temple',
    url,
  };
  const description = clean(t.sthalaPuranam?.summary) || clean(t.history) || clean(t.description);
  if (description) node.description = description;
  const address = addressFrom(t.location);
  if (address) node.address = address;
  if (typeof t.lat === 'number' && typeof t.lng === 'number' && Number.isFinite(t.lat) && Number.isFinite(t.lng)) {
    node.geo = { '@type': 'GeoCoordinates', latitude: t.lat, longitude: t.lng };
  }
  if (img) node.image = absUrl(base, img);
  const hours = openingHoursFrom(t.darshanTimings);
  if (hours) node.openingHours = hours;
  if (clean(t.deity)) node.keywords = clean(t.deity);
  return node;
};

/** Visible sthala puranam FAQs of a temple, if the data has them. */
export const templeFaqs = (t: TempleLike): Faq[] =>
  Array.isArray(t.sthalaPuranam?.faqs) ? t.sthalaPuranam!.faqs!.filter(f => clean(f?.q) && clean(f?.a)) : [];

export interface ProductLike {
  id?: string | number;
  slug?: string;
  name?: string;
  price?: number;
  originalPrice?: number;
  desc?: string;
  detailedDesc?: string;
  type?: string;
  imageUrl?: string;
  image?: string;
  inStock?: boolean;
  stock?: number;
}

export const productPath = (p: ProductLike) => `/dharma-mart/${encodeURIComponent(String(p.slug))}`;

/** Product with an INR offer. Availability only when the data says so. */
export const productSchema = (base: string, p: ProductLike, path = productPath(p)): Json => {
  const url = absUrl(base, path);
  const img = [p.imageUrl, p.image].find(s => typeof s === 'string' && /^(https?:\/\/|\/)/.test(s));
  const node: Json = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: clean(p.name) || 'Product',
    url,
    // No `brand`: items come from artisans and temples; Dharma Setu is the seller (see offers).
  };
  const description = clean(p.detailedDesc) || clean(p.desc);
  if (description) node.description = description;
  if (img) node.image = absUrl(base, img);
  if (clean(p.type)) node.category = clean(p.type);
  if (p.id != null) node.sku = String(p.id);
  if (typeof p.price === 'number' && Number.isFinite(p.price)) {
    const offer: Json = { '@type': 'Offer', url, price: p.price.toFixed(2), priceCurrency: 'INR', seller: { '@id': orgId(base) } };
    const inStock = typeof p.inStock === 'boolean' ? p.inStock : typeof p.stock === 'number' ? p.stock > 0 : undefined;
    if (inStock !== undefined) offer.availability = inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock';
    node.offers = offer;
  }
  return node;
};

export interface SevaLike {
  id?: string | number;
  name?: string;
  description?: string;
  category?: string;
  cost?: number;
  duration?: string;
  templeName?: string;
  templeLocation?: string;
  imageUrl?: string;
}

/** A Paroksha Seva as a Service offered by Dharma Setu, priced in INR. */
export const sevaSchema = (base: string, s: SevaLike, pagePath = '/paroksha-seva'): Json => {
  const node: Json = {
    '@type': 'Service',
    '@id': `${absUrl(base, pagePath)}#seva-${encodeURIComponent(String(s.id ?? clean(s.name)))}`,
    name: clean(s.name) || 'Seva',
    serviceType: clean(s.category) || 'Puja',
    provider: { '@id': orgId(base) },
    areaServed: { '@type': 'Country', name: 'India' },
    url: absUrl(base, pagePath),
  };
  const where = [clean(s.templeName), clean(s.templeLocation)].filter(Boolean).join(', ');
  const description = [clean(s.description), where ? `Performed at ${where}.` : ''].filter(Boolean).join(' ');
  if (description) node.description = description;
  if (typeof s.imageUrl === 'string' && /^(https?:\/\/|\/)/.test(s.imageUrl)) node.image = absUrl(base, s.imageUrl);
  if (typeof s.cost === 'number' && Number.isFinite(s.cost)) {
    node.offers = { '@type': 'Offer', price: s.cost.toFixed(2), priceCurrency: 'INR', url: absUrl(base, pagePath) };
  }
  return node;
};

/** ItemList of sevas for the Paroksha Seva page. */
export const sevaListSchema = (base: string, sevas: SevaLike[], pagePath = '/paroksha-seva'): Json | null =>
  !sevas.length
    ? null
    : {
        '@type': 'ItemList',
        '@id': `${absUrl(base, pagePath)}#sevas`,
        name: 'Sevas open for booking',
        numberOfItems: sevas.length,
        itemListElement: sevas.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: sevaSchema(base, s, pagePath) })),
      };

export interface ScriptureLike {
  slug: string;
  name: string;
  metaTitle?: string;
  metaDescription?: string;
  epithet?: string;
  devanagari?: string;
  reviewStatus?: string;
  faqs?: Faq[];
}

export const scripturePath = (s: { slug: string }) => `/vedic-scriptures/${encodeURIComponent(s.slug)}`;

/**
 * Article about one scripture (a Veda or a topic page). `about` names the work itself as a
 * CreativeWork. Content pending scholar review says so in `creativeWorkStatus`.
 */
export const scriptureArticleSchema = (base: string, s: ScriptureLike, opts: { path?: string; dateModified?: string; image?: string } = {}): Json => {
  const path = opts.path ?? scripturePath(s);
  const url = absUrl(base, path);
  const node: Json = {
    '@type': 'Article',
    '@id': `${url}#article`,
    headline: clean(s.metaTitle) || clean(s.name),
    name: clean(s.name),
    url,
    inLanguage: SITE_LANGUAGE,
    author: { '@id': orgId(base) },
    publisher: { '@id': orgId(base) },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    about: {
      '@type': 'CreativeWork',
      name: clean(s.name),
      ...(clean(s.devanagari) ? { alternateName: clean(s.devanagari) } : {}),
      genre: 'Hindu scripture',
    },
  };
  const description = clean(s.metaDescription) || clean(s.epithet);
  if (description) node.description = description;
  if (opts.dateModified) node.dateModified = opts.dateModified;
  if (opts.image) node.image = absUrl(base, opts.image);
  if (s.reviewStatus === 'pending-scholar-review') node.creativeWorkStatus = 'Pending scholar review';
  return node;
};

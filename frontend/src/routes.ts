/**
 * Central routing, SEO and MVP-scope configuration.
 *
 * The app used hash routing (`#/mart`). Pages now live at real, crawlable
 * addresses (`/dharma-mart`). Old hash links still work: the router converts
 * them to the matching path on load and whenever a component sets
 * `window.location.hash`.
 */

export interface Route {
  view: string;
  id: string | null;
}

/** Public path slug -> internal route ("view" or "view/id"). */
const SLUG_TO_ROUTE: Record<string, string> = {
  'paroksha-seva': 'divyaMarga',
  'daily-sadhana': 'dailySadhana',
  'my-bookings': 'divyaMarga/bookings',
  'dharma-mart': 'mart',
  'dharma-gurukul': 'knowledge',
  'meditation-zone': 'meditationZone',
  'vedic-scriptures': 'library',
  'temple-histories': 'temples',
  'temple': 'templeDetail',
  'event': 'eventDetail',
  'read': 'bookReader',
  'saved-insights': 'savedInsights',
  'state-sanctuary': 'stateSanctuary',
  'temple-restoration': 'restorationSanctuary',
  'submit-temple': 'restorationSubmission',
  'chakra-sanctuary': 'chakraSanctuary',
  'yatra-planner': 'yatraPlanner',
  'chanting-zone': 'chantingZone',
  'cosmic-alignment': 'cosmos',
  'pooja-services': 'poojas',
  'yatras': 'yatras',
  'admin': 'dashboard',
};

/** Internal route -> public path slug (reverse of the map above). */
const ROUTE_TO_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(SLUG_TO_ROUTE).map(([slug, route]) => [route, slug]),
);

/** Old names that should land on their renamed page. */
const LEGACY_VIEWS: Record<string, string> = {
  divyamarga: 'divyaMarga',
  profile: 'settings',
};

const splitRoute = (raw: string): Route => {
  const clean = raw.replace(/^#/, '').split(/[?]/)[0].replace(/^\/+|\/+$/g, '').replace(/\/{2,}/g, '/');
  if (!clean) return { view: 'home', id: null };
  const [first, ...rest] = clean.split('/');
  const view = LEGACY_VIEWS[first.toLowerCase()] ?? first;
  const id = rest.length ? decodeURIComponent(rest.join('/')) : null;
  // Daily Sadhana used to be a tab of Paroksha Seva (`#/divyaMarga/sadhana`).
  if (view === 'divyaMarga' && id === 'sadhana') return { view: 'dailySadhana', id: null };
  return { view, id };
};

/** Convert an internal route (as used by `setView` / hash links) to a public path. */
export const routeToPath = (view: string, id?: string | number | null): string => {
  const { view: v, id: parsedId } = splitRoute(id != null && id !== '' ? `${view}/${id}` : view);
  if (v === 'home') return '/';
  const full = parsedId ? `${v}/${parsedId}` : v;
  if (ROUTE_TO_SLUG[full]) return `/${ROUTE_TO_SLUG[full]}`;
  const slug = ROUTE_TO_SLUG[v] ?? v;
  return parsedId ? `/${slug}/${encodeURIComponent(parsedId)}` : `/${slug}`;
};

/** Convert a public path to an internal route. */
export const pathToRoute = (pathname: string): Route => {
  const clean = pathname.replace(/^\/+|\/+$/g, '');
  if (!clean || clean === 'index.html') return { view: 'home', id: null };
  const [first, ...rest] = clean.split('/');
  const mapped = SLUG_TO_ROUTE[first.toLowerCase()];
  if (mapped) {
    const base = splitRoute(mapped);
    return rest.length ? { view: base.view, id: decodeURIComponent(rest.join('/')) } : base;
  }
  return splitRoute(clean);
};

/** Parse a legacy hash such as `#/mart` or `#/temples/3`. Returns null for in-page anchors. */
export const hashToRoute = (hash: string): Route | null => {
  if (!hash || hash === '#' || !hash.startsWith('#/')) return null;
  // Public slugs work in hashes too (e.g. `#/daily-sadhana`).
  return pathToRoute(hash.slice(1).split('?')[0]);
};

// ---------------------------------------------------------------------------
// MVP scope
// ---------------------------------------------------------------------------

/**
 * Views that are live in the MVP. Everything else shows a "Coming soon" page
 * until temples and partners are onboarded. Edit this list to launch a module.
 */
export const MVP_LIVE_VIEWS = new Set<string>([
  'home',
  'divyaMarga',      // Paroksha Seva
  'mart',            // Dharma Mart
  'knowledge',       // Dharma Gurukul
  'meditationZone',  // Meditation Zone
  'chantingZone',    // Chanting Zone (part of Meditation Zone experience)
  'dailySadhana',    // Daily Sadhana (owner-requested R3)
  'library',         // Vedic Scriptures (owner-requested R6; content pending scholar review)
  // Supporting pages the live modules link to
  'templeDetail',
  'eventDetail',
  'bookReader',
  'search',
  'settings',
  'savedInsights',
  'dashboard',
  'explore',
  'privacy',
  'panchang',        // Panchang day pages (owner request): /panchang and /panchang/YYYY-MM-DD
]);

/** Sub-routes of live views that are not live yet. */
const COMING_SOON_SUBROUTES = new Set<string>([]);

export const isLive = (view: string, id?: string | null): boolean => {
  if (id && COMING_SOON_SUBROUTES.has(`${view}/${id}`)) return false;
  return MVP_LIVE_VIEWS.has(view);
};

// ---------------------------------------------------------------------------
// Page metadata (titles and descriptions for search engines and sharing)
// ---------------------------------------------------------------------------

export interface PageMeta {
  title: string;
  description: string;
}

const SITE = 'Dharma Setu';
const DEFAULT_DESCRIPTION =
  'Dharma Setu brings Sanatana Dharma online: Paroksha Seva remote poojas, the Dharma Mart, Dharma Gurukul learning and a Meditation Zone.';

export const PAGE_META: Record<string, PageMeta> = {
  home: { title: `${SITE} — Sanatana Dharma, online`, description: DEFAULT_DESCRIPTION },
  divyaMarga: {
    title: 'Paroksha Seva — remote poojas and sevas',
    description: 'Book poojas, archanas and sevas at temples across India from wherever you are, with sankalpa in your name.',
  },
  dailySadhana: {
    title: 'Daily Sadhana',
    description: 'A short daily practice: light a diya, chant japa, reflect on a verse and keep your streak going.',
  },
  mart: {
    title: 'Dharma Mart — sacred and satvik essentials',
    description: 'Pooja samagri, temple prasadam and eco-friendly devotional products from Indian artisans and temples.',
  },
  knowledge: {
    title: 'Dharma Gurukul — learn Sanatana Dharma',
    description: 'Courses, stories and texts on Sanatana Dharma, from the Vedas and Itihasas to daily practice.',
  },
  meditationZone: {
    title: 'Meditation Zone — dhyana and pranayama',
    description: 'Guided dhyana, pranayama and mantra meditation sessions rooted in the yogic tradition.',
  },
  chantingZone: {
    title: 'Chanting Zone — japa and slokas',
    description: 'Learn and chant sacred mantras and slokas with meanings, audio and a 108-bead japa counter.',
  },
  temples: {
    title: 'Temple Histories and Sthala Puranams',
    description: 'The history and sthala puranam of temples across Bharat.',
  },
  templeDetail: {
    title: 'Temple history',
    description: 'History, sthala puranam and darshan details for this temple.',
  },
  library: {
    title: 'Vedic Scriptures — Rig, Yajur, Sama and Atharva Veda',
    description: 'Overviews of the four Vedas: their structure, suktas, rishis and deities.',
  },
  'library/rigveda': {
    title: 'Rigveda — 10 mandalas, 1,028 suktas, rishis and deities',
    description: 'The Rigveda: its mandalas and family books, shakhas, notable suktas such as the Gayatri Mantra, and its deities.',
  },
  'library/yajurveda': {
    title: 'Yajurveda — Shukla and Krishna branches',
    description: 'The Yajurveda: Vajasaneyi and Taittiriya Samhitas, Shri Rudram, the Isha Upanishad and the adhvaryu priest.',
  },
  'library/samaveda': {
    title: 'Samaveda — the Veda of chants',
    description: 'The Samaveda: archikas and ganas, surviving shakhas, the Chandogya and Kena Upanishads, and the udgatr priest.',
  },
  'library/atharvaveda': {
    title: 'Atharvaveda — 20 kandas, 730 suktas',
    description: 'The Atharvaveda: Shaunaka and Paippalada shakhas, the Bhumi Sukta, and the Mundaka, Mandukya and Prashna Upanishads.',
  },
  satsang: { title: 'Satsang Community', description: 'Join conversations with fellow devotees.' },
  explore: { title: 'Explore Dharma Setu', description: DEFAULT_DESCRIPTION },
  search: { title: 'Search', description: DEFAULT_DESCRIPTION },
  settings: { title: 'Your profile', description: DEFAULT_DESCRIPTION },
  privacy: {
    title: 'Privacy Policy',
    description: 'How Dharma Setu collects, uses and protects your personal and spiritual data.',
  },
  panchang: {
    title: 'Today’s Panchang — tithi, nakshatra, muhurat',
    description: 'Daily panchang for New Delhi (IST): tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu kaal, Abhijit muhurat and the vrata of the day.',
  },
};

// ---------------------------------------------------------------------------
// Panchang day pages (/panchang/YYYY-MM-DD). Pure helpers, also used by vite.config.ts.
// ---------------------------------------------------------------------------

const WEEKDAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const pad2 = (n: number) => String(n).padStart(2, '0');

/** Local calendar date -> "YYYY-MM-DD". */
export const toDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;

/** "YYYY-MM-DD" -> local noon on that date, or null if it isn't a real date (1900–2100). */
export const parseDateKey = (key?: string | null): Date | null => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key ?? '');
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  if (y < 1900 || y > 2100) return null;
  const date = new Date(y, mo, d, 12, 0, 0, 0);
  return date.getFullYear() === y && date.getMonth() === mo && date.getDate() === d ? date : null;
};

/** Today's date in India (IST) as "YYYY-MM-DD", whatever the visitor's time zone. */
export const todayKeyIST = (now: Date = new Date()): string => {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
};

/** "Thursday, 10 December 2026". */
export const formatLongDate = (date: Date): string =>
  `${WEEKDAYS_EN[date.getDay()]}, ${date.getDate()} ${MONTHS_EN[date.getMonth()]} ${date.getFullYear()}`;

/** Page title for one day's panchang. */
export const panchangTitle = (date: Date): string =>
  `Panchang for ${formatLongDate(date)} — tithi, nakshatra, muhurat | ${SITE}`;

/** Human names for modules, used on the "Coming soon" page. */
export const MODULE_NAMES: Record<string, string> = {
  temples: 'Divya Darshan',
  poojas: 'Pooja Services',
  yatras: 'Pilgrimage Yatras',
  events: 'Festivals and Events',
  dailySadhana: 'Daily Sadhana',
  library: 'Vedic Scriptures',
  stateSanctuary: 'State Sanctuary',
  cosmos: 'Cosmic Alignment',
  restorationSanctuary: 'Temple Restoration',
  restorationSubmission: 'Temple Restoration',
  chakraSanctuary: 'Chakra Sanctuary',
  satsang: 'Satsang Community',
  yatraPlanner: 'Yatra Planner',
  chantingZone: 'Chanting Zone',
  nearby: 'Nearby Temples',
  ecoInnovation: 'Eco-Dharma Hub',
};

export const getPageMeta = (view: string, id?: string | null): PageMeta => {
  if (view === 'panchang') {
    const date = parseDateKey(id ?? todayKeyIST());
    if (date) return { title: panchangTitle(date), description: PAGE_META.panchang.description };
  }
  const key = id && PAGE_META[`${view}/${id}`] ? `${view}/${id}` : view;
  const meta = PAGE_META[key];
  if (meta) return meta;
  const name = MODULE_NAMES[key] ?? MODULE_NAMES[view];
  return name ? { title: name, description: DEFAULT_DESCRIPTION } : PAGE_META.home;
};

/** Pages listed in the header navigation and sitemap (the live MVP modules). */
export const PRIMARY_NAV: { route: string; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'divyaMarga', label: 'Paroksha Seva' },
  { route: 'mart', label: 'Dharma Mart' },
  { route: 'knowledge', label: 'Dharma Gurukul' },
  { route: 'meditationZone', label: 'Meditation Zone' },
];

export const NAVIGATE_EVENT = 'dharmasetu:navigate';

/** Navigate to an internal route using a real path (pushState). */
export const navigate = (view: string, id?: string | number | null) => {
  const path = routeToPath(view, id);
  if (path !== window.location.pathname || window.location.hash) {
    window.history.pushState({}, '', path);
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
};

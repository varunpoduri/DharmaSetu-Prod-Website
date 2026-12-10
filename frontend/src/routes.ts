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

/**
 * Temples that were listed twice and have been merged into one record.
 * Old addresses (`/temple/636`) land on the surviving temple and the address
 * bar is rewritten to its canonical path. Keep in step with `vercel.json` redirects.
 */
export const MERGED_TEMPLE_IDS: Record<string, string> = {
  '636': '2',   // Shri Somnath Jyotirlinga Temple -> Somnath Temple
  '120': '11',  // Ramanathaswamy Temple -> Rameswaram Temple
  '151': '136', // Srikalahasti Temple (second listing) -> Srikalahasti Temple
};

/** Point a temple route at the surviving id when its temple was merged into another. */
const resolveMergedTemple = (route: Route): Route =>
  route.view === 'templeDetail' && route.id != null && MERGED_TEMPLE_IDS[route.id]
    ? { view: route.view, id: MERGED_TEMPLE_IDS[route.id] }
    : route;

const splitRoute = (raw: string): Route => {
  const clean = raw.replace(/^#/, '').split(/[?]/)[0].replace(/^\/+|\/+$/g, '').replace(/\/{2,}/g, '/');
  if (!clean) return { view: 'home', id: null };
  const [first, ...rest] = clean.split('/');
  const view = LEGACY_VIEWS[first.toLowerCase()] ?? first;
  const id = rest.length ? decodeURIComponent(rest.join('/')) : null;
  // Daily Sadhana used to be a tab of Paroksha Seva (`#/divyaMarga/sadhana`).
  if (view === 'divyaMarga' && id === 'sadhana') return { view: 'dailySadhana', id: null };
  return resolveMergedTemple({ view, id });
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
    return rest.length ? resolveMergedTemple({ view: base.view, id: decodeURIComponent(rest.join('/')) }) : base;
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
  'satsang',         // Satsang Community (R8)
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
    description: 'Book poojas, archanas and sevas at temples across India from wherever you are, with the sankalpa in your name and gotra and the prasad posted to your home.',
  },
  dailySadhana: {
    title: 'Daily Sadhana',
    description: 'A short daily practice: light a diya, chant a round of 108 japa, read the verse of the day, sit in meditation and keep your streak going.',
  },
  mart: {
    title: 'Dharma Mart — sacred and satvik essentials',
    description: 'Pooja samagri, temple prasadam and eco-friendly devotional products from Indian artisans and temples, for worship at home.',
  },
  // Generic meta for product pages (/dharma-mart/<slug>); ProductPage sets the product's own title once loaded.
  'mart/product': {
    title: 'Dharma Mart product — pooja essentials',
    description: 'Details, price and related items for this pooja essential from the Dharma Mart.',
  },
  knowledge: {
    title: 'Dharma Gurukul — learn Sanatana Dharma',
    description: 'Read the source texts of Sanatana Dharma in Sanskrit with translation: the Vedas, Upanishads, Gitas, Itihasas and Puranas. Guided courses are in preparation.',
  },
  meditationZone: {
    title: 'Meditation Zone — dhyana and pranayama',
    description: 'Guided dhyana, pranayama and mantra meditation sessions rooted in the yogic tradition. Choose by deity, weekday or purpose, or sit with the timer.',
  },
  chantingZone: {
    title: 'Chanting Zone — japa and slokas',
    description: 'Learn and chant sacred mantras and slokas with meanings, audio and a 108-bead japa counter. Record and compare your recitation, or chant in Kids mode.',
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
    description: 'Overviews of the four Vedas, Rig, Yajur, Sama and Atharva, and the wider Vedic library: their structure, suktas, rishis and deities. Pending scholar review.',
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
  // Library pages beyond the four Vedas (/vedic-scriptures/<slug>); text from src/data/scriptures.
  'library/vedanta': {
    title: 'Vedanta: Meaning, the Prasthana Traya and Key Concepts',
    description: 'What Vedanta means, why it is called Uttara Mimamsa, the three sources of the prasthana traya, and its key ideas: Brahman, atman, maya and moksha.',
  },
  'library/upanishads': {
    title: 'The Upanishads: Meaning, the Principal 13 and the Mahavakyas',
    description: 'An introduction to the Upanishads: what the word means, their place in the Vedas, the principal thirteen with their Vedas, the mahavakyas and key dialogues.',
  },
  'library/brahma-sutras': {
    title: 'Brahma Sutras: Badarayana, Structure and Commentaries',
    description: 'An introduction to the Brahma Sutras of Badarayana: the four chapters, how the sutras are counted, the opening sutra and the major commentaries of each school.',
  },
  'library/bhagavad-gita': {
    title: 'Bhagavad Gita: Setting, Teachings and Commentaries',
    description: 'An introduction to the Bhagavad Gita: its place in the Mahabharata, the dialogue of Krishna and Arjuna, karma, jnana and bhakti yoga, and classic commentaries.',
  },
  'library/schools-of-vedanta': {
    title: 'Schools of Vedanta: Advaita, Dvaita, Vishishtadvaita and More',
    description: 'A neutral guide to the schools of Vedanta: Advaita, Vishishtadvaita, Dvaita, Dvaitadvaita, Shuddhadvaita and Achintya Bhedabheda, and how they agree and differ.',
  },
  'library/isha-upanishad': {
    title: 'Isha Upanishad: Meaning, 18 Verses and Core Teaching',
    description: 'An introduction to the Isha Upanishad of the Shukla Yajurveda: its 18 verses, renunciation and enjoyment, vidya and avidya, and the prayer to Pushan.',
  },
  'library/kena-upanishad': {
    title: 'Kena Upanishad: The Question "By Whom?" and the Yaksha',
    description: 'An introduction to the Kena Upanishad of the Samaveda: its four khandas, the power behind the senses, and the story of the Yaksha, the devas and Uma Haimavati.',
  },
  'library/katha-upanishad': {
    title: 'Katha Upanishad: Nachiketa, Yama and the Chariot Image',
    description: 'An introduction to the Katha Upanishad: Nachiketa’s three boons from Yama, the choice between shreyas and preyas, the chariot image, and the undying Self.',
  },
  'library/prashna-upanishad': {
    title: 'Prashna Upanishad: Six Questions to the Sage Pippalada',
    description: 'An introduction to the Prashna Upanishad of the Atharvaveda: the six seekers, their six questions to Pippalada, and its teaching on prana, sleep and Om.',
  },
  'library/mundaka-upanishad': {
    title: 'Mundaka Upanishad: Higher Knowledge and Satyameva Jayate',
    description: 'An introduction to the Mundaka Upanishad of the Atharvaveda: para and apara vidya, the two birds on one tree, the bow and arrow of Om, and satyameva jayate.',
  },
  'library/mandukya-upanishad': {
    title: 'Mandukya Upanishad: Om and the Four States of the Self',
    description: 'An introduction to the Mandukya Upanishad: its 12 verses on Om, waking, dream, deep sleep and turiya, the mahavakya ayam atma brahma, and Gaudapada’s Karika.',
  },
  'library/taittiriya-upanishad': {
    title: 'Taittiriya Upanishad: The Five Koshas and Brahman as Bliss',
    description: 'An introduction to the Taittiriya Upanishad: its three vallis, the five koshas, satyam jnanam anantam brahma, Bhrigu’s inquiry, and the teacher’s advice.',
  },
  'library/aitareya-upanishad': {
    title: 'Aitareya Upanishad: Creation from the Self and Prajnanam Brahma',
    description: 'The Aitareya Upanishad of the Rigveda: creation from the atman, the three births of the self, and the mahavakya prajnanam brahma, consciousness is Brahman.',
  },
  'library/chandogya-upanishad': {
    title: 'Chandogya Upanishad: Om, the Udgitha and Tat Tvam Asi',
    description: 'The Chandogya Upanishad of the Samaveda: Om as the Udgitha, Uddalaka teaching Shvetaketu tat tvam asi, Satyakama, Narada and the city of Brahman.',
  },
  'library/brihadaranyaka-upanishad': {
    title: 'Brihadaranyaka Upanishad: Yajnavalkya and Aham Brahmasmi',
    description: 'The Brihadaranyaka Upanishad of the Shukla Yajurveda: Yajnavalkya with Maitreyi and Gargi, neti neti, aham brahmasmi and the prayer asato ma sadgamaya.',
  },
  'library/shvetashvatara-upanishad': {
    title: 'Shvetashvatara Upanishad: Rudra, Yoga and Devotion',
    description: 'The Shvetashvatara Upanishad of the Krishna Yajurveda: Brahman as Rudra-Shiva, Samkhya and yoga terms, maya, and devotion to God and to the guru.',
  },
  'library/kaushitaki-upanishad': {
    title: 'Kaushitaki Upanishad: Prana, Indra and the Path After Death',
    description: 'The Kaushitaki Upanishad of the Rigveda: the path of the departed, prana as Brahman, Indra teaching Pratardana, and Ajatashatru teaching Balaki.',
  },
  'library/maitri-upanishad': {
    title: 'Maitri Upanishad: Brihadratha, Shakayanya and Six-Limbed Yoga',
    description: 'The Maitri or Maitrayaniya Upanishad of the Krishna Yajurveda: King Brihadratha, the sage Shakayanya, the bound self and a six-limbed path of yoga.',
  },
  'library/upavedas': {
    title: 'Upavedas: Ayurveda, Dhanurveda, Gandharvaveda and More',
    description: 'An introduction to the four Upavedas, the subsidiary Vedas of applied knowledge, and how traditions differ in pairing each one with a Veda.',
  },
  'library/ayurveda': {
    title: 'Ayurveda: Charaka, Sushruta, Doshas and the Eight Branches',
    description: 'Ayurveda, the knowledge of life: its classic texts, the three doshas, the eight branches of treatment, Dhanvantari, and daily and seasonal routines.',
  },
  'library/dhanurveda': {
    title: 'Dhanurveda: The Vedic Science of Archery and Warfare',
    description: 'Dhanurveda, the Upaveda of archery and warfare linked with the Yajurveda: its surviving texts, training, classes of weapons and the warrior’s dharma.',
  },
  'library/gandharvaveda': {
    title: 'Gandharvaveda: The Vedic Science of Music and Dance',
    description: 'Gandharvaveda, the Upaveda of the Samaveda: song, instrument and dance, the seven svaras, and the classic treatises of Indian music from Bharata on.',
  },
  'library/natya-shastra': {
    title: 'Natya Shastra: Bharata’s Treatise on Drama, Rasa and Dance',
    description: 'The Natya Shastra of Bharata Muni: the fifth Veda of drama, its origin story, the theory of rasa and bhava, the four abhinayas and its influence on dance.',
  },
  'library/sthapatya-veda': {
    title: 'Sthapatya Veda: Vastu, Shilpa Shastra and Temple Architecture',
    description: 'Sthapatya Veda, the traditional science of architecture: Vastu and Shilpa Shastras, the vastu-purusha-mandala, and the Nagara, Dravida and Vesara styles.',
  },
  'library/vedangas': {
    title: 'The Six Vedangas: Limbs of the Veda Explained',
    description: 'An introduction to the six Vedangas: Shiksha, Chandas, Vyakarana, Nirukta, Jyotisha and Kalpa, the auxiliary sciences that protect and apply the Vedas.',
  },
  'library/shiksha': {
    title: 'Shiksha: Vedic Phonetics, Accents and Recitation',
    description: 'Shiksha is the Vedanga of phonetics. Learn about svara accents, the Pratishakhyas, the Paniniya Shiksha and the recitation methods that protect the Vedas.',
  },
  'library/chandas': {
    title: 'Chandas: Vedic Metre, Pingala and the Seven Metres',
    description: 'Chandas is the Vedanga of metre. Learn how Vedic metres such as Gayatri, Anushtubh and Trishtubh are counted, and about Pingala’s Chandahsutra.',
  },
  'library/vyakarana': {
    title: 'Vyakarana: Sanskrit Grammar and Panini’s Ashtadhyayi',
    description: 'Vyakarana is the Vedanga of grammar. Learn about Panini’s Ashtadhyayi, the Shiva Sutras, Katyayana and Patanjali, and the later Siddhanta Kaumudi.',
  },
  'library/nirukta': {
    title: 'Nirukta: Yaska and the Etymology of Vedic Words',
    description: 'Nirukta is the Vedanga of etymology. Learn about Yaska’s Nirukta, the Nighantu word lists, the derivation of nouns from roots, and the three classes of deities.',
  },
  'library/jyotisha': {
    title: 'Jyotisha Vedanga: Vedic Timekeeping and Lagadha',
    description: 'Jyotisha is the Vedanga of timekeeping. Learn about the Vedanga Jyotisha of Lagadha, its five-year cycle, the nakshatras and its later development.',
  },
  'library/kalpa': {
    title: 'Kalpa Vedanga: Shrauta, Grihya, Dharma and Shulba Sutras',
    description: 'Kalpa is the Vedanga of ritual procedure. Learn about the four kinds of Kalpa Sutras: Shrauta, Grihya, Dharma and Shulba, and their place in each Vedic school.',
  },
  'library/agamas': {
    title: 'Agamas: Hindu Scriptures of Temple Worship and Ritual',
    description: 'An introduction to the Agamas: Shaiva, Vaishnava and Shakta scriptures of worship, their four parts, their link with the Veda and their role in temple life.',
  },
  'library/shaiva-agamas': {
    title: 'Shaiva Agamas: The 28 Agamas and the Shaiva Siddhanta School',
    description: 'The Shaiva Agamas explained: the 28 Agamas of Shaiva Siddhanta, the upagamas, pati-pashu-pasha, the Tamil tradition and the Shivacharyas who keep the worship.',
  },
  'library/vaishnava-agamas': {
    title: 'Vaishnava Agamas: Pancharatra and Vaikhanasa Traditions',
    description: 'The Vaishnava Agamas explained: the Pancharatra samhitas, the vyuha doctrine and five forms of God, and the Vaikhanasa tradition followed at Tirumala.',
  },
  'library/shakta-tantras': {
    title: 'Shakta Tantras: Scriptures of Goddess Worship and Shri Vidya',
    description: 'An introduction to the Shakta Tantras: worship of the Goddess through yantra, mantra and puja, the Shri Vidya tradition and the Shri Chakra, and its key texts.',
  },
  'library/darshanas': {
    title: 'The Six Darshanas: Nyaya, Samkhya, Yoga, Vedanta and More',
    description: 'An introduction to the six astika darshanas of Hindu philosophy: Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa and Vedanta, their founders, texts and key ideas.',
  },
  'library/itihasa-puranas': {
    title: 'Itihasa and Puranas: Ramayana, Mahabharata and 18 Puranas',
    description: 'An introduction to the Itihasa and Puranas: the Ramayana and Mahabharata, the five marks of a Purana, and the traditional list of the eighteen Mahapuranas.',
  },
  satsang: {
    title: 'Satsang Community — circles for real conversation',
    description: 'Join a Satsang circle: ask questions, share reflections, reply to each other and chat live with fellow devotees.',
  },
  explore: {
    title: 'Explore Dharma Setu — all sections',
    description: 'Every section of Dharma Setu in one place: temple sevas, the Dharma Mart, scriptures, chanting, meditation, Daily Sadhana, the Panchang and Satsang.',
  },
  search: { title: 'Search', description: DEFAULT_DESCRIPTION },
  settings: { title: 'Your profile', description: DEFAULT_DESCRIPTION },
  privacy: {
    title: 'Privacy Policy',
    description: 'How Dharma Setu collects, uses and protects your personal and spiritual data under India’s DPDP Act 2023, and how to export or delete it from Settings.',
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

/** Page title for one day's panchang (about 60 characters, so search results show it whole). */
export const panchangTitle = (date: Date): string =>
  `Panchang for ${date.getDate()} ${MONTHS_EN[date.getMonth()]} ${date.getFullYear()} — tithi, nakshatra | ${SITE}`;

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
  // Dharma Mart product pages (/dharma-mart/<slug>) share one generic entry.
  if (view === 'mart' && id && !PAGE_META[`mart/${id}`]) return PAGE_META['mart/product'];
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

/** Fired after navigation to a page section, so App can scroll it into view. */
export const SECTION_EVENT = 'dharmasetu:section';

/** Public link to a section of a page, e.g. `/paroksha-seva#how-it-works`. */
export const sectionHref = (view: string, sectionId: string): string =>
  `${routeToPath(view)}#${sectionId}`;

/**
 * Navigate to an internal route using a real path (pushState).
 * `hash` is an optional in-page anchor (without `#`); App scrolls that element into view.
 */
export const navigate = (view: string, id?: string | number | null, hash?: string) => {
  const path = routeToPath(view, id);
  const anchor = hash ? `#${hash.replace(/^#/, '')}` : '';
  if (path !== window.location.pathname || window.location.hash !== anchor) {
    window.history.pushState({}, '', path + anchor);
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
  if (anchor) window.dispatchEvent(new Event(SECTION_EVENT));
};

/** Go to a section of a page (`/paroksha-seva#how-it-works`) and scroll it into view. */
export const navigateToSection = (view: string, sectionId: string) => navigate(view, null, sectionId);

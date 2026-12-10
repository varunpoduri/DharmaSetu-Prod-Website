/**
 * The readable content of each module page, as the app shows it, for the pre-rendered
 * HTML fallback (seo/fallback.ts) and llms-full.txt. Keep the wording in step with the
 * page components: headings and intros here are copied from them.
 *
 * Lists that come from data files (sevas, products, tracks, temples) are added by
 * vite.config.ts at build time. Pure data, no browser APIs.
 */
import type { FallbackLink, FallbackSection } from './fallback';

export interface ModuleContent {
  eyebrow?: string;
  h1: string;
  intro: string[];
  sections?: FallbackSection[];
  related?: FallbackLink[];
  note?: string;
}

const L = {
  home: { href: '/', label: 'Home' },
  paroksha: { href: '/paroksha-seva', label: 'Paroksha Seva' },
  mart: { href: '/dharma-mart', label: 'Dharma Mart' },
  gurukul: { href: '/dharma-gurukul', label: 'Dharma Gurukul' },
  meditation: { href: '/meditation-zone', label: 'Meditation Zone' },
  chanting: { href: '/chanting-zone', label: 'Chanting Zone' },
  sadhana: { href: '/daily-sadhana', label: 'Daily Sadhana' },
  vedas: { href: '/vedic-scriptures', label: 'Vedic Scriptures' },
  panchang: { href: '/panchang', label: 'Panchang' },
  explore: { href: '/explore', label: 'Explore Dharma Setu' },
  privacy: { href: '/privacy', label: 'Privacy Policy' },
};

/** The live sections, with the one-line descriptions used across the site. */
export const LIVE_SECTIONS: { term: string; text: string; href: string }[] = [
  { term: 'Paroksha Seva', text: 'Book poojas, archanas and sevas at temples across India from wherever you are, with sankalpa in your name.', href: '/paroksha-seva' },
  { term: 'Dharma Mart', text: 'Pooja samagri, temple prasadam and eco-friendly devotional products from Indian artisans and temples.', href: '/dharma-mart' },
  { term: 'Dharma Gurukul', text: 'Read the source texts of Sanatana Dharma, in Sanskrit with translation.', href: '/dharma-gurukul' },
  { term: 'Meditation Zone', text: 'Guided dhyana, pranayama and mantra meditation sessions rooted in the yogic tradition.', href: '/meditation-zone' },
  { term: 'Chanting Zone', text: 'Learn and chant sacred mantras and slokas with meanings, audio and a 108-bead japa counter.', href: '/chanting-zone' },
  { term: 'Daily Sadhana', text: 'A short daily practice: light a diya, chant japa, reflect on a verse and keep your streak going.', href: '/daily-sadhana' },
  { term: 'Vedic Scriptures', text: 'Overviews of the four Vedas and the wider Vedic library (pending scholar review).', href: '/vedic-scriptures' },
  { term: 'Satsang Community', text: 'Join a Satsang circle: ask questions, share reflections and talk with fellow devotees.', href: '/satsang' },
  { term: 'Panchang', text: 'Daily tithi, nakshatra, yoga, karana, sunrise and sunset and muhurat for New Delhi (IST).', href: '/panchang' },
];

export const MODULE_CONTENT: Record<string, ModuleContent> = {
  home: {
    h1: 'Dharma Setu',
    intro: ['The distance between you and the Divine is now zero. Ancient wisdom. Modern access. For every seeker, everywhere.'],
    sections: [{ heading: 'Open now', items: LIVE_SECTIONS.map(({ term, text }) => ({ term, text })) }],
    related: [L.paroksha, L.mart, L.gurukul, L.meditation, L.panchang, L.explore],
  },
  divyaMarga: {
    eyebrow: 'Sevas at temples across India',
    h1: 'Paroksha Seva',
    intro: ['Offer a pooja, abhishekam or homa at a temple from wherever you are. The sankalpa is taken in your name and gotra, and the prasad is posted to your home.'],
    sections: [
      {
        heading: 'How a Paroksha Seva works',
        ordered: true,
        items: [
          { term: 'Choose a seva', text: 'Share the name, gotra and date for the sankalpa, and the address for the prasad.' },
          { term: 'The temple pandit accepts', text: 'The pandit confirms your request and performs the seva on the chosen date.' },
          { term: 'Follow each stage', text: 'See every step under My sankalpas, from acceptance to the prasad being sent.' },
        ],
        paragraphs: [],
      },
    ],
    note: 'We are still setting up partnerships with these temples. A seva is confirmed only when the temple pandit accepts your request.',
    related: [L.sadhana, L.mart, L.panchang],
  },
  mart: {
    eyebrow: 'Dharma Mart',
    h1: 'Dharma Mart',
    intro: ['Pooja samagri, temple prasadam and eco-friendly devotional products from Indian artisans and temples.'],
    related: [L.paroksha, L.sadhana],
  },
  knowledge: {
    eyebrow: 'Learn',
    h1: 'Dharma Gurukul',
    intro: [
      'Read the source texts of Sanatana Dharma, in Sanskrit with translation: the Vedas, Upanishads, Gitas, Itihasas and Puranas.',
      'विद्या ददाति विनयम् — Knowledge gives humility.',
    ],
    sections: [
      { heading: 'Sacred texts', paragraphs: ['Texts you can read today, with Sanskrit and translation side by side.'] },
      { heading: 'More texts are on their way', paragraphs: ['These collections are being prepared and checked before they are published.'] },
      { heading: 'Guided study, in preparation', paragraphs: ['Our teachers are preparing these courses. Until they open, the source texts are available under Sacred texts.'] },
    ],
    related: [L.vedas, L.chanting, L.sadhana],
  },
  meditationZone: {
    eyebrow: 'Dhyana',
    h1: 'Meditation Zone',
    intro: ['Sit with a mantra, a soft drone or silence. Choose by deity, by the day of the week, or by what you need today.'],
    sections: [
      { heading: 'Meditation timer', paragraphs: ['Choose a length (5, 10, 20, 30 or 60 minutes), sit comfortably and close your eyes. The timer works offline.'] },
    ],
    related: [L.chanting, L.sadhana, L.panchang],
  },
  chantingZone: {
    eyebrow: 'Meditation Zone',
    h1: 'Chanting Zone',
    intro: ['Pick a chant, read what it means, and count your japa on the mala.'],
    sections: [
      {
        heading: 'Practice modes',
        items: [
          { term: 'Japa counter', text: 'A digital mala of 108 beads (11, 21, 51 and 1008 are also offered). Tap the bead or press Space for each repetition.' },
          { term: 'Recite & Verify', text: 'Record yourself chanting, then play it back and compare it with the full chant.' },
          { term: 'Kids', text: 'Chant Along, Repeat & Learn and Spelling practice, with levels and a daily streak.' },
        ],
      },
    ],
    related: [L.meditation, L.sadhana, L.gurukul],
  },
  dailySadhana: {
    eyebrow: 'Today',
    h1: 'Daily Sadhana',
    intro: ['Four short practices for today. Do them in any order; each one you finish lights a lamp.'],
    sections: [
      {
        heading: 'Today’s practices',
        ordered: true,
        items: [
          { term: 'Light the diya', text: 'Begin the day by lighting a lamp, here or at your home shrine, and sitting quietly for a moment.' },
          { term: 'One round of japa', text: 'Count 108 repetitions of a mantra of your choice on the mala in the Chanting Zone.' },
          { term: 'Read the verse of the day', text: 'Read today’s verse and its meaning in the panchang, and reflect on it for a few minutes.' },
          { term: 'Sit in meditation', text: 'Sit for ten minutes with the meditation timer, in silence or with a soft drone.' },
        ],
      },
      {
        heading: 'Milestones',
        items: [
          { term: 'First lamp', text: 'Light the diya for the first time' },
          { term: 'First mala', text: 'Complete one round of 108' },
          { term: 'First sitting', text: 'Meditate for a minute or more' },
          { term: 'Seven days', text: 'Practise seven days in a row' },
          { term: 'A mandala of days', text: 'Practise on 48 days' },
        ],
      },
    ],
    related: [L.chanting, L.meditation, L.panchang],
  },
  panchang: {
    eyebrow: 'Panchang · New Delhi (IST)',
    h1: 'Today’s Panchang',
    intro: [
      'Daily panchang for New Delhi (IST): tithi, nakshatra, yoga, karana, sunrise and sunset, Rahu kaal, Abhijit muhurat and the vrata of the day.',
      'Calculated for New Delhi (IST). Times are approximate. Tithi, nakshatra, yoga and karana come from the positions of the Sun and Moon with the Lahiri ayanamsha. Sunrise and muhurta times change by a few minutes to over an hour elsewhere in India. For vratas and ceremonies, follow your local panchang or priest.',
    ],
    related: [L.sadhana, L.paroksha, L.meditation],
  },
  library: {
    eyebrow: 'Vedic Scriptures',
    h1: 'Vedic Scriptures',
    intro: ['Overviews of the four Vedas: their structure, suktas, rishis and deities.'],
    note: 'This content is pending review by a Vedic scholar.',
    related: [L.gurukul, L.chanting],
  },
  satsang: {
    eyebrow: 'Satsang',
    h1: 'Satsang Community',
    intro: ['Join a Satsang circle: ask questions, share reflections, reply to each other and chat live with fellow devotees.'],
    related: [L.gurukul, L.sadhana],
  },
  explore: {
    eyebrow: 'All sections',
    h1: 'Explore Dharma Setu',
    intro: ['Chanting, scriptures, seva, community and pooja essentials, gathered in one place.'],
    sections: [{ heading: 'Open now', items: LIVE_SECTIONS.map(({ term, text }) => ({ term, text })) }],
    related: [L.home, L.paroksha, L.gurukul],
  },
  privacy: {
    eyebrow: 'Digital Trust Framework',
    h1: 'Privacy Policy & Data Ethics',
    intro: ['How Dharma Setu collects, uses and protects your personal and spiritual data, under India’s Digital Personal Data Protection (DPDP) Act 2023.'],
    related: [L.home],
  },
};

import React, { useState, useEffect, useMemo, useRef } from 'react';

import { I18nContent, Book, Language } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { SLOKA_DATA } from '../constants';
import { navigate, routeToPath, SECTION_EVENT } from '../routes';
import { SacredIcon, IconMedallion, SectionHeading, OrnamentDivider, Badge, type SacredIconName } from './sacred';
import { pluralize } from '../utils/pluralize';
import { GURUKUL_SECTIONS } from '../nav/gurukul';
import { FaqSection } from '../seo/FaqSection';
import { PAGE_FAQS } from '../seo/faqs';

// ─── LIBRARY CATEGORIES ─────────────────────────────────────────────────────

type CategoryKey = 'veda' | 'upanishad' | 'gita' | 'itihasa' | 'purana' | 'other';

interface LibraryCategory {
  key: CategoryKey;
  title: string;
  devanagari: string;
  icon: SacredIconName;
  description: string;
}

/** Categories that hold readable texts, in traditional order (shruti first). */
const LIBRARY: LibraryCategory[] = [
  { key: 'veda', title: 'Vedas', devanagari: 'वेद', icon: 'palm-leaf-manuscript', description: 'The four Samhitas: Rig, Yajur, Sama and Atharva.' },
  { key: 'upanishad', title: 'Upanishads', devanagari: 'उपनिषद्', icon: 'om', description: 'The philosophical teachings that close each Veda.' },
  { key: 'gita', title: 'Gitas', devanagari: 'गीता', icon: 'book-open-ornate', description: 'The Bhagavad Gita and other teachings given as dialogue.' },
  { key: 'itihasa', title: 'Itihasas', devanagari: 'इतिहास', icon: 'bow-arrow', description: 'The Ramayana and the Mahabharata.' },
  { key: 'purana', title: 'Puranas', devanagari: 'पुराण', icon: 'scroll', description: 'Accounts of creation, the deities, sages and devotees.' },
  { key: 'other', title: 'Yoga and poetry', devanagari: 'अन्य ग्रन्थ', icon: 'kamal', description: 'The Yoga Sutras of Patanjali and the Gita Govinda.' },
];

/** Categories without texts yet. Shown once, quietly, so readers know what is coming. */
const IN_PREPARATION: { title: string; icon: SacredIconName; examples: string }[] = [
  { title: 'Stotras and Aartis', icon: 'diya', examples: 'Shiva Tandava Stotram, Ganesha Aarti' },
  { title: 'Suktas and Sahasranamas', icon: 'mala', examples: 'Purusha Sukta, Vishnu Sahasranama' },
  { title: 'Vrata Kathas', icon: 'guru', examples: 'Satyanarayana Katha, Ekadashi Katha' },
  { title: 'Smritis and Sutras', icon: 'tula', examples: 'Manusmriti, Brahma Sutras' },
  { title: 'Darshanas', icon: 'mandala', examples: 'Nyaya, Samkhya, Yoga, Vedanta' },
  { title: 'Ayurveda and Jyotisha', icon: 'tulsi', examples: 'Charaka Samhita, Brihat Parashara Hora Shastra' },
];

const TAG_TO_CATEGORY: Record<string, CategoryKey> = {
  veda: 'veda',
  upanishad: 'upanishad',
  gita: 'gita',
  itihasa: 'itihasa',
  ramayana: 'itihasa',
  mahabharata: 'itihasa',
  purana: 'purana',
};

const categoryOfBook = (book: Book): CategoryKey => {
  for (const tag of book.tags || []) {
    const key = TAG_TO_CATEGORY[tag];
    if (key) return key;
  }
  return 'other';
};

// ─── COURSES ────────────────────────────────────────────────────────────────

interface CourseData {
  id: string;
  title: string;
  subtitle: string;
  category: 'Foundation' | 'Scriptures' | 'Philosophy' | 'Practice' | 'Culture' | 'History';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: SacredIconName;
  tags: string[];
}

const COURSES: CourseData[] = [
  { id: 'intro_dharma', title: 'Introduction to Sanatana Dharma', subtitle: 'Dharma, karma, samsara and moksha', category: 'Foundation', level: 'Beginner', icon: 'om', tags: ['dharma', 'basics'] },
  { id: 'karma_dharma', title: 'Understanding Karma and Dharma', subtitle: 'The three kinds of karma and svadharma', category: 'Foundation', level: 'Beginner', icon: 'tula', tags: ['karma', 'dharma'] },
  { id: 'purushartha', title: 'The Four Purusharthas', subtitle: 'Dharma, artha, kama and moksha', category: 'Foundation', level: 'Beginner', icon: 'compass-mandala', tags: ['purushartha'] },
  { id: 'gita_study', title: 'Bhagavad Gita: A Complete Study', subtitle: 'All eighteen chapters with key shlokas', category: 'Scriptures', level: 'Beginner', icon: 'book-open-ornate', tags: ['gita', 'krishna'] },
  { id: 'upanishad_essentials', title: 'The Principal Upanishads', subtitle: 'Isha, Kena, Katha, Mundaka and the Mahavakyas', category: 'Scriptures', level: 'Intermediate', icon: 'om', tags: ['upanishad', 'vedanta'] },
  { id: 'understanding_vedas', title: 'Understanding the Four Vedas', subtitle: 'Samhitas, Brahmanas, Aranyakas and Upanishads', category: 'Scriptures', level: 'Intermediate', icon: 'palm-leaf-manuscript', tags: ['veda', 'shruti'] },
  { id: 'ramayana_study', title: 'Ramayana: Dharma and Values', subtitle: 'The life of Sri Rama and righteous conduct', category: 'Scriptures', level: 'Beginner', icon: 'bow-arrow', tags: ['ramayana', 'rama'] },
  { id: 'mahabharata_study', title: 'Mahabharata: Ethics and Statecraft', subtitle: 'Hard choices in the epic and its sub-stories', category: 'Scriptures', level: 'Intermediate', icon: 'shankha', tags: ['mahabharata'] },
  { id: 'advaita_101', title: 'Introduction to Advaita Vedanta', subtitle: 'Brahman, maya and atman in Adi Shankara’s teaching', category: 'Philosophy', level: 'Intermediate', icon: 'river', tags: ['advaita', 'vedanta'] },
  { id: 'six_darshanas', title: 'The Six Darshanas', subtitle: 'Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa and Vedanta', category: 'Philosophy', level: 'Advanced', icon: 'mandala', tags: ['darshana', 'philosophy'] },
  { id: 'yoga_sutras', title: 'Yoga Sutras of Patanjali', subtitle: 'The eight limbs, from yama to samadhi', category: 'Philosophy', level: 'Intermediate', icon: 'meditation', tags: ['yoga', 'patanjali'] },
  { id: 'daily_sadhana', title: 'A Daily Sadhana', subtitle: 'Sandhyavandana, japa, dhyana and svadhyaya', category: 'Practice', level: 'Beginner', icon: 'sunrise', tags: ['sadhana', 'routine'] },
  { id: 'mantra_japa', title: 'Mantra and Japa', subtitle: 'From the Gayatri to the Mahamrityunjaya mantra', category: 'Practice', level: 'Beginner', icon: 'mala', tags: ['mantra', 'japa'] },
  { id: 'meditation_traditions', title: 'Traditions of Dhyana', subtitle: 'Trataka, nada yoga and soham meditation', category: 'Practice', level: 'Intermediate', icon: 'kamal', tags: ['dhyana', 'meditation'] },
  { id: 'temple_architecture', title: 'Temple Architecture and the Agamas', subtitle: 'Nagara, Dravida and Vesara styles', category: 'Culture', level: 'Advanced', icon: 'gopuram', tags: ['architecture', 'agama'] },
  { id: 'sanskrit_seekers', title: 'Sanskrit for Beginners', subtitle: 'The alphabet, sandhi and common shlokas', category: 'Culture', level: 'Beginner', icon: 'scroll', tags: ['sanskrit', 'language'] },
  { id: 'vedic_maths', title: 'Vedic Mathematics', subtitle: 'The sixteen sutras and their methods', category: 'Culture', level: 'Intermediate', icon: 'yantra', tags: ['maths'] },
  { id: 'ayurveda_fundamentals', title: 'Foundations of Ayurveda', subtitle: 'The three doshas, dinacharya and sattvic living', category: 'Culture', level: 'Beginner', icon: 'tulsi', tags: ['ayurveda', 'dosha'] },
  { id: 'ancient_kingdoms', title: 'Kingdoms of Ancient Bharata', subtitle: 'Maurya, Gupta, Chola and Vijayanagara', category: 'History', level: 'Intermediate', icon: 'mukuta', tags: ['history', 'kingdoms'] },
  { id: 'dharmic_leaders', title: 'Great Dharmic Leaders', subtitle: 'From Chanakya to Swami Vivekananda', category: 'History', level: 'Beginner', icon: 'guru', tags: ['leaders', 'saints'] },
];

const COURSE_CATEGORIES = ['All', 'Foundation', 'Scriptures', 'Philosophy', 'Practice', 'Culture', 'History'] as const;

// ─── SMALL PIECES ───────────────────────────────────────────────────────────

const DEVA = 'font-sans';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';

/** Crawlable link to a text in the reader that routes in-app on a plain click. */
const ReaderLink = ({ book, className, children }: { book: Book; className?: string; children: React.ReactNode }) => (
  <a
    href={routeToPath('bookReader', book.contentKey)}
    className={className}
    onClick={(e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      navigate('bookReader', book.contentKey);
    }}
  >
    {children}
  </a>
);

const BookList = ({ books }: { books: Book[] }) => (
  <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {books.map((book) => (
      <li key={book.id}>
        <ReaderLink
          book={book}
          className={`group flex h-full items-center justify-between gap-3 rounded-xl border border-ds-border bg-white px-4 py-3 text-ds-text no-underline transition-colors hover:border-ds-gold hover:bg-ds-ivory ${focusRing}`}
        >
          <span className="font-cormorant text-lg font-semibold leading-snug">{book.name}</span>
          <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-ds-gold-ink transition-transform group-hover:translate-x-0.5" />
        </ReaderLink>
      </li>
    ))}
  </ul>
);

// ─── HERO ───────────────────────────────────────────────────────────────────

/**
 * Palm-leaf manuscript (pothi) line art: staggered leaves with ruled lines and
 * binding holes, drawn in brand gold at low opacity over the dark-pink field.
 */
const PothiPattern = ({ id }: { id: string }) => (
  <svg aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full text-ds-gold" preserveAspectRatio="none">
    <defs>
      <pattern id={id} width="300" height="132" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" strokeWidth="1">
          <rect x="12" y="10" width="232" height="46" rx="23" />
          <line x1="44" y1="24" x2="212" y2="24" />
          <line x1="40" y1="33" x2="216" y2="33" />
          <line x1="44" y1="42" x2="212" y2="42" />
          <circle cx="84" cy="33" r="3.5" />
          <circle cx="172" cy="33" r="3.5" />
          <rect x="162" y="76" width="232" height="46" rx="23" />
          <line x1="194" y1="90" x2="362" y2="90" />
          <line x1="190" y1="99" x2="366" y2="99" />
          <line x1="194" y1="108" x2="362" y2="108" />
          <circle cx="234" cy="99" r="3.5" />
          <circle cx="322" cy="99" r="3.5" />
          <rect x="-138" y="76" width="232" height="46" rx="23" />
          <line x1="-106" y1="90" x2="62" y2="90" />
          <line x1="-110" y1="99" x2="66" y2="99" />
          <line x1="-106" y1="108" x2="62" y2="108" />
          <circle cx="22" cy="99" r="3.5" />
        </g>
      </pattern>
      <linearGradient id={`${id}-fade`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="1" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0.6" />
        <stop offset="0.85" stopColor="#fff" stopOpacity="0" />
      </linearGradient>
      <mask id={`${id}-mask`}>
        <rect width="100%" height="100%" fill={`url(#${id}-fade)`} />
      </mask>
    </defs>
    <rect width="100%" height="100%" fill={`url(#${id})`} mask={`url(#${id}-mask)`} opacity="0.11" />
  </svg>
);

export interface ScriptureHeroProps {
  eyebrow: string;
  title: React.ReactNode;
  intro: React.ReactNode;
  /** Short Devanagari line under the title, e.g. a subhashita. */
  devanagari?: string;
  /** Translation of the Devanagari line, read by screen readers and shown as a caption. */
  devanagariMeaning?: string;
  image: { src: string; alt: string; width: number; height: number; position?: string; mobilePosition?: string };
  patternId: string;
  children?: React.ReactNode;
}

/**
 * Full-width page hero for the scripture pages: a dark-pink field with pothi line art
 * on the left, the photograph on the right, and a gradient between them so the text
 * always sits on solid colour (ivory on #440523 is about 15:1; gold about 9:1).
 * On phones the photograph fills the top and the text sits on the dark field below it.
 */
export const ScriptureHero = ({ eyebrow, title, intro, devanagari, devanagariMeaning, image, patternId, children }: ScriptureHeroProps) => (
  <header className="relative isolate overflow-hidden border-b border-ds-gold/40 bg-ds-darkpink text-ds-ivory">
    <PothiPattern id={patternId} />
    {/* Photograph */}
    <div className="absolute inset-x-0 top-0 h-[300px] sm:h-[340px] md:inset-y-0 md:left-auto md:right-0 md:h-auto md:w-[58%]">
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading="eager"
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover [object-position:var(--hero-pos-mobile)] md:[object-position:var(--hero-pos)]"
        style={{ '--hero-pos': image.position ?? '50% 30%', '--hero-pos-mobile': image.mobilePosition ?? image.position ?? '50% 25%' } as React.CSSProperties}
      />
      {/* Phone: fade the photo into the field below it. Desktop: fade it into the field on the left. */}
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(68,5,35,0.15)_0%,rgba(68,5,35,0.35)_55%,#440523_100%)] md:bg-[linear-gradient(90deg,#440523_0%,rgba(68,5,35,0.88)_18%,rgba(68,5,35,0.45)_48%,rgba(68,5,35,0.12)_100%)]" />
    </div>

    <div className="relative mx-auto flex max-w-5xl flex-col px-4 pt-[268px] pb-10 sm:px-8 sm:pt-[308px] md:min-h-[440px] md:justify-center md:pt-16 md:pb-16">
      <div className="max-w-xl">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-ds-gold sm:text-xs">
          <span aria-hidden="true" className="h-px w-8 bg-ds-gold/70" />
          {eyebrow}
        </p>
        <h1 className="mt-4 font-cormorant text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.01em] text-ds-ivory text-balance sm:text-6xl md:text-[4.25rem]">
          {title}
        </h1>
        {devanagari && (
          <p className="mt-4">
            <span lang="sa" className="font-sans text-lg text-ds-gold sm:text-xl">{devanagari}</span>
            {devanagariMeaning && <span className="mt-1 block text-sm italic text-ds-ivory/75">{devanagariMeaning}</span>}
          </p>
        )}
        <p className="mt-5 max-w-lg text-base leading-relaxed text-ds-ivory/90 sm:text-lg">{intro}</p>
        {children}
      </div>
    </div>
  </header>
);

// ─── COMPONENT ──────────────────────────────────────────────────────────────

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const GURUKUL_IDS = new Set(GURUKUL_SECTIONS.map((s) => s.id));

export const KnowledgeView = ({ t, language }: { t: I18nContent, language: Language }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'books' | 'courses'>('books');
  const [courseFilter, setCourseFilter] = useState<(typeof COURSE_CATEGORIES)[number]>('All');
  const [openCategory, setOpenCategory] = useState<CategoryKey | null>(null);
  const [summaries, setSummaries] = useState<Partial<Record<CategoryKey, string>>>({});
  const [summarising, setSummarising] = useState<CategoryKey | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Section from the address (#courses, #library…) waiting to be scrolled to once it renders. */
  const [pendingSection, setPendingSection] = useState<string | null>(null);

  // Header dropdown links such as /dharma-gurukul#courses: pick the right tab, then scroll.
  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!GURUKUL_IDS.has(id)) return;
      setActiveTab(id === 'courses' ? 'courses' : 'books');
      if (id !== 'courses') setSearchQuery('');
      setPendingSection(id);
    };
    apply();
    window.addEventListener('hashchange', apply);
    window.addEventListener(SECTION_EVENT, apply);
    return () => {
      window.removeEventListener('hashchange', apply);
      window.removeEventListener(SECTION_EVENT, apply);
    };
  }, []);

  useEffect(() => {
    setIsLoading(true);
    api.getBooks(language)
      .then((data) => { setBooks(data); setLoadFailed(false); })
      .catch(() => { setLoadFailed(true); addToast('The library could not be loaded. Please try again.', 'error'); })
      .finally(() => setIsLoading(false));
  }, [addToast, language]);

  /** Only texts that can be opened in the reader are listed, so every count is real. */
  const readable = useMemo(() => books.filter((b) => b.contentKey), [books]);

  const byCategory = useMemo(() => {
    const groups = Object.fromEntries(LIBRARY.map((c) => [c.key, [] as Book[]])) as Record<CategoryKey, Book[]>;
    readable.forEach((b) => groups[categoryOfBook(b)].push(b));
    (Object.keys(groups) as CategoryKey[]).forEach((k) => groups[k].sort((a, b) => a.name.localeCompare(b.name)));
    return groups;
  }, [readable]);

  const query = searchQuery.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!query) return [];
    return readable
      .filter((b) => b.name.toLowerCase().includes(query) || b.description?.toLowerCase().includes(query))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [readable, query]);

  const filteredCourses = useMemo(() => {
    let courses = COURSES;
    if (courseFilter !== 'All') courses = courses.filter((c) => c.category === courseFilter);
    if (query) courses = courses.filter((c) => c.title.toLowerCase().includes(query) || c.subtitle.toLowerCase().includes(query) || c.tags.some((tag) => tag.includes(query)));
    return courses;
  }, [courseFilter, query]);

  const dailySloka = useMemo(() => {
    const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const list = SLOKA_DATA[language] || SLOKA_DATA[Language.EN];
    return list[dayOfYear % list.length];
  }, [language]);

  const readingPaths = useMemo(() => [
    { title: 'Begin with the Gita', icon: 'book-open-ornate' as SacredIconName, desc: 'Krishna’s teaching to Arjuna on duty, devotion and the self.', books: byCategory.gita.filter((b) => /bhagavad/i.test(b.name)).concat(byCategory.gita.filter((b) => !/bhagavad/i.test(b.name))).slice(0, 3) },
    { title: 'Read the epics', icon: 'bow-arrow' as SacredIconName, desc: 'The Ramayana and the Mahabharata, the living stories of dharma.', books: byCategory.itihasa.slice(0, 3) },
    { title: 'Hear the Vedas', icon: 'palm-leaf-manuscript' as SacredIconName, desc: 'The oldest hymns of the tradition, and the root of everything after.', books: ['rig', 'yajur', 'sama', 'atharva'].map((v) => byCategory.veda.find((bk) => bk.name.toLowerCase().startsWith(v))).filter((bk): bk is Book => Boolean(bk)).slice(0, 3) },
  ], [byCategory]);

  const toggleCategory = (key: CategoryKey) => {
    if (key === 'veda') { navigate('library'); return; }
    setOpenCategory((prev) => (prev === key ? null : key));
  };

  useEffect(() => {
    if (openCategory) panelRef.current?.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }, [openCategory]);

  const summarise = async (cat: LibraryCategory) => {
    if (summaries[cat.key] || summarising) return;
    setSummarising(cat.key);
    try {
      const result = await api.explainScripture(`the ${cat.title}`);
      setSummaries((prev) => ({ ...prev, [cat.key]: result }));
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'A summary could not be generated.', 'error');
    } finally {
      setSummarising(null);
    }
  };

  useEffect(() => {
    if (!pendingSection) return;
    const el = document.getElementById(pendingSection);
    if (!el) return;
    // Not cancelled on cleanup: clearing pendingSection below re-runs this effect. Runs just after
    // App's own anchor scroll so the section's scroll-margin (room for the sticky header) applies.
    window.setTimeout(() => el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' }), 160);
    setPendingSection(null);
  }, [pendingSection, activeTab, isLoading, query]);

  /** A tab click clears a stale #section from the address, so the same dropdown link works again. */
  const selectTab = (tab: 'books' | 'courses') => {
    setActiveTab(tab);
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  };

  const openCat = LIBRARY.find((c) => c.key === openCategory) ?? null;

  const tabClass = (active: boolean) =>
    `btn-unstyled ignore-theme-hover relative h-11 px-5 text-sm font-semibold transition-colors ${focusRing} ${
      active ? 'text-ds-maroon after:absolute after:inset-x-4 after:-bottom-px after:h-0.5 after:bg-ds-gold' : 'text-ds-text-muted hover:text-ds-text'
    }`;

  return (
    <div className="min-h-full bg-ds-parchment text-ds-text">
      <ScriptureHero
        patternId="gurukul-pothi"
        eyebrow="Learn"
        title={t.knowledgeHubTitle || 'Dharma Gurukul'}
        devanagari="विद्या ददाति विनयम्"
        devanagariMeaning="Knowledge gives humility."
        intro="Read the source texts of Sanatana Dharma, in Sanskrit with translation: the Vedas, Upanishads, Gitas, Itihasas and Puranas."
        image={{
          src: '/images/pandits/pandit_3.webp',
          alt: 'A scholar in a temple library holds an open palm-leaf manuscript, with shelves of old texts and a painting of Saraswati behind him',
          width: 1024,
          height: 1024,
          position: '62% 42%',
          mobilePosition: '58% 22%',
        }}
      />

      {/* Search and tabs */}
      <div className="border-b border-ds-border bg-ds-ivory">
        <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-8">
          <div className="mx-auto max-w-xl">
            <label className="relative block">
              <span className="sr-only">{activeTab === 'courses' ? 'Search courses' : 'Search texts'}</span>
              <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'courses' ? 'Search courses' : 'Search texts by name'}
                className="h-12 w-full rounded-full border border-ds-border bg-white pl-11 pr-5 text-sm text-ds-text outline-none transition-colors placeholder:text-ds-text-muted/70 focus:border-ds-maroon focus-visible:ring-2 focus-visible:ring-ds-maroon/20"
              />
            </label>
          </div>
          <div role="tablist" aria-label="Dharma Gurukul sections" className="mt-6 flex justify-center gap-2">
            <button type="button" role="tab" aria-selected={activeTab === 'books'} onClick={() => selectTab('books')} className={tabClass(activeTab === 'books')}>
              Sacred texts
            </button>
            <button type="button" role="tab" aria-selected={activeTab === 'courses'} onClick={() => selectTab('courses')} className={tabClass(activeTab === 'courses')}>
              Courses
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 pt-10 pb-32 sm:px-8 md:pb-20">
        {/* ─── SACRED TEXTS ─────────────────────────────────────────────── */}
        {activeTab === 'books' && (
          <div className="space-y-14">
            {/* Verse of the day */}
            {!query && dailySloka && (
              <figure id="verse-of-the-day" className="relative mx-auto max-w-3xl scroll-mt-28 rounded-2xl border border-ds-border bg-white px-6 py-8 text-center sm:px-10">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{t.dailyWisdom || 'Verse of the day'}</p>
                <blockquote className="mt-4">
                  <p lang="sa" className={`${DEVA} whitespace-pre-line text-lg leading-relaxed text-ds-maroon sm:text-xl`}>{dailySloka.text}</p>
                  <OrnamentDivider width={140} className="mx-auto my-4" />
                  <p className="font-cormorant text-xl italic leading-relaxed text-ds-text sm:text-2xl">{dailySloka.translation}</p>
                </blockquote>
                {dailySloka.source && (
                  <figcaption className="mt-4 text-sm font-medium text-ds-text-muted">{dailySloka.source}</figcaption>
                )}
              </figure>
            )}

            {isLoading ? (
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
                {LIBRARY.map((c) => (
                  <li key={c.key} className="h-44 rounded-2xl border border-ds-border bg-white" />
                ))}
              </ul>
            ) : loadFailed ? (
              <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
                <IconMedallion icon="palm-leaf-manuscript" size="md" />
                <h2 className="font-cormorant text-2xl font-semibold">The library could not be loaded</h2>
                <p className="text-sm text-ds-text-muted">Check your connection and reload the page.</p>
                <button type="button" onClick={() => window.location.reload()} className="btn-primary px-6 py-2.5 text-sm">Reload</button>
              </div>
            ) : query ? (
              /* Search results */
              <section aria-labelledby="search-results-title">
                <h2 id="search-results-title" className="mb-5 text-sm text-ds-text-muted" aria-live="polite">
                  {searchResults.length ? <>{pluralize(searchResults.length, 'text')} match “{searchQuery.trim()}”</> : <>No texts match “{searchQuery.trim()}”</>}
                </h2>
                {searchResults.length > 0 ? (
                  <BookList books={searchResults} />
                ) : (
                  <button type="button" onClick={() => setSearchQuery('')} className="btn-secondary px-6 py-2.5 text-sm">Clear search</button>
                )}
              </section>
            ) : (
              <>
                {/* Library */}
                <section id="library" aria-labelledby="library-title" className="scroll-mt-28">
                  <SectionHeading id="library-title" eyebrow="Library" title="Sacred texts" subtitle={`${pluralize(readable.length, 'text')} you can read today, with Sanskrit and translation side by side.`} />
                  <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {LIBRARY.map((cat) => {
                      const count = byCategory[cat.key].length;
                      if (!count) return null;
                      const isOpen = openCategory === cat.key;
                      const isVedas = cat.key === 'veda';
                      return (
                        <li key={cat.key} className="flex">
                          <button
                            type="button"
                            onClick={() => toggleCategory(cat.key)}
                            aria-expanded={isVedas ? undefined : isOpen}
                            aria-controls={isVedas ? undefined : 'library-panel'}
                            className={`btn-unstyled ignore-theme-hover flex w-full flex-col items-center gap-3 rounded-2xl border bg-white p-6 text-center shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[border-color,box-shadow] duration-300 hover:border-[#D9C48E] ${focusRing} ${isOpen ? 'border-ds-gold' : 'border-ds-border'}`}
                          >
                            <IconMedallion icon={cat.icon} size="md" />
                            <span>
                              <span className="block font-cormorant text-2xl font-semibold leading-tight text-ds-text">{cat.title}</span>
                              <span lang="sa" className={`${DEVA} mt-0.5 block text-sm text-ds-gold-ink`}>{cat.devanagari}</span>
                            </span>
                            <span className="text-sm leading-relaxed text-ds-text-muted">{cat.description}</span>
                            <span className="mt-auto pt-1 text-sm font-semibold text-ds-maroon">
                              {isVedas ? <>Open Vedic Scriptures <span aria-hidden="true">→</span></> : <>{pluralize(count, 'text')}{isOpen ? ' · hide' : ''}</>}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {openCat && (
                    <div id="library-panel" ref={panelRef} className="mt-6 scroll-mt-24 rounded-2xl border border-ds-border bg-ds-ivory p-5 sm:p-6">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <h3 className="flex items-center gap-3 font-cormorant text-2xl font-semibold text-ds-text">
                          <SacredIcon name={openCat.icon} size={22} className="text-ds-gold-ink" />
                          {openCat.title}
                          <span className="text-base font-normal text-ds-text-muted">({pluralize(byCategory[openCat.key].length, 'text')})</span>
                        </h3>
                        <button
                          type="button"
                          onClick={() => summarise(openCat)}
                          disabled={summarising === openCat.key || Boolean(summaries[openCat.key])}
                          className={`btn-unstyled ignore-theme-hover text-sm font-semibold text-ds-maroon underline-offset-4 hover:underline disabled:cursor-default disabled:no-underline disabled:opacity-60 ${focusRing}`}
                        >
                          {summarising === openCat.key ? 'Summarising…' : `Summarise the ${openCat.title}`}
                        </button>
                      </div>
                      {summaries[openCat.key] && (
                        <div className="mb-5 rounded-xl border border-ds-border bg-white p-4">
                          <p className="whitespace-pre-line text-sm leading-relaxed text-ds-text">{summaries[openCat.key]}</p>
                          <p className="mt-3 border-t border-ds-border pt-2 text-xs text-ds-text-muted">AI-generated summary. Verify with the text or a teacher.</p>
                        </div>
                      )}
                      <BookList books={byCategory[openCat.key]} />
                    </div>
                  )}
                </section>

                {/* In preparation */}
                <section id="in-preparation" aria-labelledby="prep-title" className="scroll-mt-28">
                  <SectionHeading id="prep-title" eyebrow="In preparation" title="More texts are on their way" subtitle="These collections are being prepared and checked before they are published." />
                  <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {IN_PREPARATION.map((c) => (
                      <li key={c.title} className="flex items-center gap-4 rounded-2xl border border-ds-border bg-white/70 p-4">
                        <IconMedallion icon={c.icon} size="sm" />
                        <div className="min-w-0">
                          <p className="font-cormorant text-lg font-semibold leading-snug text-ds-text">{c.title}</p>
                          <p className="text-xs leading-relaxed text-ds-text-muted">{c.examples}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>

                {/* Where to begin */}
                <section id="suggested-reading" aria-labelledby="paths-title" className="scroll-mt-28">
                  <SectionHeading id="paths-title" eyebrow="Where to begin" title="Suggested reading" />
                  <ul className="mt-8 grid gap-5 md:grid-cols-3">
                    {readingPaths.map((path) => (
                      <li key={path.title} className="flex flex-col rounded-2xl border border-ds-border bg-white p-6">
                        <IconMedallion icon={path.icon} size="sm" />
                        <h3 className="mt-4 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{path.title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-ds-text-muted">{path.desc}</p>
                        <ul className="mt-auto space-y-2 pt-5">
                          {path.books.map((book) => (
                            <li key={book.id}>
                              <ReaderLink
                                book={book}
                                className={`group flex items-center justify-between gap-2 rounded-xl border border-ds-border bg-ds-parchment px-3 py-2.5 text-sm font-medium text-ds-text no-underline transition-colors hover:border-ds-gold ${focusRing}`}
                              >
                                <span className="truncate">{book.name}</span>
                                <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-ds-gold-ink" />
                              </ReaderLink>
                            </li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </section>
              </>
            )}
          </div>
        )}

        {/* ─── COURSES ─────────────────────────────────────────────────── */}
        {activeTab === 'courses' && (
          <section id="courses" aria-labelledby="courses-title" className="scroll-mt-28 space-y-8">
            <SectionHeading
              id="courses-title"
              eyebrow="Courses"
              title="Guided study, in preparation"
              subtitle="Our teachers are preparing these courses. Until they open, the source texts are available under Sacred texts."
            />
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter courses">
              {COURSE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCourseFilter(cat)}
                  aria-pressed={courseFilter === cat}
                  className={`btn-unstyled ignore-theme-hover h-10 rounded-full border px-4 text-sm font-medium transition-colors ${focusRing} ${
                    courseFilter === cat ? 'border-ds-maroon bg-ds-maroon text-white' : 'border-ds-border bg-white text-ds-text hover:border-ds-gold'
                  }`}
                >
                  {cat === 'All' ? 'All courses' : cat}
                </button>
              ))}
            </div>

            {filteredCourses.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-12 text-center">
                <IconMedallion icon="guru" size="md" />
                <p className="font-cormorant text-2xl font-semibold">No courses match “{searchQuery.trim()}”</p>
                <button type="button" onClick={() => { setSearchQuery(''); setCourseFilter('All'); }} className="btn-secondary px-6 py-2.5 text-sm">Show all courses</button>
              </div>
            ) : (
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course) => (
                  <li key={course.id} className="flex flex-col rounded-2xl border border-ds-border bg-white p-6">
                    <div className="flex items-start justify-between gap-3">
                      <IconMedallion icon={course.icon} size="sm" />
                      <Badge tone="neutral">In preparation</Badge>
                    </div>
                    <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">{course.category}</p>
                    <h3 className="mt-1 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{course.title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-ds-text-muted">{course.subtitle}</p>
                    <p className="mt-4 border-t border-ds-border pt-3 text-xs text-ds-text-muted">Level: <span className="font-semibold text-ds-text">{course.level}</span></p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Questions, shown under both tabs (same Q&As as the FAQPage structured data) */}
        <FaqSection faqs={PAGE_FAQS.knowledge} className="mt-20" subtitle="What you can read here today, and what is still in preparation." />
      </div>
    </div>
  );
};

import React, { useState, useEffect, useMemo, useCallback } from 'react';

import { I18nContent, Book, Language } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
import { SLOKA_DATA } from '../constants';
import { DharmaGuruPanel } from './DharmaGuruPanel';
import { navigate, routeToPath } from '../routes';
import { SacredIcon, IconMedallion, OrnamentDivider, Badge, type SacredIconName } from './sacred';
import { pluralize } from '../utils/pluralize';

// ─── TYPES ──────────────────────────────────────────────────────────────────

interface CategoryItem {
  tag: string;
  title: string;
  subtitle: string;
  count: number | 'coming_soon';
}

interface SectionData {
  id: string;
  title: string;
  titleDev: string;
  categories: CategoryItem[];
}

interface CourseData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessons: number;
  hours: number;
  icon: SacredIconName;
  tags: string[];
  description: string;
}

// ─── BOOK SECTIONS DATA ─────────────────────────────────────────────────────

const BOOKS_SECTIONS: SectionData[] = [
  {
    id: 'shastra', title: 'Śāstra', titleDev: 'शास्त्र',
    categories: [
      { tag: 'gita', title: 'Gītā', subtitle: 'Bhagavad-gītā • Aṣṭāvakra Gītā • Jñāneśvarī...', count: 41 },
      { tag: 'ramayana', title: 'Rāmāyaṇa', subtitle: 'Valmiki Ramayana • Tulasi Ramayana...', count: 17 },
      { tag: 'mahabharata', title: 'Mahābhārata', subtitle: 'The biggest epic ever written • Harivamsa...', count: 7 },
      { tag: 'purana', title: 'Purāṇa', subtitle: 'Srimad Bhagavatam • Shiv Puran • Agni Puran...', count: 18 },
      { tag: 'upapurana', title: 'Upa–Purāṇa', subtitle: 'Ganesh Puran • Narsimha Puran • Kalki Puran...', count: 14 },
      { tag: 'veda', title: 'Veda', subtitle: 'Rigveda • Yajurveda • Samaveda • Atharva Veda', count: 4 },
      { tag: 'upanishad', title: 'Upaniṣad', subtitle: 'Brihadaranyaka • Taitariya • Mandukya...', count: 112 },
      { tag: 'smriti', title: 'Smṛti', subtitle: 'Manusmriti • Yagyavalkya Smriti...', count: 21 },
      { tag: 'upasmriti', title: 'Upa–Smṛti', subtitle: 'Bharadvajah Smriti • Prajapati Smriti...', count: 5 },
      { tag: 'tantra', title: 'Tantra Śāstra', subtitle: 'Rudra Yamala • Kularnava Tantra...', count: 43 },
      { tag: 'samhita', title: 'Saṁhitā', subtitle: 'Dhanurved Samhita • Charaka Samhita...', count: 13 },
      { tag: 'darsana', title: 'Darśana', subtitle: 'Nyaya • Vaisheshika • Samkhya • Yoga...', count: 8 },
      { tag: 'niti', title: 'Nīti', subtitle: 'Chanakya Niti • Vidura Niti • Sukra Niti...', count: 5 },
      { tag: 'sutra', title: 'Sūtra', subtitle: 'Brahma Sutra • Vaisesika Sutra...', count: 17 },
      { tag: 'agama', title: 'Āgama', subtitle: 'Shaiva Agamas • Vaishnava Pancharatra...', count: 13 },
      { tag: 'other', title: 'Other Śāstras', subtitle: 'Vaimanika Shastra • Kautilya Arthashastra', count: 2 },
    ],
  },
  {
    id: 'teachers', title: 'Spiritual Teachers', titleDev: 'आचार्य/गुरु',
    categories: [
      { tag: 'gaudiya', title: 'Gaudiya Vaishnav Acharyas', subtitle: 'Srila Prabhupada • Bhaktivinoda Thakura...', count: 5 },
      { tag: 'advaita', title: 'Advaita Vedanta Acharyas', subtitle: 'Adi Shankaracharya • Ramana Maharshi...', count: 7 },
      { tag: 'sri_vaishnava', title: 'Sri Vaishnava Acharyas', subtitle: 'Ramanujacharya (Sri Bhashya)', count: 1 },
      { tag: 'madhva', title: 'Madhva Acharyas', subtitle: 'Madhvacharya (Brahmasutra Bhashya)', count: 1 },
      { tag: 'rudra', title: 'Rudra Vaishnava Acharyas', subtitle: 'Vallabhacharya (Anubhashya)', count: 1 },
      { tag: 'kumar', title: 'Kumar Vaishnava Acharyas', subtitle: 'Nimbarkacharya (Vedanta Parijata Saurabha)', count: 1 },
    ],
  },
  {
    id: 'vedic', title: 'Vedic Studies', titleDev: 'अन्य वेदांग',
    categories: [
      { tag: 'ayurveda', title: 'Ayurveda', subtitle: 'Sushruta Samhita • Ashtang Hridayam...', count: 40 },
      { tag: 'astrology', title: 'Astrology', subtitle: 'Brihat Parasara Hora Shastra...', count: 42 },
      { tag: 'yoga_study', title: 'Yoga Texts', subtitle: 'Patanjali Yoga • Hatha Yoga Pradipika...', count: 28 },
      { tag: 'vastu', title: 'Vastu', subtitle: 'Vastu Shastra • Manasara • Mayamatam...', count: 15 },
      { tag: 'history', title: 'History', subtitle: 'Chhatrapati Shivaji • Maharana Pratap...', count: 55 },
      { tag: 'samskara', title: 'Samskaras', subtitle: '16 Sanskar & Other books', count: 'coming_soon' },
      { tag: 'vedic_maths', title: 'Vedic Maths', subtitle: 'Vedic Formulas • Arithmetic', count: 16 },
    ],
  },
  {
    id: 'devotional', title: 'Devotional Collection', titleDev: 'पूजन संग्रह',
    categories: [
      { tag: 'aarati', title: 'Aartis', subtitle: 'Mangalaarti • Ganesh Arti • Shiv Aarati...', count: 25 },
      { tag: 'ashtaka', title: 'Ashtakas', subtitle: 'Lingashtakam • Vishwanathashtakam...', count: 35 },
      { tag: 'bhajan', title: 'Bhajans', subtitle: 'Vaishnav Geet • Krishna Bhajans...', count: 18 },
      { tag: 'chalisa', title: 'Chalisas', subtitle: 'Hanuman Chalisa • Shiv Chalisa...', count: 25 },
      { tag: 'katha', title: 'Kathas', subtitle: 'Satyanarayan Katha • Vrat Kathayen...', count: 46 },
      { tag: 'sukta', title: 'Suktas', subtitle: 'Purusha Sukta • Shree Sukta...', count: 32 },
      { tag: 'stotram', title: 'Stotram', subtitle: 'Ram Raksha Stotram • Shiv Tandav Stotram...', count: 19 },
      { tag: 'sahastranaam', title: 'Sahastranaam', subtitle: 'Vishnu Sahastranaam • Shiv Sahastranaam...', count: 9 },
    ],
  },
  {
    id: 'nonvedic', title: 'Non-Vedic', titleDev: 'अनार्य साहित्य',
    categories: [
      { tag: 'art', title: 'Art', subtitle: 'Art references, visual culture...', count: 'coming_soon' },
      { tag: 'money', title: 'Money', subtitle: 'Financial wisdom from ancient Indian texts...', count: 'coming_soon' },
      { tag: 'psychology', title: 'Psychology', subtitle: 'Psychological insights from Dharmic traditions...', count: 'coming_soon' },
    ],
  },
];

const ANCIENT_INDIA_SECTIONS: SectionData[] = [
  {
    id: 'ancient_india_core', title: 'Ancient India', titleDev: 'प्राचीन भारत',
    categories: [
      { tag: 'science_tech', title: 'Ancient Science & Tech', subtitle: 'Metallurgy, Architecture, Navigation...', count: 18 },
      { tag: 'society', title: 'Society & Culture', subtitle: 'Education, Governance, Economy...', count: 24 },
      { tag: 'geography', title: 'Sacred Geography', subtitle: 'Tirthas, Rivers, Kingdoms...', count: 12 },
    ],
  }
];

const FACTS_SECTIONS: SectionData[] = [
  {
    id: 'facts_core', title: 'Interesting Facts', titleDev: 'रोचक तथ्य',
    categories: [
      { tag: 'scientific_facts', title: 'Scientific Facts', subtitle: 'Astronomy, Physics, Mathematics discoveries...', count: 50 },
      { tag: 'historical_facts', title: 'Historical Facts', subtitle: 'Chronology, Kings, Empires, Battles...', count: 45 },
      { tag: 'spiritual_facts', title: 'Spiritual Facts', subtitle: 'Deities, Temples, Rituals, Significance...', count: 108 },
    ],
  }
];

// ─── COURSES DATA ───────────────────────────────────────────────────────────

const COURSES_DATA: CourseData[] = [
  { id: 'intro_dharma', title: 'Introduction to Sanatana Dharma', subtitle: 'The eternal path — core concepts and worldview', category: 'Foundation', difficulty: 'Beginner', lessons: 10, hours: 5, icon: 'om', tags: ['dharma', 'purushartha', 'basics'], description: 'Discover the fundamental concepts of Sanatana Dharma including Dharma, Karma, Samsara, and Moksha.' },
  { id: 'karma_dharma', title: 'Understanding Karma & Dharma', subtitle: 'The cosmic law of cause and effect', category: 'Foundation', difficulty: 'Beginner', lessons: 8, hours: 4, icon: 'tula', tags: ['karma', 'dharma', 'nishkama'], description: 'Deep dive into the three types of Karma, Svadharma, and how to live a Dharmic life.' },
  { id: 'purushartha', title: 'The Four Purusharthas', subtitle: 'Dharma, Artha, Kama, Moksha', category: 'Foundation', difficulty: 'Beginner', lessons: 8, hours: 3, icon: 'compass-mandala', tags: ['purushartha', 'life goals'], description: 'Master the four aims of human life as prescribed by ancient wisdom.' },
  { id: 'gita_study', title: 'Bhagavad Gita — Complete Study', subtitle: 'The Divine Song across 18 chapters', category: 'Scriptures', difficulty: 'Beginner', lessons: 18, hours: 15, icon: 'book-open-ornate', tags: ['gita', 'krishna', 'arjuna'], description: 'Chapter-by-chapter journey through the Bhagavad Gita with key slokas and practical teachings.' },
  { id: 'upanishad_essentials', title: 'Upanishad Essentials', subtitle: 'The 10 principal Upanishads & Mahavakyas', category: 'Scriptures', difficulty: 'Intermediate', lessons: 12, hours: 10, icon: 'trishul', tags: ['upanishad', 'vedanta', 'mahavakya'], description: 'Explore the core teachings of Isha, Kena, Katha, Mundaka, and other principal Upanishads.' },
  { id: 'understanding_vedas', title: 'Understanding the Four Vedas', subtitle: 'Rig, Yajur, Sama & Atharva — the eternal knowledge', category: 'Scriptures', difficulty: 'Intermediate', lessons: 12, hours: 8, icon: 'scroll', tags: ['veda', 'shruti', 'samhita'], description: 'Structure, content, and significance of each Veda — from Samhitas to Aranyakas.' },
  { id: 'ramayana_study', title: 'Ramayana — Dharma & Values', subtitle: 'The epic of ideal life and righteous conduct', category: 'Scriptures', difficulty: 'Beginner', lessons: 10, hours: 8, icon: 'bow-arrow', tags: ['ramayana', 'rama', 'sita'], description: 'Learn timeless values through the life of Lord Rama, Sita, Hanuman, and other characters.' },
  { id: 'mahabharata_study', title: 'Mahabharata — Ethics & Statecraft', subtitle: 'The greatest epic and its lessons', category: 'Scriptures', difficulty: 'Intermediate', lessons: 14, hours: 12, icon: 'khadga', tags: ['mahabharata', 'kurukshetra'], description: 'Navigate complex ethical dilemmas through the Mahabharata narrative and its sub-stories.' },
  { id: 'advaita_101', title: 'Advaita Vedanta 101', subtitle: 'Non-dualism — Shankaracharya\'s philosophy', category: 'Philosophy', difficulty: 'Intermediate', lessons: 10, hours: 8, icon: 'river', tags: ['advaita', 'shankaracharya', 'vedanta'], description: 'Understand Brahman, Maya, Atman and the grand vision of non-dual reality.' },
  { id: 'six_darshanas', title: 'Six Darshanas (Schools)', subtitle: 'Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa, Vedanta', category: 'Philosophy', difficulty: 'Advanced', lessons: 12, hours: 10, icon: 'mandala', tags: ['darshana', 'philosophy', 'schools'], description: 'Explore all six orthodox philosophical systems of Sanatana Dharma.' },
  { id: 'yoga_sutras', title: 'Yoga Sutras of Patanjali', subtitle: 'The eight limbs and science of mind', category: 'Philosophy', difficulty: 'Intermediate', lessons: 10, hours: 7, icon: 'meditation', tags: ['yoga', 'patanjali', 'ashtanga'], description: 'Systematic study of Patanjali\'s Yoga Sutras — from Yama to Samadhi.' },
  { id: 'daily_sadhana', title: 'Daily Sadhana Guide', subtitle: 'Build your personal spiritual practice', category: 'Practice', difficulty: 'Beginner', lessons: 8, hours: 4, icon: 'sunrise', tags: ['sadhana', 'routine', 'practice'], description: 'Design your transformative daily routine with Sandhyavandana, Japa, Dhyana, and Svadhyaya.' },
  { id: 'mantra_science', title: 'Mantra Science & Japa', subtitle: 'The sacred science of cosmic sound', category: 'Practice', difficulty: 'Beginner', lessons: 8, hours: 5, icon: 'mala', tags: ['mantra', 'japa', 'chanting'], description: 'Learn the theory and practice of Mantra Japa — from Gayatri to Maha Mrityunjaya.' },
  { id: 'meditation_traditions', title: 'Meditation Traditions', subtitle: 'From Dhyana to Samadhi', category: 'Practice', difficulty: 'Intermediate', lessons: 10, hours: 6, icon: 'kamal', tags: ['dhyana', 'meditation', 'samadhi'], description: 'Explore various meditation techniques — Trataka, Nada Yoga, Soham, and Vipassana.' },
  { id: 'temple_architecture', title: 'Temple Architecture & Agama', subtitle: 'Sacred geometry and divine engineering', category: 'Culture', difficulty: 'Advanced', lessons: 10, hours: 8, icon: 'temple', tags: ['architecture', 'agama', 'temple'], description: 'Nagara, Dravida, and Vesara styles — the science behind temple construction.' },
  { id: 'sanskrit_seekers', title: 'Sanskrit for Seekers', subtitle: 'The language of the gods', category: 'Culture', difficulty: 'Beginner', lessons: 12, hours: 10, icon: 'scroll', tags: ['sanskrit', 'language', 'grammar'], description: 'Learn to read and chant Sanskrit — alphabet, sandhi rules, and common slokas.' },
  { id: 'vedic_maths_course', title: 'Vedic Mathematics', subtitle: 'Ancient computational genius', category: 'Culture', difficulty: 'Intermediate', lessons: 10, hours: 6, icon: 'yantra', tags: ['maths', 'vedic', 'computation'], description: 'Master the 16 Sutras of Vedic Mathematics for lightning-fast calculations.' },
  { id: 'ayurveda_fundamentals', title: 'Ayurveda Fundamentals', subtitle: 'The science of life and longevity', category: 'Culture', difficulty: 'Beginner', lessons: 10, hours: 7, icon: 'tulsi', tags: ['ayurveda', 'health', 'dosha'], description: 'Understand Vata, Pitta, Kapha doshas, Dinacharya, and Sattvic living.' },
  { id: 'ancient_kingdoms', title: 'Ancient Bharata — Kingdoms & Empires', subtitle: 'Maurya, Gupta, Chola, Vijayanagara...', category: 'History', difficulty: 'Intermediate', lessons: 12, hours: 8, icon: 'gopuram', tags: ['history', 'kingdoms', 'empires'], description: 'From the Indus-Saraswati civilization to the great Hindu empires.' },
  { id: 'dharmic_leaders', title: 'Great Dharmic Leaders', subtitle: 'From Chanakya to Swami Vivekananda', category: 'History', difficulty: 'Beginner', lessons: 10, hours: 6, icon: 'mukuta', tags: ['leaders', 'saints', 'reformers'], description: 'Inspiring lives of leaders who shaped and protected Dharmic civilization.' },
];

const COURSE_CATEGORIES = ['All', 'Foundation', 'Scriptures', 'Philosophy', 'Practice', 'Culture', 'History'];
/** Difficulty badge colours, in the brand palette. */
const DIFFICULTY_COLORS: Record<string, string> = {
  Beginner: '#4F6B3A',
  Intermediate: '#7A5C17',
  Advanced: '#6B1717',
};

// ─── HELPERS ────────────────────────────────────────────────────────────────

const bookToCategoryTag = (book: Book): string => {
  const tags = book.tags || [];
  const validTags = [...BOOKS_SECTIONS, ...ANCIENT_INDIA_SECTIONS, ...FACTS_SECTIONS].flatMap(s => s.categories.map(c => c.tag));
  for (const t of tags) {
    if (validTags.includes(t)) return t;
    if (t === 'itihasa') return book.name.toLowerCase().includes('ram') ? 'ramayana' : 'mahabharata';
    if (t === 'guru') return 'gaudiya';
    if (t === 'ancient_science') return 'ayurveda';
    if (t === 'animated_video') return 'art';
  }
  return 'other';
};

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';

const ChevronDown = ({ isOpen }: { isOpen: boolean }) => (
  <Icon name="chevron-right" className={`h-4 w-4 shrink-0 text-ds-gold-ink transition-transform duration-300 ${isOpen ? "-rotate-90" : "rotate-90"}`} />
);

// ─── COMPONENT ──────────────────────────────────────────────────────────────

/** Dharma Gurukul as it was before the redesign (957575a), restyled. Shown when content version is "Old". */
export const KnowledgeViewOld = ({ t, language }: { t: I18nContent, language: Language }) => {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState<'books' | 'ancient_india' | 'facts' | 'courses'>('books');
  const [courseFilter, setCourseFilter] = useState('All');

  const activeSections = useMemo(() => {
    switch (activeTab) {
      case 'ancient_india': return ANCIENT_INDIA_SECTIONS;
      case 'facts': return FACTS_SECTIONS;
      default: return BOOKS_SECTIONS;
    }
  }, [activeTab]);

  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    shastra: true, teachers: true, vedic: true, devotional: true, nonvedic: false,
    ancient_india_core: true, facts_core: true,
  });
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>({});
  const [explanations, setExplanations] = useState<Record<string, string>>({});
  const [loadingExplanation, setLoadingExplanation] = useState<string | null>(null);

  useEffect(() => {
    api.getBooks(language).then(setBooks).catch(() => addToast("Failed to load scriptures.", 'error')).finally(() => setIsLoading(false));
  }, [addToast, language]);

  const toggleSection = useCallback((id: string) => setOpenSections(prev => ({ ...prev, [id]: !prev[id] })), []);
  const toggleCategory = useCallback((tag: string, hasBooks: boolean) => { if (hasBooks) setOpenCategories(prev => ({ ...prev, [tag]: !prev[tag] })); }, []);

  const categorizedBooks = useMemo(() => {
    const categories: Record<string, Book[]> = {};
    activeSections.forEach(s => s.categories.forEach(c => categories[c.tag] = []));
    categories['other'] = categories['other'] || [];
    const filtered = books.filter(book => !searchQuery || book.name.toLowerCase().includes(searchQuery.toLowerCase()) || book.description?.toLowerCase().includes(searchQuery.toLowerCase()));
    filtered.forEach(book => {
      const tag = bookToCategoryTag(book);
      if (categories[tag]) categories[tag].push(book);
      else categories['other'].push(book);
    });
    for (const key in categories) categories[key].sort((a, b) => a.name.localeCompare(b.name));
    return categories;
  }, [books, searchQuery, activeSections]);

  const dailySloka = useMemo(() => {
    const dayOfYear = Math.floor((new Date().getTime() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
    const slokaList = SLOKA_DATA[language] || SLOKA_DATA[Language.EN];
    return slokaList[dayOfYear % slokaList.length];
  }, [language]);

  const filteredCourses = useMemo(() => {
    let courses = COURSES_DATA;
    if (courseFilter !== 'All') courses = courses.filter(c => c.category === courseFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      courses = courses.filter(c => c.title.toLowerCase().includes(q) || c.subtitle.toLowerCase().includes(q) || c.tags.some(t => t.includes(q)));
    }
    return courses;
  }, [courseFilter, searchQuery]);

  /** Open a text in the reader, or say it is not ready yet. */
  const openBook = (book: Book) => {
    if (book.contentKey) navigate('bookReader', book.contentKey);
    else addToast(t.bookNotAvailable || 'Book not ready', 'info');
  };

  const handleExplainSection = async (e: React.MouseEvent, sectionId: string, sectionTitle: string) => {
    e.stopPropagation();
    if (explanations[sectionId]) return;
    setLoadingExplanation(sectionId);
    try {
      const result = await api.explainScripture(`the ${sectionTitle}`);
      setExplanations(prev => ({ ...prev, [sectionId]: result }));
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to get explanation.";
      addToast(message, 'error');
      setExplanations(prev => ({ ...prev, [sectionId]: "Sorry, the Guru could not provide an explanation at this time." }));
    } finally {
      setLoadingExplanation(null);
    }
  };

  // ─── TAB BUTTON ─────────────────────────────────────────────────────────

  const TabButton = ({ id, label, icon }: { id: typeof activeTab; label: string; icon: SacredIconName }) => (
    <button
      type="button"
      role="tab"
      aria-selected={activeTab === id}
      onClick={() => setActiveTab(id)}
      className={`btn-unstyled ignore-theme-hover flex h-11 cursor-pointer items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${focusRing} ${
        activeTab === id
          ? 'border-ds-maroon bg-ds-maroon text-white shadow-ds-1'
          : 'border-ds-border bg-white text-ds-text hover:border-ds-gold hover:bg-ds-ivory'
      }`}
    >
      <SacredIcon name={icon} size={18} className={activeTab === id ? 'text-ds-gold' : 'text-ds-gold-ink'} /> {label}
    </button>
  );

  // ─── RENDER ─────────────────────────────────────────────────────────────

  return (
    <div className="min-h-full animate-fade-in relative bg-ds-parchment text-ds-text">
      <div className="relative z-10 mx-auto max-w-5xl px-4 pt-12 pb-32 sm:px-8 sm:pt-16 md:pb-20">
        {/* Header */}
        <header className="text-center mb-10">
          <div className="mb-3 flex items-center justify-center gap-2 text-ds-gold-ink">
            <SacredIcon name="kamal" size={18} />
            <span className="text-xs font-semibold uppercase tracking-[0.25em]">The Akashic Records</span>
            <SacredIcon name="kamal" size={18} />
          </div>
          <h1 className="font-cormorant text-4xl font-semibold text-ds-text md:text-6xl">
            {t.knowledgeHubTitle || 'Dharma Gurukul'}
          </h1>
          <OrnamentDivider width={180} className="mx-auto mt-4" />

          {/* Search Bar */}
          <div className="mx-auto mt-8 max-w-2xl">
            <label className="relative block">
              <span className="sr-only">{activeTab === 'courses' ? 'Search courses' : 'Search scriptures'}</span>
              <Icon name="search" className="pointer-events-none absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-ds-gold-ink" />
              <input
                type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                placeholder={activeTab === 'courses' ? 'Search courses by topic...' : 'Search scriptures by name...'}
                className="h-12 w-full rounded-full border border-ds-border bg-white pl-12 pr-6 text-sm text-ds-text outline-none transition-colors placeholder:text-ds-text-muted/70 focus:border-ds-maroon focus-visible:ring-2 focus-visible:ring-ds-maroon/20"
              />
            </label>
          </div>

          {/* Tabs */}
          <div role="tablist" aria-label="Dharma Gurukul sections" className="mt-8 flex flex-wrap justify-center gap-2 sm:gap-3">
            <TabButton id="books" label="Sacred Books" icon="book-open-ornate" />
            <TabButton id="courses" label="Courses" icon="guru" />
            <TabButton id="ancient_india" label="Ancient India" icon="temple" />
            <TabButton id="facts" label="Facts" icon="sparkle" />
          </div>
        </header>

        {/* Daily Wisdom */}
        {dailySloka && (
          <section className="mx-auto mb-10 max-w-4xl">
            <figure className="relative overflow-hidden rounded-2xl border border-ds-border bg-white px-6 py-8 text-center shadow-ds-1 sm:px-10">
              <SacredIcon name="om" size={180} className="pointer-events-none absolute -right-8 -top-8 text-ds-gold/15" />
              <div className="relative z-10 flex flex-col items-center gap-4">
                <IconMedallion icon="kamal" size="sm" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{t.dailyWisdom || 'Daily Wisdom'}</p>
                {dailySloka.text && (
                  <p lang="sa" className="whitespace-pre-line font-deva text-lg leading-relaxed text-ds-maroon sm:text-xl">{dailySloka.text}</p>
                )}
                {dailySloka.translation && (
                  <p className="max-w-2xl text-sm leading-relaxed text-ds-text-muted">{dailySloka.translation}</p>
                )}
                <blockquote className="max-w-2xl font-cormorant text-xl italic leading-relaxed text-ds-text md:text-2xl">
                  "{dailySloka.meaning}"
                </blockquote>
                <div className="flex items-center gap-4 pt-1">
                  <div className="h-px w-12 bg-gradient-to-r from-transparent to-ds-gold" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-ds-gold-ink">— Sacred Verses —</span>
                  <div className="h-px w-12 bg-gradient-to-l from-transparent to-ds-gold" />
                </div>
                {dailySloka.source && <figcaption className="text-sm font-medium text-ds-text-muted">{dailySloka.source}</figcaption>}
              </div>
            </figure>
          </section>
        )}

        {/* Parampara Cosmos Banner */}
        <section className="mx-auto mb-10 max-w-4xl">
          <div
            role="link"
            tabIndex={0}
            onClick={() => navigate('cosmos')}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate('cosmos'); } }}
            className={`group relative flex cursor-pointer flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl border border-ds-gold/40 bg-gradient-to-br from-ds-darkpink via-[#3B0F0F] to-ds-mocha p-6 shadow-ds-2 transition-[border-color,box-shadow] duration-500 hover:border-ds-gold hover:shadow-[0_0_35px_rgba(231,192,86,0.25)] md:flex-row md:p-8 ${focusRing}`}
          >
            <div className="pointer-events-none absolute left-1/4 top-1/2 h-48 w-48 -translate-y-1/2 rounded-full bg-ds-gold/10 blur-[80px]" />
            <div className="pointer-events-none absolute bottom-0 right-10 h-32 w-32 rounded-full bg-ds-gold/10 blur-[60px]" />

            <div className="relative z-10 flex flex-col items-center gap-5 text-center md:flex-row md:text-left">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-ds-gold/40 bg-ds-gold/15 text-ds-gold shadow-md transition-transform duration-500 group-hover:scale-110">
                <SacredIcon name="sudarshana-chakra" size={40} className="motion-safe:animate-[spin_30s_linear_infinite]" />
              </div>
              <div>
                <h3 className="font-cormorant text-2xl font-semibold tracking-wide text-ds-gold md:text-3xl">
                  {language === Language.HI ? "परम्परा ब्रह्मांड — 3D गुरु-परम्परा अन्वेषक" : language === Language.TE ? "పరంపర బ్రహ్మాండం — 3D గురు పరంపర శోధన" : "Parampara Cosmos — 3D Lineage Explorer"}
                </h3>
                <p className="mt-2 max-w-xl text-xs leading-relaxed text-ds-border/85 md:text-sm">
                  {language === Language.HI ? "सनातन धर्म के पवित्र गुरु-शिष्य परम्पराओं और सम्प्रदायों के संवादात्मक 3D ब्रह्मांड में प्रवेश करें।" : language === Language.TE ? "సనాతన ధర్మం యొక్క పవిత్ర గురు-శిష్య పరంపరలు మరియు సంప్రదాయాల ఇంటరాక్టివ్ 3D విశ్వంలోకి అడుగు పెట్టండి." : "Step into an interactive 3D universe mapping the sacred guru-shishya lineages and sampradayas of Sanatana Dharma."}
                </p>
              </div>
            </div>

            <span className="relative z-10 whitespace-nowrap rounded-full border border-ds-gold/50 bg-ds-maroon px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-colors duration-300 group-hover:bg-ds-maroon-hover">
              {language === Language.HI ? "3D अन्वेषक प्रारंभ करें →" : language === Language.TE ? "3D శోధనను ప్రారంభించండి →" : "Launch 3D Explorer →"}
            </span>
          </div>
        </section>

        {/* ─── COURSES TAB ──────────────────────────────────────────────────── */}
        {activeTab === 'courses' && (
          <main className="mx-auto max-w-5xl space-y-8 pb-20">
            {/* Category Filter */}
            <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter courses">
              {COURSE_CATEGORIES.map(cat => (
                <button key={cat} type="button" onClick={() => setCourseFilter(cat)} aria-pressed={courseFilter === cat}
                  className={`btn-unstyled ignore-theme-hover h-10 cursor-pointer rounded-full border px-4 text-xs font-semibold transition-colors ${focusRing} ${
                    courseFilter === cat
                      ? 'border-ds-maroon bg-ds-maroon text-white shadow-ds-1'
                      : 'border-ds-border bg-white text-ds-text hover:border-ds-gold hover:bg-ds-ivory'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>

            {/* Courses are not published yet: show an honest note instead of lesson/hour counters */}
            <p className="text-center text-sm text-ds-text-muted">
              Courses are being prepared by our teachers. Until then, read the source texts in Sacred Books.
            </p>

            {/* Course Grid */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map(course => (
                <div key={course.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-ds-1 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-ds-gold hover:shadow-ds-2">
                  {/* Colour bar */}
                  <div className="h-1.5 bg-gradient-to-r from-ds-maroon via-ds-gold to-ds-gold/60" />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="mb-3 flex items-start justify-between">
                      <IconMedallion icon={course.icon} size="sm" />
                      <span className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                        style={{ backgroundColor: DIFFICULTY_COLORS[course.difficulty] }}>
                        {course.difficulty}
                      </span>
                    </div>
                    <h3 className="mb-1 font-cormorant text-xl font-semibold leading-tight text-ds-text transition-colors group-hover:text-ds-maroon">{course.title}</h3>
                    <p className="mb-2 text-xs leading-relaxed text-ds-text-muted">{course.subtitle}</p>
                    <p className="mb-3 flex-1 text-xs leading-relaxed text-ds-text-muted">{course.description}</p>
                    <div className="mb-3 flex items-center gap-3 text-xs">
                      <span className="rounded-full border border-ds-border bg-ds-parchment px-2 py-0.5 text-ds-gold-ink">{course.category}</span>
                    </div>
                    <Badge tone="neutral" className="mt-auto w-full justify-center py-2">Coming soon</Badge>
                  </div>
                </div>
              ))}
            </div>

            {filteredCourses.length === 0 && (
              <div className="py-16 text-center">
                <Icon name="search" className="mx-auto mb-4 h-12 w-12 text-ds-border" />
                <p className="text-ds-text-muted">No courses found for "{searchQuery}"</p>
              </div>
            )}
          </main>
        )}

        {/* ─── BOOKS / ANCIENT INDIA / FACTS TABS ───────────────────────────── */}
        {activeTab !== 'courses' && (
          <main className="mx-auto max-w-4xl space-y-6 pb-20">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <DharmaLoader text="Unrolling Celestial Scrolls..." subtext="ज्ञान गंगा..." />
              </div>
            ) : (
              activeSections.map(section => (
                <div key={section.id} className="overflow-hidden rounded-2xl border border-ds-border bg-white shadow-ds-1">
                  {/* Section Header */}
                  <button
                    type="button"
                    aria-expanded={!!openSections[section.id]}
                    className={`btn-unstyled ignore-theme-hover flex w-full items-center justify-between bg-gradient-to-r from-ds-parchment to-ds-ivory px-6 py-5 ${focusRing}`}
                    onClick={() => toggleSection(section.id)}>
                    <span className="flex items-center gap-3">
                      <span className="font-cormorant text-xl font-semibold uppercase tracking-wide text-ds-text">{section.title}</span>
                      <span lang="hi" className="font-deva text-sm text-ds-gold-ink">({section.titleDev})</span>
                    </span>
                    <ChevronDown isOpen={!!openSections[section.id]} />
                  </button>

                  {/* AI Overview */}
                  {openSections[section.id] && (
                    <div className="flex flex-col items-start gap-4 border-b border-ds-border bg-ds-parchment px-6 py-3">
                      <button type="button" onClick={(e) => handleExplainSection(e, section.id, section.title)}
                        disabled={loadingExplanation === section.id}
                        className={`btn-unstyled ignore-theme-hover flex cursor-pointer items-center justify-center gap-2 rounded-full border border-ds-gold/60 bg-white px-4 py-2 text-xs font-semibold text-ds-maroon shadow-ds-1 transition-colors hover:bg-ds-maroon hover:text-white disabled:opacity-50 ${focusRing}`}>
                        <SacredIcon name={loadingExplanation === section.id ? 'kamal' : 'sparkle'} size={16} className={loadingExplanation === section.id ? 'ds-breathe' : ''} />
                        Get AI Overview for {section.title}
                      </button>
                      {explanations[section.id] && (
                        <div className="rounded-2xl border border-ds-border bg-white p-4 text-sm italic text-ds-text shadow-ds-1">
                          {explanations[section.id]}
                          <p className="mt-3 border-t border-ds-border pt-2 text-xs not-italic text-ds-text-muted">AI-generated summary. Verify with the text or a teacher.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Categories */}
                  <div style={{ maxHeight: openSections[section.id] ? 10000 : 0, overflow: 'hidden', transition: 'max-height 0.4s ease' }}>
                    {section.categories.map((cat, idx) => {
                      const booksInCat = categorizedBooks[cat.tag] || [];
                      const dbCount = booksInCat.length;
                      const hasRealBooks = dbCount > 0;
                      const isCatOpen = !!openCategories[cat.tag];
                      // The Vedas have their own page (Vedic Scriptures); the row links there.
                      const opensVedasPage = cat.tag === 'veda';
                      const isInteractive = hasRealBooks || opensVedasPage;
                      const activate = () => opensVedasPage ? navigate('library') : toggleCategory(cat.tag, hasRealBooks);

                      return (
                        <div key={cat.tag} className={`border-b border-ds-border last:border-b-0 ${idx % 2 === 0 ? 'bg-transparent' : 'bg-ds-parchment/50'}`}>
                          <div className={`flex items-center gap-4 p-4 px-6 transition-colors ${isInteractive ? `cursor-pointer hover:bg-ds-ivory ${focusRing}` : 'opacity-80'}`}
                            {...(isInteractive ? {
                              role: opensVedasPage ? 'link' : 'button',
                              tabIndex: 0,
                              'aria-expanded': opensVedasPage ? undefined : isCatOpen,
                              onClick: activate,
                              onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); } },
                            } : {})}>
                            <SacredIcon name="book-open-ornate" size={24} className="shrink-0 text-ds-gold-ink" />
                            <div className="min-w-0 flex-1">
                              <p className="m-0 font-cormorant text-lg font-semibold tracking-tight text-ds-text">{cat.title}</p>
                              <p className="m-0 mt-0.5 truncate text-xs text-ds-text-muted">{cat.subtitle}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              {/* Only real counts from loaded books; no placeholder numbers */}
                              {opensVedasPage && !hasRealBooks ? (
                                <span className="whitespace-nowrap text-sm font-semibold text-ds-maroon">Open Vedic Scriptures →</span>
                              ) : hasRealBooks ? (
                                <span className="text-sm font-semibold text-ds-maroon">{pluralize(dbCount, 'text')}</span>
                              ) : (
                                <span className="whitespace-nowrap text-xs italic text-ds-text-muted">Coming soon</span>
                              )}
                              {hasRealBooks && !opensVedasPage && <ChevronDown isOpen={isCatOpen} />}
                            </div>
                          </div>
                          {hasRealBooks && isCatOpen && (
                            <div className="space-y-2 border-t border-ds-border bg-ds-parchment/60 p-4 pl-16 shadow-inner">
                              {booksInCat.map(book => (
                                <a key={book.id}
                                  href={book.contentKey ? routeToPath('bookReader', book.contentKey) : undefined}
                                  role={book.contentKey ? undefined : 'button'}
                                  tabIndex={0}
                                  onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); e.stopPropagation(); openBook(book); }}
                                  onKeyDown={(e) => { if (!book.contentKey && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openBook(book); } }}
                                  className={`group flex w-full cursor-pointer items-center justify-between rounded-xl border border-ds-border bg-white p-3 text-left no-underline shadow-ds-1 transition-colors hover:border-ds-gold hover:bg-ds-ivory ${focusRing}`}>
                                  <span className="text-sm font-semibold text-ds-text transition-colors group-hover:text-ds-maroon">{book.name}</span>
                                  <Icon name="chevron-right" className="h-4 w-4 text-ds-gold-ink opacity-60 transition-opacity group-hover:opacity-100" />
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </main>
        )}

        {/* Suggested Reading Paths */}
        {activeTab === 'books' && (
          <section className="mx-auto mt-10 max-w-4xl border-t border-ds-border pt-16 pb-20">
            <div className="space-y-6 text-center">
              <h2 className="font-cormorant text-3xl font-semibold text-ds-text sm:text-4xl">Suggested Reading Paths</h2>
              <p className="text-ds-text-muted">Curated sequences for exploring timeless Vedic wisdom.</p>
              <div className="mt-8 grid grid-cols-1 gap-6 text-left md:grid-cols-3">
                {[
                  { title: "Begin with the Gita", icon: 'book-open-ornate' as SacredIconName, desc: "Start with the foundational spiritual philosophy of self-realization.", books: books.filter(b => b.tags?.includes('gita')).slice(0, 3) },
                  { title: "Explore the Epics", icon: 'bow-arrow' as SacredIconName, desc: "The Ramayana and Mahabharata — living narratives of Dharma.", books: books.filter(b => b.tags?.includes('itihasa') || bookToCategoryTag(b) === 'ramayana' || bookToCategoryTag(b) === 'mahabharata').slice(0, 3) },
                  { title: "Vedic Hymns", icon: 'palm-leaf-manuscript' as SacredIconName, desc: "The oldest spiritual texts, mantras, and cosmic knowledge.", books: books.filter(b => b.tags?.includes('veda')).slice(0, 3) },
                ].map((path, i) => (
                  <div key={i} className="flex h-full flex-col rounded-2xl border border-ds-border bg-white p-6 shadow-ds-1 transition-[border-color,transform] duration-300 hover:-translate-y-1 hover:border-ds-gold">
                    <IconMedallion icon={path.icon} size="sm" className="mb-4" />
                    <h4 className="mb-2 font-cormorant text-xl font-semibold text-ds-text">{path.title}</h4>
                    <p className="mb-4 flex-grow text-sm leading-relaxed text-ds-text-muted">{path.desc}</p>
                    <div className="mt-auto space-y-2">
                      {path.books.map(book => (
                        <button key={book.id} type="button"
                          onClick={() => openBook(book)}
                          className={`btn-unstyled ignore-theme-hover flex w-full cursor-pointer items-center justify-between rounded-xl border border-ds-border bg-ds-parchment p-2.5 text-left text-xs font-semibold text-ds-text transition-colors hover:border-ds-gold hover:bg-ds-ivory ${focusRing}`}>
                          <span className="truncate pr-2">{book.name}</span>
                          <Icon name="chevron-right" className="h-3 w-3 flex-shrink-0 text-ds-gold-ink" />
                        </button>
                      ))}
                      {path.books.length === 0 && <p className="p-2 text-center text-xs italic text-ds-text-muted">Wait for texts to arrive.</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Dharma Guru Chat Panel */}
      <DharmaGuruPanel />
    </div>
  );
};

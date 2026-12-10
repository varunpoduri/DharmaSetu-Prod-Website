import type { PageSection } from '../navSections';

/** Sections for the header dropdowns. Each id must exist on the page. */

/** Dharma Gurukul (/dharma-gurukul), in page order. `courses` is a tab: its link opens that tab. */
export const GURUKUL_SECTIONS: PageSection[] = [
  { id: 'verse-of-the-day', label: 'Verse of the day' },
  { id: 'library', label: 'Sacred texts' },
  { id: 'in-preparation', label: 'In preparation' },
  { id: 'suggested-reading', label: 'Suggested reading' },
  { id: 'courses', label: 'Courses' },
  { id: 'faq', label: 'FAQ' },
];

/** Vedic Scriptures index (/vedic-scriptures), in page order: one card per Veda, then the library groups. */
export const VEDAS_SECTIONS: PageSection[] = [
  { id: 'rigveda', label: 'Rigveda' },
  { id: 'yajurveda', label: 'Yajurveda' },
  { id: 'samaveda', label: 'Samaveda' },
  { id: 'atharvaveda', label: 'Atharvaveda' },
  { id: 'oral-tradition', label: 'A living oral tradition' },
  { id: 'vedanta', label: 'Vedanta and the Upanishads' },
  { id: 'upavedas', label: 'Upavedas: Ayurveda, Natya and more' },
  { id: 'vedangas', label: 'Vedangas' },
  { id: 'agamas', label: 'Agamas and Tantras' },
  { id: 'darshanas', label: 'Darshanas' },
  { id: 'itihasa-puranas', label: 'Itihasa and Puranas' },
];

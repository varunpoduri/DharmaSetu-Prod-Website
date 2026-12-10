import type { PageSection } from '../navSections';

/**
 * Sections on this page for the header dropdown, in page order. Each id must exist on the page
 * (see components/Home.tsx). Only sections that always render are listed: the Daily Dharma Quest,
 * personalized feed and testimonials appear conditionally, so they are left out.
 */
export const HOME_SECTIONS: PageSection[] = [
  { id: 'verse-of-the-day', label: 'Verse of the Day' },
  { id: 'spiritual-journey', label: 'What We Offer' },
  { id: 'three-pillars', label: 'Three Pillars' },
  { id: 'featured-temples', label: 'Featured Temples' },
  { id: 'poojas', label: 'Poojas' },
  { id: 'yatras', label: 'Yatras' },
  { id: 'pandits', label: 'Pandits' },
  { id: 'bal-vihar', label: 'Bal Vihar' },
  { id: 'live-darshan', label: 'Live Darshan' },
  { id: 'events', label: 'Events' },
  { id: 'temple-restoration', label: 'Temple Restoration' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'seva', label: 'Offer Seva' },
  { id: 'festivals', label: 'Festivals' },
  { id: 'sevas-open', label: 'Book a Seva' },
  { id: 'faq', label: 'FAQ' },
];

import { useEffect, useRef } from 'react';
import type { PageSection } from '../navSections';
import { SECTION_EVENT } from '../routes';

/** Sections for the header dropdowns. Each id must exist on the page. */
export const MEDITATION_SECTIONS: PageSection[] = [
  { id: 'by-day', label: 'By Day' },
  { id: 'by-deity', label: 'By Deity' },
  { id: 'by-purpose', label: 'By Purpose' },
  { id: 'festivals', label: 'Festivals' },
  { id: 'all-tracks', label: 'All Tracks' },
  { id: 'timer', label: 'Timer' },
  { id: 'your-practice', label: 'Your Practice' },
  { id: 'faq', label: 'FAQ' },
];

export const CHANTING_SECTIONS: PageSection[] = [
  { id: 'chants', label: 'Chants' },
  { id: 'meaning', label: 'Meaning' },
  { id: 'japa-counter', label: 'Japa Counter' },
  { id: 'recite', label: 'Recite & Verify' },
  { id: 'kids', label: 'Kids' },
  { id: 'faq', label: 'FAQ' },
];

export const SADHANA_SECTIONS: PageSection[] = [
  { id: 'today', label: 'Today' },
  { id: 'your-record', label: 'Your Record' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'faq', label: 'FAQ' },
];

export const PANCHANG_SECTIONS: PageSection[] = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This Week' },
  { id: 'five-limbs', label: 'Five Limbs' },
  { id: 'muhurtas', label: 'Muhurtas' },
  { id: 'observance', label: 'Observance' },
  { id: 'faq', label: 'FAQ' },
];

/**
 * Opens the tab or mode that holds a section named in the URL hash (`/chanting-zone#kids`):
 * on load, on `hashchange` and on the router's section event. App then scrolls the element
 * with that id into view (it retries until the element has rendered).
 */
export const useSectionHash = (ids: string[], onSection: (id: string) => void) => {
  const onSectionRef = useRef(onSection);
  onSectionRef.current = onSection;
  const idsKey = ids.join('|');

  useEffect(() => {
    const known = idsKey.split('|');
    const open = () => {
      const id = decodeURIComponent(window.location.hash.replace(/^#/, ''));
      if (id && known.includes(id)) onSectionRef.current(id);
    };
    open();
    window.addEventListener('hashchange', open);
    window.addEventListener(SECTION_EVENT, open);
    return () => {
      window.removeEventListener('hashchange', open);
      window.removeEventListener(SECTION_EVENT, open);
    };
  }, [idsKey]);
};

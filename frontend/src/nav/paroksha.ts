import type { PageSection } from '../navSections';

/**
 * Sections on this page for the header dropdown, in page order. Each id must exist on the page
 * (see components/DivyaMarga.tsx). `how-it-works` and `sevas` live in the Sevas tab and
 * `my-sankalpas` is the My sankalpas tab: the page opens the right tab for each link.
 */
export const PAROKSHA_SECTIONS: PageSection[] = [
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'sevas', label: 'Sevas' },
  { id: 'my-sankalpas', label: 'My Sankalpas' },
  { id: 'faq', label: 'FAQ' },
];

/**
 * Sections inside each page, used by the header dropdowns ("go to that part of the page").
 *
 * Each entry's `id` must match an element id on that page (e.g. <section id="how-it-works">).
 * Link format: the page path plus `#<id>`, e.g. /paroksha-seva#how-it-works.
 * After navigation, App scrolls the element with that id into view.
 *
 * Each page's list lives in its own file under ./nav/ so pages can be edited independently.
 */
import { HOME_SECTIONS } from './nav/home';
import { PAROKSHA_SECTIONS } from './nav/paroksha';
import { MART_SECTIONS } from './nav/mart';
import { GURUKUL_SECTIONS, VEDAS_SECTIONS } from './nav/gurukul';
import { MEDITATION_SECTIONS, CHANTING_SECTIONS, SADHANA_SECTIONS, PANCHANG_SECTIONS } from './nav/practice';
import { SATSANG_SECTIONS } from './nav/satsang';

export interface PageSection {
  id: string;
  label: string;
}

/** Keyed by internal view name (see routes.ts). */
export const NAV_SECTIONS: Record<string, PageSection[]> = {
  home: HOME_SECTIONS,
  divyaMarga: PAROKSHA_SECTIONS,
  mart: MART_SECTIONS,
  knowledge: GURUKUL_SECTIONS,
  library: VEDAS_SECTIONS,
  meditationZone: MEDITATION_SECTIONS,
  chantingZone: CHANTING_SECTIONS,
  dailySadhana: SADHANA_SECTIONS,
  panchang: PANCHANG_SECTIONS,
  satsang: SATSANG_SECTIONS,
};

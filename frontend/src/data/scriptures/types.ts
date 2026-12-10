/**
 * Types for the Vedic Scriptures library beyond the four Vedas
 * (/vedic-scriptures/<slug>): Vedanta and the Upanishads, Upavedas, Vedangas,
 * Agamas, Darshanas, and Itihasa and Puranas.
 *
 * Content rules (same as data/vedas.ts):
 * - Only facts that are standard and widely attested in the traditional
 *   literature and mainstream reference works.
 * - Where traditions differ (attributions, counts, dates, classifications),
 *   say so in the text instead of picking one.
 * - Quote Sanskrit only where the wording and the reference are certain.
 * - Every topic carries `reviewStatus: 'pending-scholar-review'` until a
 *   scholar has signed it off; the page shows the scholar-review note.
 */
import type { SacredIconName } from '../../components/sacred/SacredIcon';
import type { ReviewStatus } from '../vedas';

export type ScriptureGroupId =
  | 'vedanta'
  | 'upavedas'
  | 'vedangas'
  | 'agamas'
  | 'darshanas'
  | 'itihasa-puranas';

/** A short labelled fact shown beside the hero, e.g. { label: 'Veda', value: 'Krishna Yajurveda' }. */
export interface ScriptureFact {
  label: string;
  value: string;
}

/** A verse or mahavakya with an exact, certain reference. */
export interface ScriptureVerse {
  /** Devanagari text. */
  devanagari: string;
  /** IAST or simple roman transliteration. */
  roman: string;
  /** Plain-English rendering. */
  meaning: string;
  /** Exact reference, e.g. "Chandogya Upanishad 6.8.7". */
  reference: string;
}

/** A section of prose. `id` becomes the anchor (`#<id>`) and the table-of-contents entry. */
export interface ScriptureSection {
  id: string;
  title: string;
  paragraphs: string[];
  /** Optional short list under the prose (names, divisions, terms). */
  points?: { term: string; text: string }[];
}

export interface ScriptureKeyText {
  name: string;
  devanagari?: string;
  /** One line: author/tradition, date range if well established, what it covers. */
  note: string;
}

export interface ScriptureFaq {
  q: string;
  /** Direct, factual answer in 1–3 sentences. */
  a: string;
}

export interface ScriptureTopic {
  /** URL slug: /vedic-scriptures/<slug>. Lowercase, hyphenated, readable. */
  slug: string;
  group: ScriptureGroupId;
  /** Display name, e.g. "Katha Upanishad". */
  name: string;
  devanagari: string;
  /** Short name for cards and prev/next links, e.g. "Katha". Defaults to name. */
  shortName?: string;
  icon: SacredIconName;
  /** One line under the title. */
  epithet: string;
  /** Page <title> (without the site name), about 50–65 characters. */
  metaTitle: string;
  /** Meta description, about 130–160 characters. */
  metaDescription: string;
  /** 2–5 quick facts for the hero panel. */
  facts: ScriptureFact[];
  /** A famous verse or mahavakya, only when the wording and reference are certain. */
  verse?: ScriptureVerse;
  /** 3–6 sections of prose; about 300–600 words in total. */
  sections: ScriptureSection[];
  keyTexts: ScriptureKeyText[];
  /** 3–5 questions with direct answers. */
  faqs: ScriptureFaq[];
  /** Slugs of related topics (or Veda ids: rigveda, yajurveda, samaveda, atharvaveda). */
  related: string[];
  reviewStatus: ReviewStatus;
}

export interface ScriptureGroup {
  id: ScriptureGroupId;
  name: string;
  devanagari: string;
  icon: SacredIconName;
  /** One-line description for the hub card. */
  blurb: string;
  /** Topic slugs in reading order; the first is the group's overview page. */
  slugs: string[];
}

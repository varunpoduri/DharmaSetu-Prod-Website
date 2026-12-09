/**
 * Small, dependency-free pluralisation helpers for UI copy.
 *
 *   pluralize(1, 'track')            -> "1 track"
 *   pluralize(3, 'track')            -> "3 tracks"
 *   pluralize(2, 'devotee')          -> "2 devotees"
 *   pluralize(2, 'library', 'libraries') -> "2 libraries"
 *   pluralize(5, 'class', undefined, { includeCount: false }) -> "classes"
 *   plural(2, 'temple')              -> "temples" (word only)
 */

export interface PluralizeOptions {
  /** Prefix the number to the word. Default true. */
  includeCount?: boolean;
  /** Locale used to format the number. Default 'en-IN'. */
  locale?: string;
}

const IRREGULAR: Record<string, string> = {
  person: 'people',
  child: 'children',
  man: 'men',
  woman: 'women',
  mantra: 'mantras',
  puja: 'pujas',
  seva: 'sevas',
};

/** Returns the plural form of an English noun (best-effort, lower-risk rules). */
export function pluralWord(word: string): string {
  const lower = word.toLowerCase();
  if (IRREGULAR[lower]) {
    const p = IRREGULAR[lower];
    return word[0] === word[0].toUpperCase() ? p[0].toUpperCase() + p.slice(1) : p;
  }
  if (/[^aeiou]y$/i.test(word)) return word.slice(0, -1) + 'ies';
  if (/(s|x|z|ch|sh)$/i.test(word)) return word + 'es';
  return word + 's';
}

/** Word only, singular or plural depending on n. */
export function plural(n: number, singular: string, pluralForm?: string): string {
  return Math.abs(n) === 1 ? singular : (pluralForm ?? pluralWord(singular));
}

/** "1 track" / "3 tracks". Pass `pluralForm` for irregular nouns. */
export function pluralize(
  n: number,
  singular: string,
  pluralForm?: string,
  options: PluralizeOptions = {},
): string {
  const { includeCount = true, locale = 'en-IN' } = options;
  const word = plural(n, singular, pluralForm);
  if (!includeCount) return word;
  const count = Number.isFinite(n) ? n.toLocaleString(locale) : String(n);
  return `${count} ${word}`;
}

export default pluralize;

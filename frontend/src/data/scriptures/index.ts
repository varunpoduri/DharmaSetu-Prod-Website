/**
 * The Vedic Scriptures library beyond the four Vedas.
 * Each topic is a page at /vedic-scriptures/<slug> (route: library/<slug>).
 */
import type { ScriptureGroup, ScriptureGroupId, ScriptureTopic } from './types';
import { VEDANTA_TOPICS } from './vedanta';
import { UPANISHAD_TOPICS_1 } from './upanishads-1';
import { UPANISHAD_TOPICS_2 } from './upanishads-2';
import { UPAVEDA_TOPICS } from './upavedas';
import { VEDANGA_TOPICS } from './vedangas';
import { AGAMA_TOPICS } from './agamas';
import { DARSHANA_TOPICS } from './darshanas';
import { ITIHASA_PURANA_TOPICS } from './itihasa-puranas';

export type * from './types';

/** Hub groups, in the order they appear on /vedic-scriptures. */
export const SCRIPTURE_GROUPS: ScriptureGroup[] = [
  {
    id: 'vedanta',
    name: 'Vedanta and the Upanishads',
    devanagari: 'वेदान्त · उपनिषद्',
    icon: 'diya',
    blurb: 'The end and summit of the Veda: the principal Upanishads, the Brahma Sutras, the Bhagavad Gita and the schools that read them.',
    slugs: [
      'vedanta',
      'upanishads',
      'isha-upanishad',
      'kena-upanishad',
      'katha-upanishad',
      'prashna-upanishad',
      'mundaka-upanishad',
      'mandukya-upanishad',
      'taittiriya-upanishad',
      'aitareya-upanishad',
      'chandogya-upanishad',
      'brihadaranyaka-upanishad',
      'shvetashvatara-upanishad',
      'kaushitaki-upanishad',
      'maitri-upanishad',
      'brahma-sutras',
      'bhagavad-gita',
      'schools-of-vedanta',
    ],
  },
  {
    id: 'upavedas',
    name: 'Upavedas',
    devanagari: 'उपवेद',
    icon: 'kalash',
    blurb: 'The applied sciences attached to the Vedas: Ayurveda, Dhanurveda, Gandharvaveda with the Natya Shastra, and Sthapatya Veda.',
    slugs: ['upavedas', 'ayurveda', 'dhanurveda', 'gandharvaveda', 'natya-shastra', 'sthapatya-veda'],
  },
  {
    id: 'vedangas',
    name: 'Vedangas',
    devanagari: 'वेदाङ्ग',
    icon: 'book-open-ornate',
    blurb: 'The six limbs that keep the Veda sound, grammatical, understood and correctly timed in ritual.',
    slugs: ['vedangas', 'shiksha', 'chandas', 'vyakarana', 'nirukta', 'jyotisha', 'kalpa'],
  },
  {
    id: 'agamas',
    name: 'Agamas and Tantras',
    devanagari: 'आगम',
    icon: 'gopuram',
    blurb: 'The scriptures of temple worship: Shaiva Agamas, Vaishnava Pancharatra and Vaikhanasa, and the Shakta Tantras.',
    slugs: ['agamas', 'shaiva-agamas', 'vaishnava-agamas', 'shakta-tantras'],
  },
  {
    id: 'darshanas',
    name: 'Darshanas',
    devanagari: 'दर्शन',
    icon: 'focus',
    blurb: 'The six classical schools of philosophy: Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa and Vedanta.',
    slugs: ['darshanas'],
  },
  {
    id: 'itihasa-puranas',
    name: 'Itihasa and Puranas',
    devanagari: 'इतिहास · पुराण',
    icon: 'gada',
    blurb: 'The Ramayana, the Mahabharata and the eighteen Mahapuranas: the Veda taught through story.',
    slugs: ['itihasa-puranas'],
  },
];

export const SCRIPTURE_TOPICS: ScriptureTopic[] = [
  ...VEDANTA_TOPICS,
  ...UPANISHAD_TOPICS_1,
  ...UPANISHAD_TOPICS_2,
  ...UPAVEDA_TOPICS,
  ...VEDANGA_TOPICS,
  ...AGAMA_TOPICS,
  ...DARSHANA_TOPICS,
  ...ITIHASA_PURANA_TOPICS,
];

const BY_SLUG = new Map(SCRIPTURE_TOPICS.map((t) => [t.slug, t]));

export const getScriptureTopic = (slug?: string | null): ScriptureTopic | undefined =>
  slug ? BY_SLUG.get(slug.toLowerCase()) : undefined;

export const getScriptureGroup = (id: ScriptureGroupId): ScriptureGroup =>
  SCRIPTURE_GROUPS.find((g) => g.id === id) ?? SCRIPTURE_GROUPS[0];

/** Topics of a group in reading order (slugs without data are skipped). */
export const groupTopics = (id: ScriptureGroupId): ScriptureTopic[] =>
  getScriptureGroup(id).slugs.map((s) => BY_SLUG.get(s)).filter((t): t is ScriptureTopic => Boolean(t));

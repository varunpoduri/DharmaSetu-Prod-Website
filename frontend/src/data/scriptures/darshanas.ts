/**
 * Darshanas group: the six astika schools of Indian philosophy.
 */
import type { ScriptureTopic } from './types';

export const DARSHANA_TOPICS: ScriptureTopic[] = [
  {
    slug: 'darshanas',
    group: 'darshanas',
    name: 'The Six Darshanas',
    shortName: 'Darshanas',
    devanagari: 'षड्दर्शन',
    icon: 'focus',
    epithet: 'Six classical ways of seeing reality that accept the authority of the Veda',
    metaTitle: 'The Six Darshanas: Nyaya, Samkhya, Yoga, Vedanta and More',
    metaDescription:
      'An introduction to the six astika darshanas of Hindu philosophy: Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa and Vedanta, their founders, texts and key ideas.',
    facts: [
      { label: 'Meaning', value: 'Darshana: a way of seeing, a viewpoint' },
      { label: 'Number', value: 'Six astika schools' },
      { label: 'Pairs', value: 'Nyaya–Vaisheshika, Samkhya–Yoga, Mimamsa–Vedanta' },
      { label: 'Basis', value: 'Each has a root sutra or karika text' },
    ],
    verse: {
      devanagari: 'योगश्चित्तवृत्तिनिरोधः ।',
      roman: 'yogash chitta-vritti-nirodhah',
      meaning: 'Yoga is the stilling of the movements of the mind.',
      reference: 'Yoga Sutras of Patanjali 1.2',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Darshana comes from the root drish, “to see”. A darshana is a way of seeing reality, a complete system of thought with its own account of knowledge, the world, the self and liberation. Six are called astika, meaning that they accept the authority of the Veda, though they draw on it in very different ways.',
          'By convention the six are studied in three pairs, because each pair shares much of its method or subject: Nyaya with Vaisheshika, Samkhya with Yoga, and Mimamsa with Vedanta. Each school traces itself to a foundational text in short sutras or verses, which later teachers explained in commentaries.',
          'The Buddhist, Jaina and Charvaka (materialist) schools do not accept the authority of the Veda and are classified separately as nastika. They were in constant debate with the six darshanas, and each side sharpened its arguments in response to the other.',
        ],
      },
      {
        id: 'nyaya',
        title: 'Nyaya',
        paragraphs: [
          'Nyaya, the school of logic, is traced to Gautama, also called Akshapada, and his Nyaya Sutras. It studies the pramanas, the valid means of knowledge, and accepts four: perception (pratyaksha), inference (anumana), comparison (upamana) and reliable testimony (shabda). Vatsyayana’s Nyaya Bhashya is the oldest surviving commentary. Its methods of argument and debate were adopted across Indian philosophy, and its later form, Navya-Nyaya, became a precise technical language.',
        ],
      },
      {
        id: 'vaisheshika',
        title: 'Vaisheshika',
        paragraphs: [
          'Vaisheshika is traced to Kanada and his Vaisheshika Sutras. It classifies everything that exists into padarthas, categories: substance (dravya), quality (guna), action (karma), universal (samanya), particularity (vishesha) and inherence (samavaya), to which non-existence (abhava) was later added. Prashastapada’s treatise became its standard exposition. It holds that material things are made of paramanu, indivisible atoms. Over time it merged with Nyaya into a single system.',
        ],
      },
      {
        id: 'samkhya',
        title: 'Samkhya',
        paragraphs: [
          'Samkhya is traditionally founded by the sage Kapila, but its oldest surviving text is the Samkhya Karika of Ishvarakrishna. It distinguishes two realities: purusha, pure consciousness, and prakriti, primal nature. Prakriti is made of three gunas, sattva, rajas and tamas, and unfolds into intellect, ego, mind, senses and elements, making twenty-five tattvas, or principles, in all. Liberation is the discernment of purusha as distinct from prakriti.',
        ],
      },
      {
        id: 'yoga',
        title: 'Yoga',
        paragraphs: [
          'The Yoga darshana is based on the Yoga Sutras of Patanjali, about 195 or 196 sutras in four padas, the count differing slightly between editions. It largely shares Samkhya’s account of purusha and prakriti, and adds Ishvara as a special purusha to be meditated on. The commentary attributed to Vyasa, the Yoga Bhashya, is the classic guide to the text. Its practical method is ashtanga, the eight limbs: yama, niyama, asana, pranayama, pratyahara, dharana, dhyana and samadhi.',
        ],
      },
      {
        id: 'mimamsa',
        title: 'Mimamsa',
        paragraphs: [
          'Mimamsa, or Purva Mimamsa, is based on the Mimamsa Sutras of Jaimini. It studies dharma as taught in the Veda and develops careful rules for interpreting Vedic injunctions and ritual. Shabara’s commentary is its classic exposition, and later Kumarila Bhatta and Prabhakara founded its two main sub-schools. Its rules of interpretation also shaped Hindu law and Vedanta.',
        ],
      },
      {
        id: 'vedanta',
        title: 'Vedanta',
        paragraphs: [
          'Vedanta, or Uttara Mimamsa, is based on Badarayana’s Brahma Sutras, read together with the Upanishads and the Bhagavad Gita. It inquires into Brahman, the self and liberation, and has given rise to several schools, including Advaita, Vishishtadvaita and Dvaita. See the Vedanta pages for more.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Nyaya Sutras', devanagari: 'न्यायसूत्र', note: 'Gautama (Akshapada); logic, debate and the means of knowledge.' },
      { name: 'Vaisheshika Sutras', devanagari: 'वैशेषिकसूत्र', note: 'Kanada; the categories of existence and atomism.' },
      { name: 'Samkhya Karika', devanagari: 'साङ्ख्यकारिका', note: 'Ishvarakrishna; the oldest surviving Samkhya text.' },
      { name: 'Yoga Sutras', devanagari: 'योगसूत्र', note: 'Patanjali; four padas on the mind, practice and liberation.' },
      { name: 'Mimamsa Sutras', devanagari: 'मीमांसासूत्र', note: 'Jaimini; dharma and the interpretation of the Veda.' },
      { name: 'Brahma Sutras', devanagari: 'ब्रह्मसूत्र', note: 'Badarayana; the foundational text of Vedanta.' },
    ],
    faqs: [
      {
        q: 'What are the six darshanas of Hindu philosophy?',
        a: 'The six darshanas are Nyaya, Vaisheshika, Samkhya, Yoga, Mimamsa and Vedanta. They are called astika because they accept the authority of the Veda.',
      },
      {
        q: 'Why are the darshanas grouped in pairs?',
        a: 'Each pair shares much of its method or subject: Nyaya and Vaisheshika in logic and the analysis of reality, Samkhya and Yoga in the theory of purusha and prakriti, and Mimamsa and Vedanta in the interpretation of the Veda.',
      },
      {
        q: 'What are the four pramanas in Nyaya?',
        a: 'Nyaya accepts four pramanas, or means of valid knowledge: perception (pratyaksha), inference (anumana), comparison (upamana) and reliable testimony (shabda).',
      },
      {
        q: 'What is the difference between astika and nastika schools?',
        a: 'Astika schools accept the authority of the Veda, while nastika schools, such as the Buddhist, Jaina and Charvaka, do not.',
      },
    ],
    related: ['vedanta', 'brahma-sutras', 'schools-of-vedanta', 'upanishads'],
    reviewStatus: 'pending-scholar-review',
  },
];

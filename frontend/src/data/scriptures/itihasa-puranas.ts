/**
 * Itihasa and Puranas group: the two epics and the Puranas.
 */
import type { ScriptureTopic } from './types';

export const ITIHASA_PURANA_TOPICS: ScriptureTopic[] = [
  {
    slug: 'itihasa-puranas',
    group: 'itihasa-puranas',
    name: 'Itihasa and Puranas',
    shortName: 'Itihasa-Purana',
    devanagari: 'इतिहास · पुराण',
    icon: 'gada',
    epithet: 'The Ramayana, the Mahabharata and the Puranas, through which most people have come to know dharma',
    metaTitle: 'Itihasa and Puranas: Ramayana, Mahabharata and 18 Puranas',
    metaDescription:
      'An introduction to the Itihasa and Puranas: the Ramayana and Mahabharata, the five marks of a Purana, and the traditional list of the eighteen Mahapuranas.',
    facts: [
      { label: 'Itihasa', value: 'Ramayana and Mahabharata' },
      { label: 'Mahapuranas', value: '18, with some variation in the lists' },
      { label: 'Attribution', value: 'Ramayana to Valmiki; Mahabharata and Puranas to Vyasa' },
    ],
    sections: [
      {
        id: 'itihasa',
        title: 'The two epics',
        paragraphs: [
          'Itihasa means “so indeed it was”, and refers to the two great epics. The Ramayana of Valmiki, honoured as the adi-kavya or first poem, tells the life of Rama in seven kandas and is traditionally said to contain about 24,000 shlokas. The kandas are Bala, Ayodhya, Aranya, Kishkindha, Sundara, Yuddha and Uttara.',
          'The Mahabharata, attributed to Vyasa, tells of the conflict between the Pandavas and Kauravas in 18 parvas and is traditionally said to contain about 100,000 shlokas. It includes the Bhagavad Gita in the Bhishma Parva and the Vishnu Sahasranama in the Anushasana Parva. Tradition calls it the fifth Veda, and the Chandogya Upanishad already speaks of itihasa-purana as a fifth Veda.',
          'The Mahabharata is framed as a story told and retold: Vaishampayana recites it to King Janamejaya, and the bard Ugrashravas later retells it to the sages of the Naimisha forest. The Harivamsha, on the life of Krishna, is treated as its supplement. A critical edition based on many manuscripts was prepared at the Bhandarkar Oriental Research Institute in Pune.',
        ],
      },
      {
        id: 'puranas',
        title: 'The Puranas',
        paragraphs: [
          'Purana means “ancient”. The Puranas retell creation, the lines of gods, sages and kings, and the stories and worship of the deities, and they carry teaching on dharma, pilgrimage, vows and devotion. Tradition attributes them to Vyasa. A Purana is classically said to have five marks, though the existing texts range far beyond them.',
        ],
        points: [
          { term: 'Sarga', text: 'Creation of the universe.' },
          { term: 'Pratisarga', text: 'Secondary creation and dissolution.' },
          { term: 'Vamsha', text: 'Genealogies of gods and sages.' },
          { term: 'Manvantara', text: 'The ages of the Manus.' },
          { term: 'Vamshanucharita', text: 'The histories of royal dynasties.' },
        ],
      },
      {
        id: 'mahapuranas',
        title: 'The eighteen Mahapuranas',
        paragraphs: [
          'Tradition counts eighteen Mahapuranas, or great Puranas, listed below with their Sanskrit names. The lists vary slightly between sources: some include the Vayu Purana in place of the Shiva Purana, and some traditions regard the Devi Bhagavata rather than the Bhagavata as the Mahapurana. There are also Upapuranas, or secondary Puranas, as well as many local and temple Puranas.',
        ],
        points: [
          { term: 'Brahma', text: 'ब्रह्मपुराण' },
          { term: 'Padma', text: 'पद्मपुराण' },
          { term: 'Vishnu', text: 'विष्णुपुराण' },
          { term: 'Shiva', text: 'शिवपुराण; some lists give the Vayu Purana instead.' },
          { term: 'Bhagavata', text: 'भागवतपुराण' },
          { term: 'Narada', text: 'नारदपुराण' },
          { term: 'Markandeya', text: 'मार्कण्डेयपुराण' },
          { term: 'Agni', text: 'अग्निपुराण' },
          { term: 'Bhavishya', text: 'भविष्यपुराण' },
          { term: 'Brahmavaivarta', text: 'ब्रह्मवैवर्तपुराण' },
          { term: 'Linga', text: 'लिङ्गपुराण' },
          { term: 'Varaha', text: 'वराहपुराण' },
          { term: 'Skanda', text: 'स्कन्दपुराण' },
          { term: 'Vamana', text: 'वामनपुराण' },
          { term: 'Kurma', text: 'कूर्मपुराण' },
          { term: 'Matsya', text: 'मत्स्यपुराण' },
          { term: 'Garuda', text: 'गरुडपुराण' },
          { term: 'Brahmanda', text: 'ब्रह्माण्डपुराण' },
        ],
      },
    ],
    keyTexts: [
      { name: 'Ramayana', devanagari: 'रामायण', note: 'Valmiki; the life of Rama in seven kandas.' },
      { name: 'Mahabharata', devanagari: 'महाभारत', note: 'Vyasa; 18 parvas, including the Bhagavad Gita.' },
      { name: 'Bhagavata Purana', devanagari: 'भागवतपुराण', note: 'Centred on Vishnu and the life of Krishna; central to many Vaishnava traditions.' },
      { name: 'Vishnu Purana', devanagari: 'विष्णुपुराण', note: 'A Vaishnava Purana that closely follows the five marks.' },
      { name: 'Markandeya Purana', devanagari: 'मार्कण्डेयपुराण', note: 'Contains the Devi Mahatmya, central to Shakta worship.' },
    ],
    faqs: [
      {
        q: 'What is the difference between Itihasa and Purana?',
        a: 'Itihasa refers to the two epics, the Ramayana and the Mahabharata, which tell a connected story of particular heroes. The Puranas are encyclopaedic texts on creation, genealogies, the deities and their worship.',
      },
      {
        q: 'How many Puranas are there?',
        a: 'Tradition counts eighteen Mahapuranas, though the lists vary slightly, along with a number of Upapuranas and many local Puranas.',
      },
      {
        q: 'Why is the Mahabharata called the fifth Veda?',
        a: 'Tradition calls the Mahabharata the fifth Veda because it brings the teaching of the Vedas, including the Bhagavad Gita, to all people through story.',
      },
      {
        q: 'What are the five marks of a Purana?',
        a: 'The five marks (pancha-lakshana) are sarga (creation), pratisarga (secondary creation and dissolution), vamsha (genealogies), manvantara (the ages of the Manus) and vamshanucharita (dynastic histories).',
      },
    ],
    related: ['bhagavad-gita', 'vedanta', 'upanishads', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },
];

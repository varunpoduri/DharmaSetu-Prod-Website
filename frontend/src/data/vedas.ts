/**
 * Overview data for the four Vedas, shown on /vedic-scriptures.
 *
 * Scope: only facts that are standard and widely attested in the traditional
 * literature and in mainstream reference works. Where traditions differ (shakha
 * counts, Upaveda assignments, rishi attributions), the text says so instead of
 * picking one. A rishi of `null` means the attribution is not settled enough to
 * print; the UI shows "Attribution varies".
 *
 * Every entry carries `reviewStatus: 'pending-scholar-review'` until a Vedic
 * scholar has signed it off (owner request R6).
 */

export type VedaId = 'rigveda' | 'yajurveda' | 'samaveda' | 'atharvaveda';

export type ReviewStatus = 'pending-scholar-review' | 'scholar-reviewed';

export interface VedaStat {
  /** Display value, e.g. "1,028" or "~10,552". */
  value: string;
  /** What is being counted, e.g. "Suktas". */
  label: string;
}

/** One division of a samhita, drawn as a proportional bar. */
export interface VedaDivision {
  label: string;
  /** Count used for the bar length (e.g. suktas in the mandala). */
  count: number;
  unit: string;
  /** Short note, e.g. the rishi family of a family book. */
  note?: string;
  highlight?: boolean;
}

export interface VedaStructure {
  /** e.g. "Shakala Samhita" or "Shukla Yajurveda — Vajasaneyi Samhita". */
  title: string;
  summary: string;
  stats: VedaStat[];
  divisions?: { caption: string; items: VedaDivision[] };
  notes?: string[];
}

export interface VedaShakha {
  name: string;
  status: string;
}

export interface VedaTextGroup {
  kind: 'Samhita' | 'Brahmana' | 'Aranyaka' | 'Upanishad';
  items: { name: string; note?: string }[];
}

export interface VedaSukta {
  name: string;
  /** Opening words in Devanagari, only where the wording is certain. */
  incipit?: string;
  location: string;
  /** Rishi drashta (seer). null = attribution varies; not printed. */
  rishi: string | null;
  deity: string;
  meaning: string;
}

export interface VedaDeity {
  name: string;
  note: string;
}

export interface Veda {
  id: VedaId;
  name: string;
  devanagari: string;
  transliteration: string;
  /** One-line description used on the index card. */
  epithet: string;
  /** Three headline numbers for the index card and detail hero. */
  headline: VedaStat[];
  overview: string[];
  structures: VedaStructure[];
  shakhaIntro: string;
  shakhas: VedaShakha[];
  texts: VedaTextGroup[];
  suktas: VedaSukta[];
  deities: VedaDeity[];
  upaveda: { name: string; devanagari: string; note: string };
  priest: { title: string; devanagari: string; role: string };
  funFacts: string[];
  /** Key into the existing book reader (`/read/<contentKey>`). */
  contentKey: string;
  reviewStatus: ReviewStatus;
}

export const VEDAS: Veda[] = [
  // -------------------------------------------------------------------------
  {
    id: 'rigveda',
    name: 'Rigveda',
    devanagari: 'ऋग्वेद',
    transliteration: 'Ṛgveda',
    epithet: 'The Veda of verses of praise — the oldest of the four.',
    headline: [
      { value: '10', label: 'Mandalas' },
      { value: '1,028', label: 'Suktas' },
      { value: '~10,552', label: 'Mantras' },
    ],
    overview: [
      'The Rigveda takes its name from ṛc, a verse of praise. It is the oldest of the four Vedas, and much of the Samaveda and parts of the Yajurveda are drawn from it. Its hymns are said to have been "seen" by rishis — hence rishi drashta, the seer of a mantra — rather than composed.',
      'Every sukta is traditionally identified by three things: its rishi, its devata (deity) and its chandas (metre). These are recorded in the Sarvanukramani, the index attributed to Katyayana.',
    ],
    structures: [
      {
        title: 'Shakala Samhita',
        summary:
          'The text in use today is the Shakala recension: 10 mandalas (books) holding 1,028 suktas (hymns), counting the 11 Valakhilya hymns placed in Mandala 8. The mantra count is usually given as about 10,552; totals differ slightly depending on how verses are counted.',
        stats: [
          { value: '10', label: 'Mandalas' },
          { value: '1,028', label: 'Suktas' },
          { value: '~10,552', label: 'Mantras' },
        ],
        divisions: {
          caption: 'Suktas in each mandala',
          items: [
            { label: 'Mandala 1', count: 191, unit: 'suktas', note: 'Many rishis; opens with the Agni Sukta' },
            { label: 'Mandala 2', count: 43, unit: 'suktas', note: 'Family book — Gritsamada', highlight: true },
            { label: 'Mandala 3', count: 62, unit: 'suktas', note: 'Family book — Vishvamitra', highlight: true },
            { label: 'Mandala 4', count: 58, unit: 'suktas', note: 'Family book — Vamadeva', highlight: true },
            { label: 'Mandala 5', count: 87, unit: 'suktas', note: 'Family book — Atri', highlight: true },
            { label: 'Mandala 6', count: 75, unit: 'suktas', note: 'Family book — Bharadvaja', highlight: true },
            { label: 'Mandala 7', count: 104, unit: 'suktas', note: 'Family book — Vasishtha', highlight: true },
            { label: 'Mandala 8', count: 103, unit: 'suktas', note: 'Mostly the Kanva family; includes the 11 Valakhilya hymns' },
            { label: 'Mandala 9', count: 114, unit: 'suktas', note: 'Entirely to Soma Pavamana, the purified Soma' },
            { label: 'Mandala 10', count: 191, unit: 'suktas', note: 'Many rishis; Purusha, Nasadiya and other cosmological hymns' },
          ],
        },
        notes: [
          'Mandalas 2 to 7 are called the "family books": each is the collection of one rishi family.',
          'For recitation the same text is also divided into 8 ashtakas of 8 adhyayas each.',
        ],
      },
    ],
    shakhaIntro:
      "Patanjali's Mahabhashya remembers 21 shakhas (recensions) of the Rigveda. Only one survives in full.",
    shakhas: [
      { name: 'Shakala', status: 'Survives in full; the Rigveda Samhita recited and printed today.' },
      { name: 'Bashkala', status: 'Known by name and from a small number of recorded differences; no complete samhita in use.' },
      { name: 'Ashvalayana and Shankhayana', status: 'Ritual schools whose sutras and associated texts are preserved.' },
    ],
    texts: [
      { kind: 'Samhita', items: [{ name: 'Rigveda Samhita (Shakala)' }] },
      { kind: 'Brahmana', items: [{ name: 'Aitareya Brahmana' }, { name: 'Kaushitaki (Shankhayana) Brahmana' }] },
      { kind: 'Aranyaka', items: [{ name: 'Aitareya Aranyaka' }, { name: 'Kaushitaki (Shankhayana) Aranyaka' }] },
      { kind: 'Upanishad', items: [{ name: 'Aitareya Upanishad', note: 'Part of the Aitareya Aranyaka' }, { name: 'Kaushitaki Upanishad' }] },
    ],
    suktas: [
      {
        name: 'Agni Sukta',
        incipit: 'अग्निमीळे पुरोहितं',
        location: 'RV 1.1',
        rishi: 'Madhuchchhandas Vaishvamitra',
        deity: 'Agni',
        meaning: 'The very first hymn: Agni is praised as the household priest who carries offerings to the gods.',
      },
      {
        name: 'Gayatri Mantra',
        incipit: 'तत्सवितुर्वरेण्यं भर्गो देवस्य धीमहि',
        location: 'RV 3.62.10',
        rishi: 'Vishvamitra',
        deity: 'Savitr',
        meaning: 'We meditate on the radiant light of Savitr; may it inspire our minds.',
      },
      {
        name: 'Mahamrityunjaya Mantra',
        incipit: 'त्र्यम्बकं यजामहे',
        location: 'RV 7.59.12',
        rishi: 'Vasishtha',
        deity: 'Rudra (Tryambaka)',
        meaning: 'We worship the three-eyed one; may he free us from death as a ripe cucumber from its stalk, not from immortality.',
      },
      {
        name: 'Purusha Sukta',
        incipit: 'सहस्रशीर्षा पुरुषः',
        location: 'RV 10.90',
        rishi: 'Narayana',
        deity: 'Purusha',
        meaning: 'The cosmic Person, with a thousand heads, eyes and feet, from whose sacrifice the world takes shape.',
      },
      {
        name: 'Hiranyagarbha Sukta',
        incipit: 'हिरण्यगर्भः समवर्तताग्रे',
        location: 'RV 10.121',
        rishi: 'Hiranyagarbha Prajapatya',
        deity: 'Ka (Prajapati)',
        meaning: 'The golden womb that arose in the beginning; each verse asks to which god we should offer worship.',
      },
      {
        name: 'Vak Sukta (Devi Sukta)',
        incipit: 'अहं रुद्रेभिर्वसुभिश्चरामि',
        location: 'RV 10.125',
        rishi: 'Vak Ambhrini',
        deity: 'Vak',
        meaning: 'Divine Speech speaks in the first person as the power that moves through all the gods.',
      },
      {
        name: 'Nasadiya Sukta',
        incipit: 'नासदासीन्नो सदासीत्तदानीम्',
        location: 'RV 10.129',
        rishi: 'Prajapati Parameshthi',
        deity: 'Creation (Bhavavritta)',
        meaning: 'There was neither being nor non-being then; it closes by asking whether even the overseer knows how creation arose.',
      },
      {
        name: 'Samjnana Sukta',
        incipit: 'सं गच्छध्वं सं वदध्वं',
        location: 'RV 10.191',
        rishi: 'Samvanana Angirasa',
        deity: 'Agni; Samjnana (concord)',
        meaning: 'The last hymn of the Rigveda: walk together, speak together, let your minds be in harmony.',
      },
      {
        name: 'Shri Sukta',
        incipit: 'हिरण्यवर्णां हरिणीं',
        location: 'Rigveda Khila (supplement), appended after Mandala 5',
        rishi: null,
        deity: 'Shri (Lakshmi)',
        meaning: 'A prayer to Shri for prosperity and abundance. It is a khila, so it stands outside the 1,028 suktas; khila numbering differs between editions.',
      },
    ],
    deities: [
      { name: 'Indra', note: 'King of the gods and slayer of Vritra; about a quarter of all suktas are addressed to him.' },
      { name: 'Agni', note: 'The sacred fire and messenger between people and gods; roughly 200 hymns, and the first word of the Rigveda.' },
      { name: 'Soma', note: 'The sacred plant and its pressed drink; all of Mandala 9 praises Soma Pavamana.' },
      { name: 'Varuna and Mitra', note: 'Guardians of ṛta, the cosmic and moral order, and of oaths.' },
      { name: 'The Ashvins', note: 'Twin horsemen and divine physicians who rescue and heal.' },
      { name: 'Ushas', note: 'The Dawn, celebrated in some of the most lyrical hymns.' },
      { name: 'Savitr and Surya', note: 'The sun as impeller and as light; Savitr is the deity of the Gayatri.' },
      { name: 'Rudra and the Maruts', note: 'Rudra the fierce healer (e.g. RV 2.33) and his sons, the storm gods.' },
      { name: 'Vishnu', note: 'Praised in a few hymns (e.g. RV 1.154) for his three strides across the worlds.' },
      { name: 'Vak and Sarasvati', note: 'Speech, and the river-goddess of inspiration.' },
    ],
    upaveda: {
      name: 'Ayurveda',
      devanagari: 'आयुर्वेद',
      note: 'The common listing pairs the Rigveda with Ayurveda. Traditions differ: the Sushruta and Charaka Samhitas connect Ayurveda with the Atharvaveda instead.',
    },
    priest: {
      title: 'Hotr',
      devanagari: 'होता',
      role: 'The invoking priest, who recites Rigvedic verses (shastras) to call the gods to the yajna.',
    },
    funFacts: [
      'Mandala 1 and Mandala 10 both contain exactly 191 suktas.',
      'The Gayatri Mantra as chanted begins with "Om bhūr bhuvaḥ svaḥ", but those words are not part of RV 3.62.10 itself; the verse starts at "tat savitur vareṇyam".',
      'The Gayatri Mantra is in the gayatri metre: three lines of eight syllables, 24 in all.',
      'Thirty Rigveda manuscripts held at the Bhandarkar Oriental Research Institute, Pune, were added to UNESCO\'s Memory of the World Register in 2007.',
      'The Rigveda has been preserved orally, generation after generation, using cross-checking recitation methods such as pada, krama, jata and ghana patha. UNESCO recognises the tradition of Vedic chanting as Intangible Cultural Heritage.',
    ],
    contentKey: 'rigveda',
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    id: 'yajurveda',
    name: 'Yajurveda',
    devanagari: 'यजुर्वेद',
    transliteration: 'Yajurveda',
    epithet: 'The Veda of sacrificial formulas — the working manual of the yajna.',
    headline: [
      { value: '2', label: 'Branches' },
      { value: '40', label: 'Adhyayas (Shukla)' },
      { value: '7', label: 'Kandas (Krishna)' },
    ],
    overview: [
      'Yajus means a sacrificial formula, largely in prose. The Yajurveda gives the words spoken by the adhvaryu priest as he performs the physical acts of the yajna — measuring the altar, kindling the fire, making the offerings.',
      'It has two branches. The Shukla ("white") Yajurveda keeps the mantras on their own, with the explanation in a separate Brahmana. The Krishna ("black") Yajurveda mixes the mantras with their prose explanation in the same text.',
    ],
    structures: [
      {
        title: 'Shukla Yajurveda — Vajasaneyi Samhita',
        summary:
          'Preserved in two recensions, Madhyandina and Kanva. The Madhyandina text has 40 adhyayas (chapters) and about 1,975 kandikas (mantra units). Its last chapter, Adhyaya 40, is the Isha Upanishad.',
        stats: [
          { value: '40', label: 'Adhyayas' },
          { value: '~1,975', label: 'Kandikas' },
          { value: '2', label: 'Recensions' },
        ],
      },
      {
        title: 'Krishna Yajurveda — Taittiriya Samhita',
        summary:
          'The most widely recited Krishna Yajurveda text, especially in South India. It is arranged in 7 kandas (books) divided into 44 prapathakas (also called prashnas). Shri Rudram is in Kanda 4.',
        stats: [
          { value: '7', label: 'Kandas' },
          { value: '44', label: 'Prapathakas' },
        ],
      },
    ],
    shakhaIntro:
      "Patanjali's Mahabhashya remembers 101 shakhas of the Yajurveda. A handful survive across the two branches.",
    shakhas: [
      { name: 'Madhyandina (Shukla)', status: 'Survives; widely followed in North India.' },
      { name: 'Kanva (Shukla)', status: 'Survives; its own Vajasaneyi Samhita and Shatapatha Brahmana recension.' },
      { name: 'Taittiriya (Krishna)', status: 'Survives; the dominant Yajurveda tradition in South India.' },
      { name: 'Maitrayani (Krishna)', status: 'Survives; Maitrayani Samhita.' },
      { name: 'Katha / Kathaka (Krishna)', status: 'Survives; Kathaka Samhita.' },
      { name: 'Kapishthala-Katha (Krishna)', status: 'Survives only in part.' },
    ],
    texts: [
      { kind: 'Samhita', items: [{ name: 'Vajasaneyi Samhita', note: 'Shukla' }, { name: 'Taittiriya, Maitrayani and Kathaka Samhitas', note: 'Krishna' }] },
      {
        kind: 'Brahmana',
        items: [
          { name: 'Shatapatha Brahmana', note: 'Shukla; "of a hundred paths" — 100 adhyayas in the Madhyandina recension' },
          { name: 'Taittiriya Brahmana', note: 'Krishna' },
        ],
      },
      {
        kind: 'Aranyaka',
        items: [
          { name: 'Brihadaranyaka', note: 'Shukla; the closing part of the Shatapatha Brahmana' },
          { name: 'Taittiriya Aranyaka', note: 'Krishna' },
        ],
      },
      {
        kind: 'Upanishad',
        items: [
          { name: 'Isha Upanishad', note: 'Shukla; Vajasaneyi Samhita, Adhyaya 40' },
          { name: 'Brihadaranyaka Upanishad', note: 'Shukla' },
          { name: 'Taittiriya Upanishad', note: 'Krishna; Taittiriya Aranyaka 7–9' },
          { name: 'Katha Upanishad', note: 'Krishna; Katha shakha' },
          { name: 'Shvetashvatara Upanishad', note: 'Krishna' },
          { name: 'Maitri (Maitrayaniya) Upanishad', note: 'Krishna; Maitrayani shakha' },
        ],
      },
    ],
    suktas: [
      {
        name: 'Isha Upanishad',
        incipit: 'ईशा वास्यमिदं सर्वम्',
        location: 'Shukla YV, Vajasaneyi Samhita 40',
        rishi: null,
        deity: 'Isha, the Lord; the Self',
        meaning: 'All this is pervaded by the Lord; enjoy through renunciation and do not covet.',
      },
      {
        name: 'Purusha Sukta',
        incipit: 'सहस्रशीर्षा पुरुषः',
        location: 'Shukla YV, Vajasaneyi Samhita 31',
        rishi: 'Narayana',
        deity: 'Purusha',
        meaning: 'The Rigvedic hymn of the cosmic Person, as recited in the Yajurveda.',
      },
      {
        name: 'Shiva Sankalpa Sukta',
        incipit: 'तन्मे मनः शिवसङ्कल्पमस्तु',
        location: 'Shukla YV, Vajasaneyi Samhita 34.1–6',
        rishi: null,
        deity: 'Manas (the mind)',
        meaning: 'Each verse ends with the prayer: may my mind be of auspicious resolve.',
      },
      {
        name: 'Shri Rudram — Namakam',
        incipit: 'नमस्ते रुद्र मन्यव',
        location: 'Krishna YV, Taittiriya Samhita 4.5',
        rishi: null,
        deity: 'Rudra',
        meaning: 'Salutations to Rudra in his many forms, everywhere and in everything. The Shukla counterpart is Vajasaneyi Samhita 16.',
      },
      {
        name: 'Shri Rudram — Chamakam',
        incipit: 'अग्नाविष्णू सजोषसा',
        location: 'Krishna YV, Taittiriya Samhita 4.7',
        rishi: null,
        deity: 'Agni and Vishnu',
        meaning: 'A long litany of "ca me" — "and to me" — asking for every good thing in life. Chanted after the Namakam.',
      },
      {
        name: 'Taittiriya Upanishad — the convocation address',
        incipit: 'सत्यं वद । धर्मं चर ।',
        location: 'Krishna YV, Taittiriya Upanishad 1.11',
        rishi: null,
        deity: 'Teaching (upadesha)',
        meaning: 'The teacher\'s parting words to the student: speak the truth, practise dharma, do not neglect study.',
      },
    ],
    deities: [
      { name: 'Agni', note: 'The fire at the heart of every rite the Yajurveda describes.' },
      { name: 'Prajapati', note: 'Lord of creatures, closely tied to the yajna itself in the Brahmanas.' },
      { name: 'Vishnu', note: 'Identified with the yajna ("yajño vai viṣṇuḥ" in the Brahmanas).' },
      { name: 'Rudra', note: 'Honoured in the Shatarudriya (Shri Rudram).' },
      { name: 'Indra', note: 'Recipient of Soma offerings in the great rites.' },
      { name: 'Savitr, Soma and Vayu', note: 'Invoked throughout the ritual formulas.' },
    ],
    upaveda: {
      name: 'Dhanurveda',
      devanagari: 'धनुर्वेद',
      note: 'The science of archery and warfare is the Upaveda usually linked with the Yajurveda.',
    },
    priest: {
      title: 'Adhvaryu',
      devanagari: 'अध्वर्यु',
      role: 'The officiating priest who performs the physical work of the yajna while murmuring the yajus formulas.',
    },
    funFacts: [
      'The Vishnu Purana tells how Yajnavalkya gave up the Yajurveda he had learned from Vaishampayana; the other disciples took it up as partridges (tittiri) — hence "Taittiriya". Yajnavalkya then received the Shukla Yajurveda from the Sun.',
      'The Shatapatha Brahmana ("of a hundred paths") is named for its 100 adhyayas.',
      'Shri Rudram contains "namaḥ śivāya", the words of the five-syllable Panchakshari mantra.',
      'The Shulba Sutras, which give precise geometry for building fire altars, belong to the Yajurveda\'s Kalpa tradition (Baudhayana, Apastamba and Katyayana).',
    ],
    contentKey: 'yajurveda',
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    id: 'samaveda',
    name: 'Samaveda',
    devanagari: 'सामवेद',
    transliteration: 'Sāmaveda',
    epithet: 'The Veda of chants — Rigvedic verses set to melody.',
    headline: [
      { value: '2', label: 'Archikas' },
      { value: '~1,875', label: 'Verses' },
      { value: '~75', label: 'Not in Rigveda' },
    ],
    overview: [
      'Saman means melody. The Samaveda gives the verses that the udgatr priest and his assistants sing at the Soma rites, and the melodies to which they are sung.',
      'It has two parts: the archikas, collections of verses, and the ganas, song-books that record how the verses are transformed into chant — with lengthened vowels, inserted syllables (stobhas) and notation for pitch.',
    ],
    structures: [
      {
        title: 'Kauthuma Samhita',
        summary:
          'The Kauthuma recension has about 1,875 verses counting repetitions (around 1,549 distinct verses). All but about 75 are found in the Rigveda, mostly in Mandalas 8 and 9.',
        stats: [
          { value: '2', label: 'Archikas' },
          { value: '~1,875', label: 'Verses' },
          { value: '~75', label: 'Not in Rigveda' },
        ],
        divisions: {
          caption: 'Verses in each archika',
          items: [
            { label: 'Purvarchika', count: 650, unit: 'verses', note: 'Single verses, arranged by deity (Agni, Indra, Soma Pavamana) and metre; includes the Aranyaka section' },
            { label: 'Uttararchika', count: 1225, unit: 'verses', note: 'Verses grouped, mostly in threes, in the order they are sung in the rites' },
          ],
        },
        notes: [
          'The melodies are collected in four ganas: Gramageya, Aranyageya, Uha and Uhya.',
          'Verse counts vary slightly between editions.',
        ],
      },
    ],
    shakhaIntro:
      "Patanjali's Mahabhashya speaks of the Samaveda as having a thousand paths. Three recensions survive.",
    shakhas: [
      { name: 'Kauthuma', status: 'Survives; the most widely chanted recension today.' },
      { name: 'Ranayaniya', status: 'Survives; very close to Kauthuma in text, differing mainly in chant.' },
      { name: 'Jaiminiya (Talavakara)', status: 'Survives in a few communities, notably in Kerala and Tamil Nadu.' },
    ],
    texts: [
      { kind: 'Samhita', items: [{ name: 'Kauthuma, Ranayaniya and Jaiminiya Samhitas' }] },
      {
        kind: 'Brahmana',
        items: [
          { name: 'Panchavimsha (Tandya Maha) Brahmana' },
          { name: 'Shadvimsha Brahmana' },
          { name: 'Jaiminiya Brahmana' },
          { name: 'Chandogya Brahmana', note: 'Its later part is the Chandogya Upanishad' },
        ],
      },
      { kind: 'Aranyaka', items: [{ name: 'Jaiminiya Upanishad Brahmana (Talavakara)', note: 'Usually classed with the Aranyaka layer' }] },
      {
        kind: 'Upanishad',
        items: [
          { name: 'Chandogya Upanishad', note: 'Kauthuma tradition' },
          { name: 'Kena Upanishad', note: 'Part of the Jaiminiya Upanishad Brahmana' },
        ],
      },
    ],
    suktas: [
      {
        name: 'Opening verse of the Samaveda',
        incipit: 'अग्न आ याहि वीतये',
        location: 'SV 1.1 (Purvarchika); also RV 6.16.10',
        rishi: 'Bharadvaja',
        deity: 'Agni',
        meaning: 'Come, Agni, to the feast; praised, come to carry the offerings and sit as priest on the sacred grass.',
      },
      {
        name: 'Udgitha — meditation on Om',
        location: 'Chandogya Upanishad 1.1',
        rishi: null,
        deity: 'Om as the Udgitha',
        meaning: 'The Chandogya opens by teaching that Om, the essence of the chant, should be meditated upon as the Udgitha.',
      },
      {
        name: 'Tat tvam asi',
        incipit: 'तत्त्वमसि',
        location: 'Chandogya Upanishad 6.8.7',
        rishi: 'Uddalaka Aruni (teacher, to his son Shvetaketu)',
        deity: 'Sat, the Real; the Self',
        meaning: '"That thou art" — one of the four Mahavakyas: the subtle essence of all things is the Self, and you are that.',
      },
      {
        name: 'Kena Upanishad',
        incipit: 'केनेषितं पतति प्रेषितं मनः',
        location: 'Jaiminiya Upanishad Brahmana',
        rishi: null,
        deity: 'Brahman',
        meaning: 'By whom is the mind sent forth? It asks what lies behind the senses and the mind themselves.',
      },
    ],
    deities: [
      { name: 'Agni', note: 'The first section of the Purvarchika is to Agni.' },
      { name: 'Indra', note: 'The largest group of verses in the Purvarchika.' },
      { name: 'Soma Pavamana', note: 'Many chants come from Rigveda Mandala 9, sung as the Soma is purified.' },
    ],
    upaveda: {
      name: 'Gandharvaveda',
      devanagari: 'गान्धर्ववेद',
      note: 'The science of music, song and dance is the Upaveda of the Samaveda.',
    },
    priest: {
      title: 'Udgatr',
      devanagari: 'उद्गाता',
      role: 'The chanter, who sings the samans during the Soma rites.',
    },
    funFacts: [
      'In the Bhagavad Gita (10.22), Krishna says "vedānāṃ sāmavedo\'smi" — among the Vedas, I am the Samaveda.',
      'Almost the whole text is Rigvedic verse: what makes it a separate Veda is the melody.',
      'The Samaveda is often called a root of Indian classical music, and its Upaveda, the Gandharvaveda, is the science of music.',
      '"Tat tvam asi", one of the four Mahavakyas, comes from the Chandogya Upanishad of the Samaveda.',
    ],
    contentKey: 'samaveda',
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    id: 'atharvaveda',
    name: 'Atharvaveda',
    devanagari: 'अथर्ववेद',
    transliteration: 'Atharvaveda',
    epithet: 'The Veda of the Atharvans — everyday life, healing and deep philosophy.',
    headline: [
      { value: '20', label: 'Kandas' },
      { value: '730', label: 'Suktas' },
      { value: '~6,000', label: 'Mantras' },
    ],
    overview: [
      'The Atharvaveda is named after the rishis Atharvan and Angiras; its older name is Atharvangirasa. Alongside prayers for healing, protection, a long life, a good harvest, marriage and the household, it contains some of the most philosophical hymns of the Vedic corpus, on Time, the cosmic pillar and the Earth.',
      'Older texts speak of the "trayi vidya", the threefold knowledge of the Rig, Yajur and Sama Vedas. The Atharvaveda is counted as the fourth Veda; traditions differ on how its standing was viewed in the earliest period.',
    ],
    structures: [
      {
        title: 'Shaunaka Samhita',
        summary:
          'The Shaunaka recension has 20 kandas (books), 730 suktas and about 6,000 mantras. Roughly a sixth of it is in prose, and a sizeable part, including most of Kanda 20, is shared with the Rigveda.',
        stats: [
          { value: '20', label: 'Kandas' },
          { value: '730', label: 'Suktas' },
          { value: '~6,000', label: 'Mantras' },
        ],
        notes: [
          'Kanda 12 opens with the Bhumi Sukta; Kanda 15 is the Vratya book; Kanda 20 is mostly hymns to Indra for the Soma rites.',
        ],
      },
    ],
    shakhaIntro:
      "Patanjali's Mahabhashya remembers nine shakhas of the Atharvaveda. Two survive.",
    shakhas: [
      { name: 'Shaunaka', status: 'Survives; the recension most often printed and translated.' },
      { name: 'Paippalada', status: 'Survives; long known from a single Kashmiri birch-bark manuscript until manuscripts and a living tradition were found in Odisha in the 20th century.' },
    ],
    texts: [
      { kind: 'Samhita', items: [{ name: 'Shaunaka Samhita' }, { name: 'Paippalada Samhita' }] },
      { kind: 'Brahmana', items: [{ name: 'Gopatha Brahmana' }] },
      { kind: 'Aranyaka', items: [{ name: 'No Aranyaka survives for the Atharvaveda' }] },
      {
        kind: 'Upanishad',
        items: [
          { name: 'Mundaka Upanishad' },
          { name: 'Mandukya Upanishad', note: '12 verses on Om and the four states of consciousness' },
          { name: 'Prashna Upanishad', note: 'Six questions put to the sage Pippalada' },
        ],
      },
    ],
    suktas: [
      {
        name: 'Bhumi Sukta (Prithvi Sukta)',
        incipit: 'माता भूमिः पुत्रो अहं पृथिव्याः',
        location: 'AV (Shaunaka) 12.1',
        rishi: 'Atharvan',
        deity: 'Bhumi, the Earth',
        meaning: '63 verses to the Earth as mother: "Earth is my mother, I am her son" (verse 12).',
      },
      {
        name: 'Skambha Sukta',
        location: 'AV 10.7',
        rishi: null,
        deity: 'Skambha, the cosmic support',
        meaning: 'Asks what the pillar is on which earth, sky and all the worlds are fixed.',
      },
      {
        name: 'Brahmacharya Sukta',
        location: 'AV 11.5',
        rishi: null,
        deity: 'The Brahmachari',
        meaning: 'Praises the student of the Veda and the discipline of brahmacharya as a power that sustains the world.',
      },
      {
        name: 'Kala Sukta',
        location: 'AV 19.53–54',
        rishi: null,
        deity: 'Kala, Time',
        meaning: 'Time as the first cause, the horse with seven reins that carries all beings.',
      },
      {
        name: 'Sammanasya Sukta',
        location: 'AV 3.30',
        rishi: null,
        deity: 'Harmony (Sammanasya)',
        meaning: 'A prayer for one heart and one mind in the family, without hostility.',
      },
      {
        name: 'Satyameva Jayate',
        incipit: 'सत्यमेव जयते',
        location: 'Mundaka Upanishad 3.1.6',
        rishi: 'Angiras (teacher, to Shaunaka)',
        deity: 'Satya, Truth',
        meaning: 'Truth alone triumphs, not falsehood. It is the national motto of India.',
      },
    ],
    deities: [
      { name: 'Bhumi', note: 'The Earth, honoured as mother in the Bhumi Sukta.' },
      { name: 'Rudra (as Bhava and Sharva)', note: 'Invoked for protection from harm and illness.' },
      { name: 'Agni', note: 'Protector and dispeller of disease and harm.' },
      { name: 'Indra', note: 'Especially in Kanda 20, shared with the Rigveda.' },
      { name: 'Varuna', note: 'All-seeing guardian of truth.' },
      { name: 'Kala, Skambha, Prana and Brahman', note: 'Philosophical principles raised to the status of deities.' },
    ],
    upaveda: {
      name: 'Arthashastra or Sthapatyaveda',
      devanagari: 'अर्थशास्त्र / स्थापत्यवेद',
      note: 'Traditions differ. Some lists give Arthashastra (statecraft), others Sthapatyaveda or Shilpashastra (architecture). Ayurveda is also closely linked to the Atharvaveda by the Sushruta and Charaka Samhitas.',
    },
    priest: {
      title: 'Brahman',
      devanagari: 'ब्रह्मा',
      role: 'The overseer of the whole yajna, who sits in silence and corrects errors. Tradition associates this role with the Atharvaveda.',
    },
    funFacts: [
      '"Satyameva Jayate", the national motto of India, comes from the Mundaka Upanishad of the Atharvaveda.',
      'The Mandukya Upanishad has only 12 verses, the shortest of the principal Upanishads.',
      'The Bhumi Sukta (AV 12.1) has 63 verses and is often cited as one of the earliest hymns of reverence for the Earth.',
      'The Paippalada recension was long known from a single Kashmiri birch-bark manuscript, until manuscripts and reciters were found in Odisha in the 20th century.',
    ],
    contentKey: 'atharvaveda',
    reviewStatus: 'pending-scholar-review',
  },
];

export const getVeda = (id: string | null | undefined): Veda | undefined =>
  id ? VEDAS.find((v) => v.id === id.toLowerCase()) : undefined;

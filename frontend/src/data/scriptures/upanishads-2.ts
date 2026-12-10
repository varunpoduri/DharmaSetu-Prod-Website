/**
 * Principal Upanishads, part 2: Aitareya, Chandogya, Brihadaranyaka (the last
 * three of the ten commented on by Shankara), then Shvetashvatara, Kaushitaki
 * and Maitri, which are often added to make a longer list of principal
 * Upanishads.
 *
 * Content rules: see ./types.ts. Every topic is pending scholar review.
 */
import type { ScriptureTopic } from './types';

export const UPANISHAD_TOPICS_2: ScriptureTopic[] = [
  // ───────────────────────────────────────────── Aitareya
  {
    slug: 'aitareya-upanishad',
    group: 'vedanta',
    name: 'Aitareya Upanishad',
    shortName: 'Aitareya',
    devanagari: 'ऐतरेयोपनिषद्',
    icon: 'heart-lotus',
    epithet: 'The Rigveda’s Upanishad of creation from the self and of consciousness as Brahman.',
    metaTitle: 'Aitareya Upanishad: Creation from the Self and Prajnanam Brahma',
    metaDescription:
      'The Aitareya Upanishad of the Rigveda: creation from the atman, the three births of the self, and the mahavakya prajnanam brahma, consciousness is Brahman.',
    facts: [
      { label: 'Veda', value: 'Rigveda' },
      { label: 'Source text', value: 'Aitareya Aranyaka 2.4–2.6' },
      { label: 'Length', value: 'Three short chapters (adhyayas)' },
      { label: 'Key idea', value: 'Consciousness (prajnana) is Brahman' },
    ],
    verse: {
      devanagari: 'प्रज्ञानं ब्रह्म',
      roman: 'prajñānaṃ brahma',
      meaning: 'Consciousness is Brahman.',
      reference:
        'Aitareya Upanishad 3.3 (numbered 3.1.3 in editions that divide the chapter into a section)',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Aitareya Upanishad is a short prose Upanishad of the Rigveda. It is one of the ten Upanishads on which Shankara wrote commentaries, the group often called the mukhya or principal Upanishads.',
          'Its name links it to the Aitareya branch of Rigvedic learning, which also preserves the Aitareya Brahmana and the Aitareya Aranyaka. Tradition connects that branch with the sage Mahidasa Aitareya.',
          'In a few pages it moves from an account of creation to a single question: what is the self that we worship? Its answer, that consciousness is Brahman, became one of the four great sayings (mahavakyas) of Vedanta.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The Upanishad forms chapters 4 to 6 of the second book of the Aitareya Aranyaka. In the Upanishad’s own numbering these become three chapters. The first is divided into three sections; the second and third are single sections.',
          'Because of these two ways of dividing the third chapter, its key verse is cited either as 3.3 or as 3.1.3. Both refer to the same passage.',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The first chapter opens with the statement that in the beginning the atman alone was here, and nothing else stirred. The self resolves to create the worlds, then shapes a cosmic person, from whose limbs come the powers of speech, sight, hearing and the rest. These powers enter the human body as the senses. Last of all, the self enters the body through the opening at the crown of the head.',
          'The second chapter describes three births of the self: conception, physical birth, and rebirth after death. It cites a Rigvedic verse of the sage Vamadeva, who is said to have known this truth while still in the womb.',
          'The third chapter asks which of the faculties is the self. It answers that all of them, and indeed all beings and all the gods, are guided by and founded on consciousness. The chapter ends with the words prajnanam brahma, consciousness is Brahman.',
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara’s commentary is widely read, and its introduction discusses renunciation and the place of ritual. Madhva also commented on the Aitareya from the Dvaita standpoint, and the Aranyaka as a whole was commented on by Sayana.',
          'Later Advaita tradition assigned one mahavakya to each Veda, and prajnanam brahma is the one taken from the Rigveda. Other schools read the saying differently, for example as describing Brahman as the conscious ground on which beings depend.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Aitareya Aranyaka',
        devanagari: 'ऐतरेय आरण्यक',
        note: 'Rigvedic forest-text; its second book, chapters 4–6, is the Upanishad.',
      },
      {
        name: 'Aitareya Brahmana',
        devanagari: 'ऐतरेय ब्राह्मण',
        note: 'The ritual Brahmana of the same Rigvedic branch.',
      },
      {
        name: 'Shankara’s Aitareya Upanishad Bhashya',
        note: 'Advaita commentary; one of Shankara’s ten Upanishad commentaries.',
      },
      {
        name: 'Madhva’s Aitareya Upanishad Bhashya',
        note: 'Dvaita commentary on the same text.',
      },
    ],
    faqs: [
      {
        q: 'What is the main teaching of the Aitareya Upanishad?',
        a: 'Its main teaching is that consciousness (prajnana) is Brahman. It reaches this by describing creation from the atman and then asking which faculty is truly the self.',
      },
      {
        q: 'Which Veda does the Aitareya Upanishad belong to?',
        a: 'It belongs to the Rigveda. It forms part of the second book of the Aitareya Aranyaka.',
      },
      {
        q: 'Where does prajnanam brahma appear?',
        a: 'Prajnanam brahma appears in the third chapter of the Aitareya Upanishad. Depending on the edition, the verse is numbered 3.3 or 3.1.3.',
      },
      {
        q: 'How many chapters does the Aitareya Upanishad have?',
        a: 'It has three chapters. The first is divided into three sections, while the second and third are single sections.',
      },
    ],
    related: ['upanishads', 'rigveda', 'taittiriya-upanishad', 'chandogya-upanishad', 'vedanta'],
    reviewStatus: 'pending-scholar-review',
  },

  // ───────────────────────────────────────────── Chandogya
  {
    slug: 'chandogya-upanishad',
    group: 'vedanta',
    name: 'Chandogya Upanishad',
    shortName: 'Chandogya',
    devanagari: 'छान्दोग्योपनिषद्',
    icon: 'banyan',
    epithet: 'The great Upanishad of the Samaveda, home of Om as the Udgitha and of tat tvam asi.',
    metaTitle: 'Chandogya Upanishad: Om, the Udgitha and Tat Tvam Asi',
    metaDescription:
      'The Chandogya Upanishad of the Samaveda: Om as the Udgitha, Uddalaka teaching Shvetaketu tat tvam asi, Satyakama, Narada and the city of Brahman.',
    facts: [
      { label: 'Veda', value: 'Samaveda (usually linked to the Kauthuma shakha)' },
      { label: 'Source text', value: 'Last eight chapters of the Chandogya Brahmana' },
      { label: 'Length', value: 'Eight prapathakas (chapters)' },
      { label: 'Key idea', value: 'Tat tvam asi: the self is the subtle essence of all' },
    ],
    verse: {
      devanagari: 'स य एषोऽणिमैतदात्म्यमिदं सर्वं तत्सत्यं स आत्मा तत्त्वमसि श्वेतकेतो इति',
      roman: 'sa ya eṣo ’ṇimaitadātmyam idaṃ sarvaṃ tat satyaṃ sa ātmā tat tvam asi śvetaketo iti',
      meaning:
        'That which is this finest essence: this whole world has it as its self. That is the real. That is the self. That you are, Shvetaketu.',
      reference: 'Chandogya Upanishad 6.8.7 (refrain repeated through 6.16)',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Chandogya Upanishad belongs to the Samaveda, the Veda of chant. Its name comes from the chandogas, the singers of the Samaveda. With the Brihadaranyaka it is one of the two largest and, in the view of most scholars, among the oldest Upanishads.',
          'It is one of the ten Upanishads on which Shankara commented. The Brahma Sutras draw on it more often than on almost any other Upanishad, so every school of Vedanta has had to engage with it closely.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The Chandogya Brahmana has ten chapters. The first two are mantras for household rites, and the remaining eight form the Upanishad. It is usually associated with the Kauthuma tradition of the Samaveda.',
          'The eight prapathakas are mostly prose. The early chapters meditate on the chant and its parts; the later ones turn to teachers and students and to the nature of the self.',
        ],
        points: [
          { term: 'Chapters 1–2', text: 'Om as the Udgitha, the central part of the sung chant, and meditations on the saman.' },
          { term: 'Chapter 3', text: 'The sun as the honey of the gods, and Shandilya’s teaching that all this is Brahman (3.14.1).' },
          { term: 'Chapters 4–5', text: 'Raikva, Satyakama Jabala, Upakosala, the teaching of the five fires, and the Vaishvanara self.' },
          { term: 'Chapter 6', text: 'Uddalaka Aruni teaches his son Shvetaketu: tat tvam asi.' },
          { term: 'Chapter 7', text: 'Sanatkumara leads Narada step by step to the infinite (bhuman).' },
          { term: 'Chapter 8', text: 'The city of Brahman and the small space within the heart; Prajapati teaches Indra and Virochana.' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The Upanishad opens by asking the reader to meditate on the syllable Om as the Udgitha. Ritual chant becomes a way into contemplation: each part of the sung verse is linked to breath, the sun and the elements.',
          'In the sixth chapter Shvetaketu returns home after twelve years of study, proud of his learning. His father Uddalaka asks whether he knows the teaching by which the unheard becomes heard. Just as everything made of clay is known by knowing clay, he says, the world is known by knowing its source, being (sat), which in the beginning was one only, without a second.',
          'Uddalaka then gives a series of examples. He has his son split the tiny seed of a nyagrodha (banyan) fruit and see nothing inside, yet from that unseen essence the great tree grows (6.12). He has him dissolve salt in water and taste it everywhere though it cannot be seen (6.13). Each lesson ends with the refrain tat tvam asi, that you are, first heard at 6.8.7.',
          'In the eighth chapter the body is called the city of Brahman. Within it is a small lotus and a small inner space (dahara), and the Upanishad says that everything in the outer world is contained within that space.',
        ],
      },
      {
        id: 'key-dialogues',
        title: 'Key dialogues',
        paragraphs: [
          'Satyakama Jabala asks his mother about his lineage so that he can seek a teacher. She does not know, and he reports this truthfully to the sage Haridrumata Gautama, who accepts him for his honesty. While tending the teacher’s cattle, Satyakama receives teachings from a bull, fire, a swan and a water-bird (4.4–4.9).',
          'In chapter 7 Narada comes to Sanatkumara knowing the Vedas, itihasa and purana and many sciences, yet still in sorrow. Sanatkumara leads him from name upward through speech, mind and other stages to the infinite (bhuman), saying that happiness lies in the infinite and not in the small.',
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara’s commentary reads tat tvam asi as the identity of the self and Brahman, and Advaita counts it as the mahavakya of the Samaveda. Ramanuja’s Vishishtadvaita reads it as teaching that Brahman is the inner self of the individual, who remains distinct. In Madhva’s Dvaita reading the passage is divided as sa atma atat tvam asi, “you are not that”, or understood as likeness rather than identity.',
          'Madhva and, in the Vishishtadvaita tradition, Rangaramanuja wrote commentaries on the Chandogya. Its stories, especially those of Shvetaketu and Satyakama, remain among the best-known teaching narratives in Hindu thought.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Chandogya Brahmana',
        devanagari: 'छान्दोग्य ब्राह्मण',
        note: 'Samaveda Brahmana of ten chapters; the last eight are the Upanishad.',
      },
      {
        name: 'Shankara’s Chandogya Upanishad Bhashya',
        note: 'Advaita commentary; one of Shankara’s ten Upanishad commentaries.',
      },
      {
        name: 'Madhva’s Chandogya Upanishad Bhashya',
        note: 'Dvaita commentary, including the reading atat tvam asi.',
      },
      {
        name: 'Brahma Sutras',
        devanagari: 'ब्रह्मसूत्र',
        note: 'Badarayana’s sutras, which repeatedly discuss Chandogya passages such as the dahara and bhuman teachings.',
      },
    ],
    faqs: [
      {
        q: 'What is the main teaching of the Chandogya Upanishad?',
        a: 'Its best-known teaching is tat tvam asi, that you are, given by Uddalaka Aruni to his son Shvetaketu. It teaches that the subtle essence of all things is the self.',
      },
      {
        q: 'Where does tat tvam asi appear in the Chandogya Upanishad?',
        a: 'Tat tvam asi first appears at Chandogya Upanishad 6.8.7. It is then repeated as a refrain through the rest of chapter 6, up to 6.16.',
      },
      {
        q: 'Which Veda does the Chandogya Upanishad belong to?',
        a: 'It belongs to the Samaveda and forms the last eight chapters of the Chandogya Brahmana. It is usually linked to the Kauthuma shakha.',
      },
      {
        q: 'What are the examples of salt and the banyan seed in the Chandogya?',
        a: 'Both are examples Uddalaka uses in chapter 6. Salt dissolved in water cannot be seen but can be tasted everywhere (6.13). The banyan seed shows nothing inside, yet the tree grows from it (6.12). Each points to an unseen essence that pervades everything.',
      },
      {
        q: 'Who is Satyakama Jabala?',
        a: 'Satyakama Jabala is a student in chapter 4 of the Chandogya Upanishad. He is accepted by his teacher because he told the truth about not knowing his lineage, and he later becomes a teacher himself.',
      },
    ],
    related: ['samaveda', 'upanishads', 'brihadaranyaka-upanishad', 'brahma-sutras', 'schools-of-vedanta'],
    reviewStatus: 'pending-scholar-review',
  },

  // ───────────────────────────────────────────── Brihadaranyaka
  {
    slug: 'brihadaranyaka-upanishad',
    group: 'vedanta',
    name: 'Brihadaranyaka Upanishad',
    shortName: 'Brihadaranyaka',
    devanagari: 'बृहदारण्यकोपनिषद्',
    icon: 'mukuta',
    epithet: 'The “great forest teaching” of the Shukla Yajurveda, centred on the sage Yajnavalkya.',
    metaTitle: 'Brihadaranyaka Upanishad: Yajnavalkya and Aham Brahmasmi',
    metaDescription:
      'The Brihadaranyaka Upanishad of the Shukla Yajurveda: Yajnavalkya with Maitreyi and Gargi, neti neti, aham brahmasmi and the prayer asato ma sadgamaya.',
    facts: [
      { label: 'Veda', value: 'Shukla Yajurveda' },
      { label: 'Source text', value: 'Closing part of the Shatapatha Brahmana (Kanva and Madhyandina recensions)' },
      { label: 'Length', value: 'Six adhyayas in three kandas' },
      { label: 'Key idea', value: 'Aham brahmasmi: the self known as Brahman' },
    ],
    verse: {
      devanagari: 'असतो मा सद्गमय। तमसो मा ज्योतिर्गमय। मृत्योर्मामृतं गमय॥',
      roman: 'asato mā sad gamaya, tamaso mā jyotir gamaya, mṛtyor mā amṛtaṃ gamaya',
      meaning: 'Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to immortality.',
      reference: 'Brihadaranyaka Upanishad 1.3.28',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Brihadaranyaka Upanishad is the largest of the principal Upanishads and, with the Chandogya, is generally regarded as among the oldest. Its name means the great (brihat) forest-text (aranyaka), referring both to its size and to its place as teaching meant for study apart from the village.',
          'It belongs to the Shukla (White) Yajurveda and is one of the ten Upanishads on which Shankara commented. Much of it centres on the sage Yajnavalkya, who also appears in the wider Shukla Yajurveda tradition.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The Upanishad forms the closing portion of the Shatapatha Brahmana. It survives in two recensions, the Kanva and the Madhyandina, which differ slightly in arrangement and numbering. Shankara commented on the Kanva text, and references here follow that numbering.',
          'Its six adhyayas are traditionally grouped into three kandas of two chapters each.',
        ],
        points: [
          { term: 'Madhu kanda (1–2)', text: 'Creation accounts, the self as dearest of all, Ajatashatru and Balaki, and the first Yajnavalkya–Maitreyi dialogue.' },
          { term: 'Yajnavalkya or Muni kanda (3–4)', text: 'The debates at King Janaka’s court and Yajnavalkya’s teachings to Janaka on waking, dream, deep sleep and death.' },
          { term: 'Khila kanda (5–6)', text: 'Supplementary teachings, rites and meditations, and lists of teachers (vamsha).' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'In 1.4.10 the Upanishad says that in the beginning this was Brahman, which knew itself as aham brahmasmi, “I am Brahman”, and so became all. Whoever among gods or humans comes to know this, it continues, becomes the all. Advaita counts aham brahmasmi as the mahavakya of the Yajurveda.',
          'Because the self is the knower, it cannot be described as an object. The Upanishad therefore teaches by negation: neti neti, “not this, not this” (first at 2.3.6). Yajnavalkya calls the self ungraspable, indestructible and unattached.',
          'The text also gives the prayer asato ma sadgamaya (1.3.28), which it explains itself: the unreal and darkness mean death, the real and light mean immortality. In 4.4.5 it states the principle that as a person acts, so that person becomes, linking action, desire and rebirth.',
          'In 5.2 Prajapati answers gods, humans and demons with the single syllable da, which each group hears as a different command: self-control (damyata), giving (datta) and compassion (dayadhvam).',
        ],
      },
      {
        id: 'key-dialogues',
        title: 'Key dialogues',
        paragraphs: [
          'Before leaving home, Yajnavalkya offers to divide his property between his two wives, Maitreyi and Katyayani. Maitreyi asks whether wealth could make her immortal; when he says no, she asks for his teaching instead. He tells her that a husband, wife, children or wealth are dear not for their own sake but for the sake of the self, which is to be seen, heard, reflected on and meditated upon (2.4, repeated with variations at 4.5).',
          'In book 3 King Janaka offers a thousand cows to the most learned. Yajnavalkya claims them and is questioned by a series of scholars. Gargi Vachaknavi questions him twice, the second time asking what space itself is woven upon, and he answers that it rests on the imperishable (akshara). Book 4 records his private teachings to Janaka.',
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara’s commentary on the Brihadaranyaka is the longest of his Upanishad commentaries, and his disciple Sureshvara expanded it in a large verse work, the Varttika. Madhva and later Vishishtadvaita writers such as Rangaramanuja also commented on it.',
          'The Maitreyi and Gargi dialogues are often cited as early records of women taking part in philosophical debate. The prayer asato ma sadgamaya is widely recited today, often apart from its original ritual setting.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Shatapatha Brahmana',
        devanagari: 'शतपथ ब्राह्मण',
        note: 'The Shukla Yajurveda Brahmana whose closing part is the Brihadaranyaka.',
      },
      {
        name: 'Shankara’s Brihadaranyaka Upanishad Bhashya',
        note: 'Advaita commentary on the Kanva recension; the longest of his Upanishad commentaries.',
      },
      {
        name: 'Sureshvara’s Brihadaranyaka Bhashya Varttika',
        note: 'Extended verse exposition of Shankara’s commentary by his disciple.',
      },
      {
        name: 'Madhva’s Brihadaranyaka Upanishad Bhashya',
        note: 'Dvaita commentary on the text.',
      },
    ],
    faqs: [
      {
        q: 'What is the Brihadaranyaka Upanishad about?',
        a: 'It is about the self (atman) and its identity with Brahman, taught largely through the sage Yajnavalkya. It includes the dialogues with Maitreyi and Gargi, the teaching neti neti and the saying aham brahmasmi.',
      },
      {
        q: 'Where does aham brahmasmi appear?',
        a: 'Aham brahmasmi appears in Brihadaranyaka Upanishad 1.4.10. Advaita Vedanta counts it as the mahavakya of the Yajurveda.',
      },
      {
        q: 'Which Upanishad contains asato ma sadgamaya?',
        a: 'Asato ma sadgamaya comes from the Brihadaranyaka Upanishad, at 1.3.28. In its original setting it accompanies a Vedic chant.',
      },
      {
        q: 'What does neti neti mean?',
        a: 'Neti neti means “not this, not this”. In the Brihadaranyaka Upanishad it describes the self by denying every limited description of it, first at 2.3.6.',
      },
      {
        q: 'Who were Maitreyi and Gargi?',
        a: 'Maitreyi was a wife of Yajnavalkya who asked him for the knowledge of immortality instead of wealth. Gargi Vachaknavi was a learned woman who questioned Yajnavalkya at King Janaka’s court.',
      },
    ],
    related: ['yajurveda', 'upanishads', 'chandogya-upanishad', 'isha-upanishad', 'kaushitaki-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },

  // ───────────────────────────────────────────── Shvetashvatara
  {
    slug: 'shvetashvatara-upanishad',
    group: 'vedanta',
    name: 'Shvetashvatara Upanishad',
    shortName: 'Shvetashvatara',
    devanagari: 'श्वेताश्वतरोपनिषद्',
    icon: 'trishul',
    epithet: 'A verse Upanishad of the Krishna Yajurveda that sees Brahman as Rudra, the one Lord.',
    metaTitle: 'Shvetashvatara Upanishad: Rudra, Yoga and Devotion',
    metaDescription:
      'The Shvetashvatara Upanishad of the Krishna Yajurveda: Brahman as Rudra-Shiva, Samkhya and yoga terms, maya, and devotion to God and to the guru.',
    facts: [
      { label: 'Veda', value: 'Krishna Yajurveda' },
      { label: 'Named for', value: 'The sage Shvetashvatara' },
      { label: 'Length', value: 'Six adhyayas, in verse' },
      { label: 'Key idea', value: 'The one God, Rudra, as source and ruler of all' },
    ],
    verse: {
      devanagari: 'यस्य देवे परा भक्तिर्यथा देवे तथा गुरौ। तस्यैते कथिता ह्यर्थाः प्रकाशन्ते महात्मनः॥',
      roman: 'yasya deve parā bhaktir yathā deve tathā gurau, tasyaite kathitā hy arthāḥ prakāśante mahātmanaḥ',
      meaning:
        'To the great-souled one who has the highest devotion to God, and to the teacher as to God, these teachings, when told, shine forth.',
      reference: 'Shvetashvatara Upanishad 6.23',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Shvetashvatara Upanishad belongs to the Krishna (Black) Yajurveda. It is written in verse and takes its name from the sage Shvetashvatara, who is named near its end as the one who taught it.',
          'It is not among the ten Upanishads on which Shankara is known to have commented, but it is very often added to make a longer list of principal Upanishads, together with the Kaushitaki and Maitri. Such lists differ between traditions and editors.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text opens with a gathering of those who discuss Brahman. They ask what the cause of the world is, whether it is Brahman, by what we live and on what we rest, and they weigh possible answers such as time, nature, chance and the elements.',
          'Its six adhyayas then move through meditation, the nature of God, the relation of God to the world and to individual souls, and the path to freedom. Many scholars place it later than the older prose Upanishads; traditional accounts treat it as part of the eternal Veda.',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The Upanishad is openly theistic. It speaks of one God, called Rudra, Shiva and Isha, who creates, sustains and withdraws the worlds, and who dwells in all beings. It says that Rudra is one and that there is none second to him (3.2).',
          'It uses terms that are also central to Samkhya and Yoga: prakriti, the three gunas, the individual soul and the Lord. It calls prakriti maya and the great Lord its wielder (4.10). The second chapter gives instructions for meditation, including a clean and quiet place, an upright posture and regulated breath.',
          'It shares verses with other texts. The image of two birds on one tree, one eating and one watching, appears here (4.6), in the Mundaka Upanishad and in the Rigveda.',
        ],
      },
      {
        id: 'devotion-and-grace',
        title: 'Devotion and grace',
        paragraphs: [
          'The text closes by saying that Shvetashvatara knew Brahman through the power of austerity and the grace of God. Its final verse (6.23) speaks of the highest devotion (bhakti) to God and an equal devotion to the guru. It is often cited as one of the earliest uses of the word bhakti in the Upanishads.',
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'A commentary attributed to Shankara exists, but many scholars doubt that he wrote it. The Upanishad is cited in the Vedanta tradition and holds a special place in Shaiva traditions, which see in it a Vedic foundation for devotion to Shiva.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Krishna Yajurveda',
        devanagari: 'कृष्ण यजुर्वेद',
        note: 'The Veda to which the Upanishad belongs.',
      },
      {
        name: 'Commentary attributed to Shankara',
        note: 'Advaita commentary whose authorship many scholars question.',
      },
      {
        name: 'Mundaka Upanishad',
        devanagari: 'मुण्डकोपनिषद्',
        note: 'Shares the verse of the two birds on one tree (Shvetashvatara 4.6).',
      },
      {
        name: 'Bhagavad Gita',
        devanagari: 'भगवद्गीता',
        note: 'Often compared with the Shvetashvatara for its theism, yoga and devotion.',
      },
    ],
    faqs: [
      {
        q: 'What is the Shvetashvatara Upanishad about?',
        a: 'It is about one personal God, called Rudra or Shiva, as the source and ruler of the world and the goal of meditation. It combines this theism with Samkhya and Yoga ideas and ends with devotion to God and guru.',
      },
      {
        q: 'Which Veda does the Shvetashvatara Upanishad belong to?',
        a: 'It belongs to the Krishna Yajurveda. It is a verse text of six adhyayas.',
      },
      {
        q: 'Did Shankara write a commentary on the Shvetashvatara Upanishad?',
        a: 'A commentary is attributed to Shankara, but many scholars doubt the attribution. It is not counted among the ten Upanishads on which he is known to have commented.',
      },
      {
        q: 'Is the Shvetashvatara a principal Upanishad?',
        a: 'It is often counted as one. It is not among the ten Shankara is known to have commented on, but many lists add it to them along with the Kaushitaki and Maitri.',
      },
    ],
    related: ['upanishads', 'yajurveda', 'shaiva-agamas', 'bhagavad-gita', 'mundaka-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },

  // ───────────────────────────────────────────── Kaushitaki
  {
    slug: 'kaushitaki-upanishad',
    group: 'vedanta',
    name: 'Kaushitaki Upanishad',
    shortName: 'Kaushitaki',
    devanagari: 'कौषीतकि उपनिषद्',
    icon: 'pranayama',
    epithet: 'A Rigvedic Upanishad on the journey after death and on prana as the conscious self.',
    metaTitle: 'Kaushitaki Upanishad: Prana, Indra and the Path After Death',
    metaDescription:
      'The Kaushitaki Upanishad of the Rigveda: the path of the departed, prana as Brahman, Indra teaching Pratardana, and Ajatashatru teaching Balaki.',
    facts: [
      { label: 'Veda', value: 'Rigveda' },
      { label: 'Source text', value: 'Kaushitaki (Shankhayana) Aranyaka' },
      { label: 'Length', value: 'Four chapters' },
      { label: 'Key idea', value: 'Prana as Brahman and the conscious self' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Kaushitaki Upanishad, also called the Kaushitaki Brahmana Upanishad, belongs to the Rigveda. It is part of the Kaushitaki Aranyaka, also known as the Shankhayana Aranyaka, and is usually counted as its chapters 3 to 6.',
          'It is not among the ten Upanishads on which Shankara commented, but it is often added to the list of principal Upanishads with the Shvetashvatara and Maitri. Its passages are discussed in the Brahma Sutras tradition, so it has long been part of Vedanta debate.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text is in prose and has four chapters, each built around a teaching or a dialogue. Its wording is sometimes uncertain, and editions differ in places.',
        ],
        points: [
          { term: 'Chapter 1', text: 'Chitra Gangyayani teaches Uddalaka Aruni about the path of the departed and the world of Brahma.' },
          { term: 'Chapter 2', text: 'Prana as Brahman, with related meditations and rites.' },
          { term: 'Chapter 3', text: 'Indra teaches King Pratardana that he is prana, the conscious self.' },
          { term: 'Chapter 4', text: 'King Ajatashatru of Kashi teaches the learned Balaki.' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The first chapter describes the journey of the dead. All who depart go first to the moon, which questions them. Those who cannot answer return to be born again according to their deeds and knowledge; those who can, travel on to the world of Brahma, which the text describes in rich symbolic detail.',
          'The second and third chapters identify prana, the life-breath, with Brahman. In the third, Pratardana reaches Indra’s world and is offered a boon. Indra tells him to know Indra alone, and explains that he is prana, the conscious self (prajnatman). As long as prana remains in the body there is life, and the senses and their objects all depend on consciousness.',
        ],
      },
      {
        id: 'key-dialogue',
        title: 'Key dialogue',
        paragraphs: [
          'In the fourth chapter the proud scholar Balaki offers to teach Brahman to King Ajatashatru. He names the person in the sun, the moon, lightning and others as Brahman, and the king finds each answer lacking. Balaki then becomes the king’s student, and Ajatashatru explains the self by the example of a sleeping man.',
          'The same dialogue appears in the Brihadaranyaka Upanishad (2.1), with differences in detail. Comparing the two versions is one way scholars study how Upanishadic teachings were transmitted.',
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'The Brahma Sutras discuss the Pratardana passage when they ask whether prana in such texts means Brahman, and commentators on the sutras take up this Upanishad in turn. A commentary (dipika) by the Advaita writer Shankarananda is among those that survive.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Kaushitaki (Shankhayana) Aranyaka',
        devanagari: 'कौषीतकि आरण्यक',
        note: 'Rigvedic forest-text that contains the Upanishad.',
      },
      {
        name: 'Kaushitaki Brahmana',
        devanagari: 'कौषीतकि ब्राह्मण',
        note: 'The ritual Brahmana of the same Rigvedic branch.',
      },
      {
        name: 'Brihadaranyaka Upanishad 2.1',
        devanagari: 'बृहदारण्यकोपनिषद्',
        note: 'Parallel version of the Ajatashatru–Balaki dialogue.',
      },
      {
        name: 'Brahma Sutras',
        devanagari: 'ब्रह्मसूत्र',
        note: 'Discuss the Pratardana passage on prana in their first chapter.',
      },
    ],
    faqs: [
      {
        q: 'What is the Kaushitaki Upanishad about?',
        a: 'It is about prana, the life-breath, as Brahman and the conscious self. It also describes the path of the departed and includes the dialogues of Indra with Pratardana and of Ajatashatru with Balaki.',
      },
      {
        q: 'Which Veda does the Kaushitaki Upanishad belong to?',
        a: 'It belongs to the Rigveda. It is part of the Kaushitaki, or Shankhayana, Aranyaka.',
      },
      {
        q: 'Did Shankara comment on the Kaushitaki Upanishad?',
        a: 'No, it is not among the ten Upanishads on which Shankara wrote commentaries. It is still discussed in the Brahma Sutras tradition and is often counted among the principal Upanishads.',
      },
      {
        q: 'Is the Ajatashatru and Balaki story also in the Brihadaranyaka?',
        a: 'Yes, the same dialogue appears in Brihadaranyaka Upanishad 2.1. The two versions differ in some details.',
      },
    ],
    related: ['rigveda', 'upanishads', 'brihadaranyaka-upanishad', 'aitareya-upanishad', 'brahma-sutras'],
    reviewStatus: 'pending-scholar-review',
  },

  // ───────────────────────────────────────────── Maitri
  {
    slug: 'maitri-upanishad',
    group: 'vedanta',
    name: 'Maitri Upanishad',
    shortName: 'Maitri',
    devanagari: 'मैत्रायणीयोपनिषद्',
    icon: 'meditation',
    epithet: 'The Krishna Yajurveda Upanishad of King Brihadratha, the sage Shakayanya and six-limbed yoga.',
    metaTitle: 'Maitri Upanishad: Brihadratha, Shakayanya and Six-Limbed Yoga',
    metaDescription:
      'The Maitri or Maitrayaniya Upanishad of the Krishna Yajurveda: King Brihadratha, the sage Shakayanya, the bound self and a six-limbed path of yoga.',
    facts: [
      { label: 'Also called', value: 'Maitrayaniya Upanishad' },
      { label: 'Veda', value: 'Krishna Yajurveda (Maitrayani shakha)' },
      { label: 'Length', value: 'Seven prapathakas in the common recension' },
      { label: 'Key idea', value: 'Freedom of the self through knowledge and yoga' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Maitri Upanishad, also called the Maitrayaniya or Maitrayani Upanishad, belongs to the Maitrayani branch of the Krishna Yajurveda. It is a prose text with some verses.',
          'It is not among the ten Upanishads on which Shankara commented. It is often added to the list of principal Upanishads with the Shvetashvatara and Kaushitaki, though lists differ. Scholars generally regard it as later than the older prose Upanishads such as the Brihadaranyaka and Chandogya.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The frame story concerns King Brihadratha, who gives his kingdom to his son and goes to the forest to practise austerity. He asks the sage Shakayanya to teach him about the self, and Shakayanya passes on a teaching he says he received from the sage Maitri.',
          'The common recension has seven prapathakas. The last two are often regarded as later supplements, and the text varies between recensions, so references can differ by edition.',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'Brihadratha begins with a vivid account of the body as impermanent and impure and of the world as subject to decay. The Upanishad uses this to turn attention to what does not decay.',
          'It distinguishes the pure, unchanging self from an elemental self (bhutatman) that is bound by the results of action and by the three gunas. Freedom comes from knowing the higher self and withdrawing from attachment. The text also links the three gunas with the gods Brahma, Vishnu and Rudra as forms of the one reality.',
          'Much of the later part concerns meditation on Om and on Brahman. It speaks of two Brahmans to be known, Brahman as sound and the Brahman beyond sound.',
        ],
      },
      {
        id: 'six-limbed-yoga',
        title: 'Six-limbed yoga',
        paragraphs: [
          'The sixth prapathaka describes a yoga of six limbs (shadanga yoga). It is one of the earliest systematic lists of yoga practices in the Upanishads, and differs from the later eight limbs of Patanjali’s Yoga Sutra.',
        ],
        points: [
          { term: 'Pranayama', text: 'Regulation of the breath.' },
          { term: 'Pratyahara', text: 'Withdrawal of the senses from their objects.' },
          { term: 'Dhyana', text: 'Meditation.' },
          { term: 'Dharana', text: 'Holding the mind steady on its object.' },
          { term: 'Tarka', text: 'Reflective reasoning.' },
          { term: 'Samadhi', text: 'Absorption.' },
        ],
      },
      {
        id: 'commentaries-and-influence',
        title: 'Commentaries and influence',
        paragraphs: [
          'A commentary by Ramatirtha is among those that survive. The Upanishad is valued in studies of early yoga for its list of limbs and its teaching on breath and Om.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Maitrayani Samhita',
        devanagari: 'मैत्रायणी संहिता',
        note: 'The Krishna Yajurveda samhita of the branch to which the Upanishad belongs.',
      },
      {
        name: 'Ramatirtha’s commentary',
        note: 'A surviving commentary on the Maitri Upanishad.',
      },
      {
        name: 'Yoga Sutra of Patanjali',
        devanagari: 'योगसूत्र',
        note: 'Later classical yoga text with eight limbs, often compared with the Maitri’s six.',
      },
    ],
    faqs: [
      {
        q: 'What is the Maitri Upanishad about?',
        a: 'It is about the self that stays free while an elemental self is bound by karma and the gunas, taught by the sage Shakayanya to King Brihadratha. It also describes a six-limbed yoga and meditation on Om.',
      },
      {
        q: 'What is the six-limbed yoga of the Maitri Upanishad?',
        a: 'It is a path of six practices: pranayama, pratyahara, dhyana, dharana, tarka and samadhi. It appears in the sixth prapathaka and differs from Patanjali’s later eight limbs.',
      },
      {
        q: 'Which Veda does the Maitri Upanishad belong to?',
        a: 'It belongs to the Krishna Yajurveda, in the Maitrayani branch. That is why it is also called the Maitrayaniya Upanishad.',
      },
      {
        q: 'How many chapters does the Maitri Upanishad have?',
        a: 'The common recension has seven prapathakas. The last two are often regarded as later supplements, and recensions differ.',
      },
    ],
    related: ['upanishads', 'yajurveda', 'shvetashvatara-upanishad', 'darshanas', 'katha-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },
];

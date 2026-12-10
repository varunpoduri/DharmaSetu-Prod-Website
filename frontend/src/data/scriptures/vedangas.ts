import type { ScriptureTopic } from './types';

/**
 * The six Vedangas ("limbs of the Veda"): overview page plus one page per limb.
 * All entries are pending scholar review.
 */
export const VEDANGA_TOPICS: ScriptureTopic[] = [
  {
    slug: 'vedangas',
    group: 'vedangas',
    name: 'Vedangas',
    devanagari: 'वेदाङ्ग',
    icon: 'book-open-ornate',
    epithet: 'The six limbs of the Veda: the auxiliary sciences that preserve, explain and apply it',
    metaTitle: 'The Six Vedangas: Limbs of the Veda Explained',
    metaDescription:
      'An introduction to the six Vedangas: Shiksha, Chandas, Vyakarana, Nirukta, Jyotisha and Kalpa, the auxiliary sciences that protect and apply the Vedas.',
    facts: [
      { label: 'Number', value: 'Six' },
      { label: 'Meaning', value: 'Limbs (anga) of the Veda' },
      { label: 'Earliest list', value: 'Mundaka Upanishad 1.1.5' },
      { label: 'Literary form', value: 'Mostly sutras (short aphorisms)' },
    ],
    verse: {
      devanagari:
        'तत्रापरा ऋग्वेदो यजुर्वेदः सामवेदोऽथर्ववेदः शिक्षा कल्पो व्याकरणं निरुक्तं छन्दो ज्योतिषमिति। अथ परा यया तदक्षरमधिगम्यते॥',
      roman:
        'tatrāparā ṛgvedo yajurvedaḥ sāmavedo’tharvavedaḥ śikṣā kalpo vyākaraṇaṃ niruktaṃ chando jyotiṣam iti, atha parā yayā tad akṣaram adhigamyate',
      meaning:
        'Of these, the lower knowledge is the Rigveda, Yajurveda, Samaveda, Atharvaveda, phonetics, ritual, grammar, etymology, metre and astronomy. The higher is that by which the imperishable is known.',
      reference: 'Mundaka Upanishad 1.1.5',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Vedangas (vedanga, “limb of the Veda”) are six auxiliary disciplines that grew up around the Vedic texts. Their purpose is practical: to make sure the Veda is pronounced correctly, recited in its proper metre, understood grammatically, explained where its words are obscure, performed at the right time and carried out in the right ritual order.',
          'They are not part of the Veda itself in the strict sense of shruti. Tradition classes them as smriti, the remembered literature that supports and interprets the revealed texts. Over time each limb became a full science in its own right, with its own founders, classic texts and commentaries.',
        ],
      },
      {
        id: 'six-limbs',
        title: 'The six limbs',
        paragraphs: [
          'The six are usually listed together. Each answers a different question a reciter or priest has to face when working with a Vedic text.',
        ],
        points: [
          { term: 'Shiksha', text: 'Phonetics: how each sound, accent and syllable length is to be pronounced.' },
          { term: 'Chandas', text: 'Metre: the syllable patterns in which the hymns are composed.' },
          { term: 'Vyakarana', text: 'Grammar: the analysis of words and sentences, classically in Panini.' },
          { term: 'Nirukta', text: 'Etymology: explaining rare and difficult Vedic words, classically in Yaska.' },
          { term: 'Jyotisha', text: 'Timekeeping: the calendar needed to fix the dates of rituals.' },
          { term: 'Kalpa', text: 'Ritual procedure: the manuals for sacrifice, household rites, conduct and altar building.' },
        ],
      },
      {
        id: 'body-of-the-veda',
        title: 'The body of the Veda',
        paragraphs: [
          'A well-known image in the Paniniya Shiksha pictures the Veda as a person and the Vedangas as its limbs. Chandas is the feet, Kalpa the hands, Jyotisha the eyes, Nirukta the ears, Shiksha the nose and Vyakarana the mouth.',
          'The point of the image is that the Veda cannot stand, act, see, hear, breathe or speak without these supports. A student who learns the mantras without the limbs has only part of the text.',
        ],
      },
      {
        id: 'earliest-mention',
        title: 'Earliest mention',
        paragraphs: [
          'The six are already named together in the Mundaka Upanishad (1.1.5), alongside the four Vedas. There they are counted as apara vidya, the “lower knowledge”, in contrast to para vidya, the knowledge by which the imperishable Brahman is realised. Lower here means instrumental, not unimportant: these sciences serve the text, while the Upanishad points beyond all texts.',
        ],
      },
      {
        id: 'sutra-style',
        title: 'The sutra style',
        paragraphs: [
          'Most classic Vedanga works are written as sutras, very short statements designed to be memorised and expanded by a teacher. A single grammatical sutra of Panini may be only two or three words long, yet it carries a precise rule once its technical terms are known.',
          'This compression suited an oral culture in which whole texts were learned by heart. It also means the sutras were almost always studied together with commentaries, many of which are major works in their own right.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Paniniya Shiksha', devanagari: 'पाणिनीयशिक्षा', note: 'Short treatise on phonetics; the source of the image of the Vedangas as limbs of the Veda.' },
      { name: 'Ashtadhyayi', devanagari: 'अष्टाध्यायी', note: 'Panini’s grammar of Sanskrit in eight chapters; the classic text of Vyakarana.' },
      { name: 'Nirukta', devanagari: 'निरुक्त', note: 'Yaska’s explanation of difficult Vedic words; the classic text of Nirukta.' },
      { name: 'Chandahsutra', devanagari: 'छन्दःसूत्र', note: 'Pingala’s treatise on metre; the classic text of Chandas.' },
      { name: 'Vedanga Jyotisha', devanagari: 'वेदाङ्गज्योतिष', note: 'Calendrical text attributed to Lagadha; the classic text of Jyotisha.' },
      { name: 'Kalpa Sutras', devanagari: 'कल्पसूत्र', note: 'Shrauta, Grihya, Dharma and Shulba Sutras composed within the Vedic schools.' },
    ],
    faqs: [
      {
        q: 'What are the six Vedangas?',
        a: 'The six Vedangas are Shiksha (phonetics), Chandas (metre), Vyakarana (grammar), Nirukta (etymology), Jyotisha (calendrical astronomy) and Kalpa (ritual procedure). Together they help preserve, understand and apply the Vedas.',
      },
      {
        q: 'What does Vedanga mean?',
        a: 'Vedanga means “limb of the Veda”. The name reflects the traditional image of the Veda as a body whose limbs are these six supporting sciences.',
      },
      {
        q: 'Are the Vedangas part of the Vedas?',
        a: 'No, not in the strict sense. The Vedangas are classed as smriti, supporting literature, rather than shruti, though they are closely bound to the Vedic texts they serve.',
      },
      {
        q: 'Where are the Vedangas first mentioned?',
        a: 'They are listed together in the Mundaka Upanishad (1.1.5), where they are counted with the four Vedas as apara vidya, the lower knowledge.',
      },
    ],
    related: ['shiksha', 'vyakarana', 'kalpa', 'upavedas', 'mundaka-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'shiksha',
    group: 'vedangas',
    name: 'Shiksha',
    devanagari: 'शिक्षा',
    icon: 'nada',
    epithet: 'Vedic phonetics: the science of correct sound, accent and recitation',
    metaTitle: 'Shiksha: Vedic Phonetics, Accents and Recitation',
    metaDescription:
      'Shiksha is the Vedanga of phonetics. Learn about svara accents, the Pratishakhyas, the Paniniya Shiksha and the recitation methods that protect the Vedas.',
    facts: [
      { label: 'Subject', value: 'Phonetics and pronunciation' },
      { label: 'Limb', value: 'The nose of the Veda' },
      { label: 'Classic texts', value: 'Pratishakhyas, Paniniya Shiksha' },
      { label: 'UNESCO', value: 'Vedic chanting inscribed 2008' },
    ],
    verse: {
      devanagari:
        'शीक्षां व्याख्यास्यामः। वर्णः स्वरः। मात्रा बलम्। साम सन्तानः। इत्युक्तः शीक्षाध्यायः॥',
      roman:
        'śīkṣāṃ vyākhyāsyāmaḥ, varṇaḥ svaraḥ, mātrā balam, sāma santānaḥ, ity uktaḥ śīkṣādhyāyaḥ',
      meaning:
        'We shall explain phonetics: sound, accent, length, force, evenness and connection. Thus the lesson on phonetics has been stated.',
      reference: 'Taittiriya Upanishad 1.2.1',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Shiksha is the Vedanga of phonetics. Because the Vedas were handed down orally, the exact sound of each syllable mattered as much as its meaning. Shiksha describes how sounds are produced, where in the mouth they are articulated, how they combine and how they must be accented.',
          'One of the earliest statements of the subject is in the Taittiriya Upanishad, whose first section is named the Shikshavalli. It lists six elements of correct recitation.',
        ],
      },
      {
        id: 'six-elements',
        title: 'Six elements of recitation',
        paragraphs: ['The Taittiriya Upanishad (1.2) names these six as the content of the lesson on phonetics.'],
        points: [
          { term: 'Varna', text: 'The individual sound or letter.' },
          { term: 'Svara', text: 'Pitch accent: udatta (raised), anudatta (not raised) and svarita (the falling or circumflex tone).' },
          { term: 'Matra', text: 'Length: short, long and prolated vowels.' },
          { term: 'Bala', text: 'Force or effort in articulation.' },
          { term: 'Sama', text: 'Evenness: a steady, balanced delivery.' },
          { term: 'Santana', text: 'Connection: how sounds join between words.' },
        ],
      },
      {
        id: 'texts',
        title: 'Pratishakhyas and Shikshas',
        paragraphs: [
          'The oldest technical works of the field are the Pratishakhyas, each tied to a particular Vedic school or recension. The Rigveda Pratishakhya is traditionally attributed to Shaunaka; the Taittiriya Pratishakhya serves the Taittiriya school of the Krishna Yajurveda. They record how words change when joined (sandhi), how accents behave and how the text is to be split into words.',
          'Alongside these is a larger body of shorter treatises called Shikshas. The best known is the Paniniya Shiksha, traditionally linked with the school of Panini, which gives a general account of the sounds of Sanskrit.',
        ],
      },
      {
        id: 'pathas',
        title: 'Recitation methods that protect the text',
        paragraphs: [
          'Vedic reciters developed several ways of chanting the same text, called pathas. In the pada patha each word is recited separately; in the krama patha words are recited in overlapping pairs. Elaborate patterns such as jata and ghana repeat and reverse word sequences in fixed orders.',
          'Because every method must agree with the others, an error in one shows up at once. This cross-checking is a major reason the Vedic texts have come down with such remarkable consistency over many centuries.',
          'In 2003 UNESCO proclaimed the tradition of Vedic chanting a Masterpiece of the Oral and Intangible Heritage of Humanity, and in 2008 it was inscribed on the Representative List of the Intangible Cultural Heritage of Humanity.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Rigveda Pratishakhya', devanagari: 'ऋग्वेदप्रातिशाख्य', note: 'Phonetic manual of the Rigveda, traditionally attributed to Shaunaka.' },
      { name: 'Taittiriya Pratishakhya', devanagari: 'तैत्तिरीयप्रातिशाख्य', note: 'Phonetic manual of the Taittiriya school of the Krishna Yajurveda.' },
      { name: 'Paniniya Shiksha', devanagari: 'पाणिनीयशिक्षा', note: 'Short verse treatise on Sanskrit sounds and their articulation.' },
      { name: 'Shikshavalli', devanagari: 'शिक्षावल्ली', note: 'First section of the Taittiriya Upanishad; names the six elements of recitation.' },
    ],
    faqs: [
      {
        q: 'What is Shiksha in the Vedangas?',
        a: 'Shiksha is the Vedanga of phonetics. It teaches the correct pronunciation, accent, length and joining of sounds so that Vedic texts are recited exactly.',
      },
      {
        q: 'What are udatta, anudatta and svarita?',
        a: 'They are the three Vedic pitch accents. Udatta is the raised tone, anudatta the unraised tone and svarita the falling or circumflex tone that follows an udatta.',
      },
      {
        q: 'What are pada, krama, jata and ghana patha?',
        a: 'They are methods of reciting the same Vedic text in different word orders. Pada recites words separately, krama in overlapping pairs, and jata and ghana in more complex repeating patterns that help detect and prevent errors.',
      },
      {
        q: 'Is Vedic chanting recognised by UNESCO?',
        a: 'Yes. UNESCO proclaimed the tradition of Vedic chanting a Masterpiece of the Oral and Intangible Heritage of Humanity in 2003, and inscribed it on the Representative List in 2008.',
      },
    ],
    related: ['vedangas', 'chandas', 'vyakarana', 'taittiriya-upanishad', 'samaveda'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'chandas',
    group: 'vedangas',
    name: 'Chandas',
    devanagari: 'छन्दस्',
    icon: 'mala',
    epithet: 'The science of metre, in which every Vedic hymn is measured',
    metaTitle: 'Chandas: Vedic Metre, Pingala and the Seven Metres',
    metaDescription:
      'Chandas is the Vedanga of metre. Learn how Vedic metres such as Gayatri, Anushtubh and Trishtubh are counted, and about Pingala’s Chandahsutra.',
    facts: [
      { label: 'Subject', value: 'Prosody and metre' },
      { label: 'Limb', value: 'The feet of the Veda' },
      { label: 'Classic text', value: 'Pingala’s Chandahsutra' },
      { label: 'Unit', value: 'Syllable (akshara)' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Chandas is the Vedanga of metre. Every Vedic mantra is composed in a definite metre, and tradition holds that a reciter should know the rishi, the deity and the metre of each hymn. Chandas supplies the knowledge of metre.',
          'In the image of the Veda as a body, Chandas is the feet: the measure on which the hymns move.',
          'Metre is so closely tied to the hymns that some verses are known by the name of their metre. The famous verse to Savitri in the Rigveda (3.62.10) is composed in Gayatri and is itself widely called the Gayatri mantra.',
        ],
      },
      {
        id: 'counting-syllables',
        title: 'How Vedic metres are counted',
        paragraphs: [
          'Vedic metres are counted chiefly by syllables (aksharas). A verse is divided into lines called padas, and each metre is defined by how many syllables its padas contain. The principal metres rise in steps of four syllables.',
        ],
        points: [
          { term: 'Gayatri', text: '24 syllables, usually three padas of eight.' },
          { term: 'Ushnik', text: '28 syllables.' },
          { term: 'Anushtubh', text: '32 syllables, usually four padas of eight.' },
          { term: 'Brihati', text: '36 syllables.' },
          { term: 'Pankti', text: '40 syllables.' },
          { term: 'Trishtubh', text: '44 syllables, usually four padas of eleven.' },
          { term: 'Jagati', text: '48 syllables, usually four padas of twelve.' },
        ],
      },
      {
        id: 'light-and-heavy',
        title: 'Light and heavy syllables',
        paragraphs: [
          'Later prosody also pays close attention to the weight of syllables. A laghu (light) syllable has a short vowel not followed by a cluster of consonants; a guru (heavy) syllable has a long vowel, or a short vowel followed by two or more consonants.',
          'In classical Sanskrit poetry many metres are defined by fixed patterns of light and heavy syllables. The Anushtubh developed into the shloka, the verse form of the epics and much of later Sanskrit literature.',
        ],
      },
      {
        id: 'pingala',
        title: 'Pingala and the Chandahsutra',
        paragraphs: [
          'The classic text of the field is the Chandahsutra (also called Chandas Shastra) attributed to Pingala. It treats both Vedic and later metres in the terse sutra style. Its date is uncertain; it is often placed in the last centuries BCE, while tradition places Pingala earlier.',
          'Pingala gives procedures for listing all possible patterns of light and heavy syllables of a given length (prastara) and for counting them. Historians of mathematics often discuss these procedures as early examples of binary-like enumeration and combinatorics, though how far to press the comparison is debated. Later commentators, notably Halayudha, expanded these methods.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Chandahsutra', devanagari: 'छन्दःसूत्र', note: 'Pingala’s treatise on Vedic and classical metre.' },
      { name: 'Mritasanjivani', devanagari: 'मृतसञ्जीवनी', note: 'Halayudha’s commentary on Pingala’s Chandahsutra.' },
      { name: 'Rigveda Pratishakhya', devanagari: 'ऋग्वेदप्रातिशाख्य', note: 'Also contains a treatment of Vedic metres alongside phonetics.' },
    ],
    faqs: [
      {
        q: 'What is Chandas in the Vedangas?',
        a: 'Chandas is the Vedanga of metre. It describes the syllable patterns in which the Vedic hymns are composed so they can be recited and preserved correctly.',
      },
      {
        q: 'How many syllables are in the Gayatri metre?',
        a: 'The Gayatri metre has 24 syllables, usually arranged in three padas of eight syllables each.',
      },
      {
        q: 'Who wrote the Chandahsutra?',
        a: 'The Chandahsutra is attributed to Pingala. Its date is uncertain and is often placed in the last centuries BCE, though tradition places it earlier.',
      },
      {
        q: 'What is the difference between laghu and guru syllables?',
        a: 'A laghu syllable is light, with a short vowel not followed by a consonant cluster. A guru syllable is heavy, with a long vowel or a short vowel followed by two or more consonants.',
      },
    ],
    related: ['vedangas', 'shiksha', 'rigveda', 'gandharvaveda'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'vyakarana',
    group: 'vedangas',
    name: 'Vyakarana',
    devanagari: 'व्याकरण',
    icon: 'palm-leaf-manuscript',
    epithet: 'Sanskrit grammar, from the Shiva Sutras and Panini to the Siddhanta Kaumudi',
    metaTitle: 'Vyakarana: Sanskrit Grammar and Panini’s Ashtadhyayi',
    metaDescription:
      'Vyakarana is the Vedanga of grammar. Learn about Panini’s Ashtadhyayi, the Shiva Sutras, Katyayana and Patanjali, and the later Siddhanta Kaumudi.',
    facts: [
      { label: 'Subject', value: 'Grammar and linguistic analysis' },
      { label: 'Limb', value: 'The mouth of the Veda' },
      { label: 'Classic text', value: 'Panini’s Ashtadhyayi' },
      { label: 'Size', value: 'About 4,000 sutras in eight chapters' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Vyakarana, literally “separation” or “analysis”, is the Vedanga of grammar. It breaks words into roots, stems and endings and explains how they combine into correct forms and sentences. In the image of the Veda as a body, Vyakarana is the mouth.',
          'Patanjali, in the opening of his Mahabhashya, gives several reasons for studying grammar, among them the protection of the Veda and the correct adaptation of mantras in ritual. Grammar became the most highly developed of the six limbs and the foundation of all later Sanskrit learning.',
        ],
      },
      {
        id: 'panini',
        title: 'Panini and the Ashtadhyayi',
        paragraphs: [
          'The central text is the Ashtadhyayi (“eight chapters”) of Panini. It contains about 4,000 short sutras arranged in eight adhyayas, each divided into four padas. Together they generate the correct forms of Sanskrit, covering both the language of the Veda and the spoken Sanskrit of Panini’s own time.',
          'Panini is usually dated to around the 5th or 4th century BCE, though estimates vary and traditional accounts differ. He refers by name to earlier grammarians, which shows that grammar was already an established discipline before him.',
          'The Ashtadhyayi is famous for its economy. It uses technical labels, ordered rules that override one another under set conditions, and abbreviations that let a whole class of sounds be named in two letters.',
        ],
      },
      {
        id: 'supporting-texts',
        title: 'Supporting texts',
        paragraphs: ['The Ashtadhyayi works together with several companion lists.'],
        points: [
          { term: 'Shiva Sutras', text: 'Fourteen short lines arranging the sounds of Sanskrit, also called the Maheshvara Sutras. Tradition says they came from the sound of Shiva’s drum. They make possible the shorthand class names (pratyaharas).' },
          { term: 'Dhatupatha', text: 'The list of verbal roots, with their classes and meanings.' },
          { term: 'Ganapatha', text: 'Lists of words that follow a shared rule, referred to by their first member.' },
        ],
      },
      {
        id: 'three-sages',
        title: 'The three sages of grammar',
        paragraphs: [
          'Tradition speaks of the trimuni, the three sages of grammar. Panini composed the sutras. Katyayana added varttikas, brief notes that refine, extend or question particular rules. Patanjali wrote the Mahabhashya (“great commentary”), a wide-ranging discussion of the sutras and varttikas, usually dated to around the 2nd century BCE.',
          'Later grammarians generally treat the three as authoritative, with the later sage given precedence where they differ.',
        ],
      },
      {
        id: 'later-tradition',
        title: 'The later tradition',
        paragraphs: [
          'Grammar continued to develop for many centuries. Bhartrihari’s Vakyapadiya explored the philosophy of language, and the Kashika gave a running commentary on the sutras in their original order.',
          'In the 17th century Bhattoji Dikshita wrote the Siddhanta Kaumudi, which rearranges Panini’s sutras by topic so that a student can follow how a given form is derived. Through it and its abridgements, Paninian grammar is still taught in traditional schools today.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Ashtadhyayi', devanagari: 'अष्टाध्यायी', note: 'Panini’s grammar of about 4,000 sutras in eight chapters.' },
      { name: 'Varttikas', devanagari: 'वार्त्तिक', note: 'Katyayana’s supplementary notes on Panini’s rules.' },
      { name: 'Mahabhashya', devanagari: 'महाभाष्य', note: 'Patanjali’s great commentary on Panini and Katyayana.' },
      { name: 'Vakyapadiya', devanagari: 'वाक्यपदीय', note: 'Bhartrihari’s work on the philosophy of language.' },
      { name: 'Siddhanta Kaumudi', devanagari: 'सिद्धान्तकौमुदी', note: 'Bhattoji Dikshita’s topical rearrangement of Panini, 17th century.' },
    ],
    faqs: [
      {
        q: 'What is Vyakarana?',
        a: 'Vyakarana is the Vedanga of grammar. It analyses Sanskrit words into roots and endings and states the rules by which correct forms are made.',
      },
      {
        q: 'How many sutras are in Panini’s Ashtadhyayi?',
        a: 'The Ashtadhyayi contains about 4,000 sutras, arranged in eight chapters of four parts each.',
      },
      {
        q: 'What are the Shiva Sutras?',
        a: 'The Shiva Sutras are fourteen lines that arrange the sounds of Sanskrit for use in Panini’s grammar. Tradition says they arose from the sound of Shiva’s drum, and they are also called the Maheshvara Sutras.',
      },
      {
        q: 'Who are the three sages of Sanskrit grammar?',
        a: 'They are Panini, author of the Ashtadhyayi; Katyayana, author of the varttikas; and Patanjali, author of the Mahabhashya.',
      },
      {
        q: 'When did Panini live?',
        a: 'Panini is usually dated to around the 5th or 4th century BCE, though scholarly estimates vary and traditional accounts place him differently.',
      },
    ],
    related: ['vedangas', 'nirukta', 'shiksha', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'nirukta',
    group: 'vedangas',
    name: 'Nirukta',
    devanagari: 'निरुक्त',
    icon: 'tula',
    epithet: 'Etymology and the explanation of difficult Vedic words',
    metaTitle: 'Nirukta: Yaska and the Etymology of Vedic Words',
    metaDescription:
      'Nirukta is the Vedanga of etymology. Learn about Yaska’s Nirukta, the Nighantu word lists, the derivation of nouns from roots, and the three classes of deities.',
    facts: [
      { label: 'Subject', value: 'Etymology and interpretation' },
      { label: 'Limb', value: 'The ears of the Veda' },
      { label: 'Classic text', value: 'Yaska’s Nirukta' },
      { label: 'Based on', value: 'The Nighantu word lists' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Nirukta is the Vedanga concerned with explaining the meaning of Vedic words, especially rare or obscure ones. By the time it took shape, parts of the Vedic language had become hard to understand, and Nirukta sought to recover meanings by tracing words to their roots.',
          'In the image of the Veda as a body, Nirukta is the ears: it lets the meaning of the text be heard and understood.',
        ],
      },
      {
        id: 'yaska',
        title: 'Yaska and the Nighantu',
        paragraphs: [
          'The one surviving classic of the field is the Nirukta of Yaska. It is a commentary on the Nighantu, a set of Vedic word lists: groups of synonyms, a list of difficult individual words, and a list of the names of deities. Yaska explains these words and illustrates them with Vedic verses.',
          'Yaska is usually dated before Panini, though the dating is uncertain. He in turn names many earlier scholars, showing that word study was already an active tradition.',
        ],
      },
      {
        id: 'theory',
        title: 'Words from roots',
        paragraphs: [
          'Yaska divides words into four classes: nouns (nama), verbs (akhyata), prefixes (upasarga) and particles (nipata). He then takes up the question of whether all nouns come from verbal roots.',
          'He reports the view of Shakatayana and the etymologists that they do, and the objection of Gargya and some grammarians that not all of them do. Yaska argues for the etymologists’ position and answers the objections in turn. He also defends the view that Vedic mantras have meaning and are worth explaining, against critics who doubted it.',
        ],
      },
      {
        id: 'deities',
        title: 'Three classes of deities',
        paragraphs: [
          'In the section on deities Yaska groups the gods of the Veda by region: those of the earth, those of the mid-region or atmosphere, and those of the sky. He reports the view that there are basically three deities, Agni on earth, Vayu or Indra in the mid-region, and Surya in the sky, of whom the many other names are forms or functions.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Nighantu', devanagari: 'निघण्टु', note: 'Collection of Vedic word lists: synonyms, difficult words and names of deities.' },
      { name: 'Nirukta of Yaska', devanagari: 'निरुक्त', note: 'Yaska’s explanation of the Nighantu, the classic text of Nirukta.' },
      { name: 'Durga’s commentary', note: 'A well-known later commentary on Yaska’s Nirukta.' },
    ],
    faqs: [
      {
        q: 'What is Nirukta?',
        a: 'Nirukta is the Vedanga of etymology. It explains the meaning of difficult Vedic words, mainly by tracing them to verbal roots.',
      },
      {
        q: 'Who wrote the Nirukta?',
        a: 'The classic Nirukta was written by Yaska as a commentary on the Nighantu word lists. He is usually dated before Panini, though the date is uncertain.',
      },
      {
        q: 'What is the difference between Nighantu and Nirukta?',
        a: 'The Nighantu is a set of Vedic word lists. The Nirukta is Yaska’s commentary that explains those words and their derivations.',
      },
      {
        q: 'What are the three classes of deities in the Nirukta?',
        a: 'Yaska groups the Vedic deities by region: earth, mid-region and sky, represented chiefly by Agni, by Vayu or Indra, and by Surya.',
      },
    ],
    related: ['vedangas', 'vyakarana', 'rigveda', 'chandas'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'jyotisha',
    group: 'vedangas',
    name: 'Jyotisha',
    devanagari: 'ज्योतिष',
    icon: 'navagraha',
    epithet: 'Vedic timekeeping: the calendar that fixes the moment of ritual',
    metaTitle: 'Jyotisha Vedanga: Vedic Timekeeping and Lagadha',
    metaDescription:
      'Jyotisha is the Vedanga of timekeeping. Learn about the Vedanga Jyotisha of Lagadha, its five-year cycle, the nakshatras and its later development.',
    facts: [
      { label: 'Subject', value: 'Calendar and timekeeping' },
      { label: 'Limb', value: 'The eyes of the Veda' },
      { label: 'Classic text', value: 'Vedanga Jyotisha of Lagadha' },
      { label: 'Recensions', value: 'Rik and Yajus' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Jyotisha, from jyotis, “light” or “heavenly body”, is the Vedanga of timekeeping. Vedic rituals had to be performed at set times: on new and full moons, at the turning of seasons and at particular points in the year. Jyotisha provided the calendar that made this possible.',
          'In the image of the Veda as a body, Jyotisha is the eyes, since it lets the ritualist see the right time.',
        ],
      },
      {
        id: 'vedanga-jyotisha',
        title: 'The Vedanga Jyotisha',
        paragraphs: [
          'The classic text is the Vedanga Jyotisha, attributed to Lagadha. It survives in two recensions, one linked with the Rigveda (Rik Jyotisha) and one with the Yajurveda (Yajus Jyotisha), which share much of their material. A later Atharva Jyotisha is also known.',
          'The text places the start of its cycle at the winter solstice, with the sun and moon together in the nakshatra Shravishtha (Dhanishtha), at the beginning of the bright half of the month Magha.',
          'The text is short and written in verse, and parts of it are difficult to interpret. Its date is debated: some scholars use its description of the solstices to argue for an early date, while others place the text itself considerably later. There is no settled consensus.',
        ],
      },
      {
        id: 'calendar',
        title: 'How the calendar works',
        paragraphs: ['The Vedanga Jyotisha brings the movements of sun and moon into a single repeating scheme.'],
        points: [
          { term: 'Five-year yuga', text: 'A cycle of five years in which solar and lunar reckoning are reconciled, with intercalary months added to keep them in step.' },
          { term: 'Nakshatras', text: 'The lunar mansions, a series of star groups along the path of the moon, used to mark its position. The Vedanga Jyotisha uses a scheme of 27.' },
          { term: 'Solstices', text: 'The turning points of the sun’s northward and southward course, tied to the start of the cycle.' },
          { term: 'Tithis', text: 'Lunar days used to date rituals tied to the phases of the moon.' },
        ],
      },
      {
        id: 'later-development',
        title: 'Later development',
        paragraphs: [
          'In later centuries Jyotisha grew far beyond the Vedanga. Mathematical astronomy developed in the siddhanta texts, such as the works of Aryabhata and Brahmagupta and the Surya Siddhanta. Alongside it grew hora, the study of horoscopes, and samhita, the study of omens and natural signs. Varahamihira is a major figure across these branches.',
          'The Vedanga’s own concern, however, is calendrical. It is about fixing the times of ritual, not about predicting personal fortune.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Vedanga Jyotisha', devanagari: 'वेदाङ्गज्योतिष', note: 'Attributed to Lagadha; survives in Rik and Yajus recensions.' },
      { name: 'Aryabhatiya', devanagari: 'आर्यभटीय', note: 'Aryabhata’s treatise on mathematics and astronomy, a landmark of siddhanta astronomy.' },
      { name: 'Surya Siddhanta', devanagari: 'सूर्यसिद्धान्त', note: 'Influential astronomical text of the siddhanta tradition.' },
      { name: 'Brihat Samhita', devanagari: 'बृहत्संहिता', note: 'Varahamihira’s encyclopaedic work on omens, natural phenomena and related subjects.' },
    ],
    faqs: [
      {
        q: 'What is Jyotisha in the Vedangas?',
        a: 'Jyotisha is the Vedanga of timekeeping. Its purpose was to provide the calendar needed to perform Vedic rituals at the correct times.',
      },
      {
        q: 'Who wrote the Vedanga Jyotisha?',
        a: 'The Vedanga Jyotisha is attributed to Lagadha. It survives in two recensions, one associated with the Rigveda and one with the Yajurveda.',
      },
      {
        q: 'Is Vedanga Jyotisha the same as astrology?',
        a: 'No. The Vedanga Jyotisha is concerned with the calendar and the timing of rituals. Horoscopic astrology (hora) developed later as a separate branch of the wider Jyotisha tradition.',
      },
      {
        q: 'What is the five-year yuga in the Vedanga Jyotisha?',
        a: 'It is a five-year cycle in which solar and lunar time are reconciled, with intercalary months added so the calendar stays in step with the seasons.',
      },
    ],
    related: ['vedangas', 'kalpa', 'rigveda', 'yajurveda'],
    reviewStatus: 'pending-scholar-review',
  },
  {
    slug: 'kalpa',
    group: 'vedangas',
    name: 'Kalpa',
    devanagari: 'कल्प',
    icon: 'havan',
    epithet: 'Ritual procedure: the Shrauta, Grihya, Dharma and Shulba Sutras',
    metaTitle: 'Kalpa Vedanga: Shrauta, Grihya, Dharma and Shulba Sutras',
    metaDescription:
      'Kalpa is the Vedanga of ritual procedure. Learn about the four kinds of Kalpa Sutras: Shrauta, Grihya, Dharma and Shulba, and their place in each Vedic school.',
    facts: [
      { label: 'Subject', value: 'Ritual procedure and conduct' },
      { label: 'Limb', value: 'The hands of the Veda' },
      { label: 'Divisions', value: 'Shrauta, Grihya, Dharma, Shulba Sutras' },
      { label: 'Organised by', value: 'Vedic school (shakha)' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Kalpa is the Vedanga of ritual procedure. The Brahmanas describe and explain Vedic rites, but often at length and with much discussion. The Kalpa Sutras set out the same rites as orderly, step-by-step manuals in the sutra style, so that priests could perform them correctly.',
          'In the image of the Veda as a body, Kalpa is the hands: the limb through which the Veda is put into action.',
          'Kalpa reaches well beyond the great sacrifices. Its manuals also govern the rites of the household, the conduct expected of each person and the exact geometry of the altar, so that ritual, daily life and measurement are treated as parts of one ordered whole.',
        ],
      },
      {
        id: 'four-kinds',
        title: 'The four kinds of Kalpa Sutras',
        paragraphs: ['Kalpa literature is usually divided into four kinds of sutra.'],
        points: [
          { term: 'Shrauta Sutras', text: 'The great solemn rites based on shruti, performed with three sacred fires (garhapatya, ahavaniya and dakshina) by several specialist priests.' },
          { term: 'Grihya Sutras', text: 'Domestic rites performed in the household fire, including the samskaras or life-cycle rites from birth to marriage and death.' },
          { term: 'Dharma Sutras', text: 'Conduct and law: duties of the stages of life and social roles, purification, penance, and the administration of justice.' },
          { term: 'Shulba Sutras', text: 'The measurement and construction of fire altars, using cords (shulba) to lay out precise shapes and areas.' },
        ],
      },
      {
        id: 'by-shakha',
        title: 'Sutras of the Vedic schools',
        paragraphs: [
          'Kalpa Sutras were composed within particular Vedic schools (shakhas), so a family following one school also followed its ritual manuals. Some schools of the Krishna Yajurveda, notably those of Baudhayana and Apastamba, preserve a fuller set of Kalpa texts covering several or all four kinds.',
          'Among the Shrauta Sutras are those of Ashvalayana for the Rigveda, Katyayana for the Shukla Yajurveda, and Baudhayana and Apastamba for the Krishna Yajurveda. Well-known Grihya Sutras include those of Ashvalayana, Paraskara, Gobhila and Apastamba.',
          'The Grihya Sutras are the main early source for the samskaras, such as the naming ceremony, the sacred-thread initiation (upanayana) and marriage. The number and list of samskaras vary between texts and traditions.',
        ],
      },
      {
        id: 'dharma-sutras',
        title: 'The Dharma Sutras',
        paragraphs: [
          'The principal surviving Dharma Sutras are those of Apastamba, Gautama, Baudhayana and Vasishtha. They are among the earliest texts on dharma as conduct and law, and are usually regarded as forerunners of the later verse Dharmashastras such as the Manusmriti. Their relative dates are debated by scholars.',
        ],
      },
      {
        id: 'shulba-sutras',
        title: 'The Shulba Sutras and geometry',
        paragraphs: [
          'The main Shulba Sutras are those of Baudhayana, Apastamba, Katyayana and Manava. To build altars of required shapes and equal areas, they give rules for constructing squares, rectangles and other figures, and for converting one shape into another of the same area.',
          'The Baudhayana Shulba Sutra contains a statement equivalent to what is now called the Pythagorean theorem: the diagonal of a rectangle produces as much area as its two sides together. Historians of mathematics commonly note this as one of the earliest recorded statements of the relation, though dating the text precisely is difficult.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Apastamba Kalpa Sutra', devanagari: 'आपस्तम्बकल्पसूत्र', note: 'Krishna Yajurveda; includes Shrauta, Grihya, Dharma and Shulba portions.' },
      { name: 'Baudhayana Sutras', devanagari: 'बौधायनसूत्र', note: 'Krishna Yajurveda; includes the Baudhayana Dharma Sutra and Shulba Sutra.' },
      { name: 'Ashvalayana Shrauta and Grihya Sutras', devanagari: 'आश्वलायनसूत्र', note: 'Ritual manuals of the Rigveda.' },
      { name: 'Katyayana Shrauta Sutra', devanagari: 'कात्यायनश्रौतसूत्र', note: 'Ritual manual of the Shukla Yajurveda.' },
      { name: 'Gautama Dharma Sutra', devanagari: 'गौतमधर्मसूत्र', note: 'One of the principal early Dharma Sutras.' },
    ],
    faqs: [
      {
        q: 'What is Kalpa in the Vedangas?',
        a: 'Kalpa is the Vedanga of ritual procedure. Its texts, the Kalpa Sutras, give step-by-step instructions for Vedic rites, household ceremonies, conduct and altar construction.',
      },
      {
        q: 'What are the four types of Kalpa Sutras?',
        a: 'They are the Shrauta Sutras (solemn public rites), the Grihya Sutras (domestic rites and samskaras), the Dharma Sutras (conduct and law) and the Shulba Sutras (altar measurement and construction).',
      },
      {
        q: 'What is the difference between Shrauta and Grihya Sutras?',
        a: 'Shrauta Sutras cover the large solemn rites performed with three sacred fires and several priests. Grihya Sutras cover rites performed by the householder in the domestic fire, including life-cycle ceremonies.',
      },
      {
        q: 'Do the Shulba Sutras contain the Pythagorean theorem?',
        a: 'The Baudhayana Shulba Sutra contains a statement equivalent to the Pythagorean relation, expressed in terms of the areas produced by the sides and diagonal of a rectangle. It arose from the practical need to build fire altars accurately.',
      },
    ],
    related: ['vedangas', 'yajurveda', 'sthapatya-veda', 'jyotisha', 'itihasa-puranas'],
    reviewStatus: 'pending-scholar-review',
  },
];

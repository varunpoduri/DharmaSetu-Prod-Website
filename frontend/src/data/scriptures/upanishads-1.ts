import type { ScriptureTopic } from './types';

/**
 * Principal Upanishads, part 1: Isha, Kena, Katha, Prashna, Mundaka,
 * Mandukya, Taittiriya. Group: vedanta.
 */
export const UPANISHAD_TOPICS_1: ScriptureTopic[] = [
  // -------------------------------------------------------------------------
  {
    slug: 'isha-upanishad',
    group: 'vedanta',
    name: 'Isha Upanishad',
    shortName: 'Isha',
    devanagari: 'ईशोपनिषद्',
    icon: 'sun',
    epithet: 'The short Upanishad that sees the Lord in all things and joins renunciation with action.',
    metaTitle: 'Isha Upanishad: Meaning, 18 Verses and Core Teaching',
    metaDescription:
      'An introduction to the Isha Upanishad of the Shukla Yajurveda: its 18 verses, renunciation and enjoyment, vidya and avidya, and the prayer to Pushan.',
    facts: [
      { label: 'Veda', value: 'Shukla Yajurveda' },
      { label: 'Source text', value: 'Chapter 40 of the Vajasaneyi Samhita' },
      { label: 'Length', value: '18 verses (Kanva recension)' },
      { label: 'Key idea', value: 'All this is pervaded by the Lord' },
    ],
    verse: {
      devanagari:
        'ईशा वास्यमिदं सर्वं यत्किञ्च जगत्यां जगत्।\nतेन त्यक्तेन भुञ्जीथा मा गृधः कस्यस्विद्धनम्॥',
      roman:
        'īśā vāsyam idaṃ sarvaṃ yat kiñca jagatyāṃ jagat,\ntena tyaktena bhuñjīthā mā gṛdhaḥ kasya svid dhanam.',
      meaning:
        'All this, whatever moves in this moving world, is to be pervaded by the Lord. Enjoy through renunciation; do not covet anyone’s wealth.',
      reference: 'Isha Upanishad 1',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Isha Upanishad takes its name from its first word, isha, "the Lord". It is also called the Ishavasya Upanishad, after the opening phrase isha vasyam. It is one of the shortest of the principal Upanishads, yet it is usually placed first in traditional lists of them.',
          'It is unusual in being part of a Samhita rather than a Brahmana or Aranyaka. It forms the fortieth and last chapter of the Vajasaneyi Samhita of the Shukla Yajurveda, which is why it is sometimes called the Vajasaneyi Samhita Upanishad.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text survives in the two recensions of the Shukla Yajurveda, the Kanva and the Madhyandina. The commonly read Kanva version has 18 verses; the Madhyandina version differs slightly in wording and in the order of some verses.',
          'It is recited with the peace invocation purnam adah purnam idam, "that is full, this is full", which is shared with the Brihadaranyaka Upanishad of the same Veda.',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The opening verse sets the theme: the whole moving world is to be seen as pervaded by the Lord, and one should enjoy it through renunciation, without greed. The second verse adds that one may wish to live a full span of life while performing one’s work, and that work done in this spirit does not bind.',
          'Verses 4 to 8 describe the Self as unmoving yet swifter than the mind, far and near, within all and outside all. The one who sees all beings in the Self and the Self in all beings is said to feel no revulsion and no grief.',
          'Verses 9 to 14 pair vidya (knowledge) with avidya (ignorance, often read as ritual action), and sambhuti with asambhuti, saying that each alone leads into darkness and that the two are to be known together. Commentators read these paired verses in quite different ways.',
        ],
      },
      {
        id: 'prayer-to-pushan',
        title: 'The prayer to Pushan',
        paragraphs: [
          'Verses 15 and 16 are a prayer to Pushan, the nourishing sun. The face of truth, the seeker says, is covered by a golden disc; the sun is asked to draw it aside so that the one devoted to truth may see. The closing verses are a prayer at the time of death, asking Agni to lead the seeker by a good path.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote a bhashya on the Isha, as on each of the ten principal Upanishads, following the Kanva text. Acharyas of other schools, including Madhva and later teachers of Vishishtadvaita, also commented on it, often reading the vidya and avidya verses differently.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Vajasaneyi Samhita, chapter 40', devanagari: 'वाजसनेयि संहिता', note: 'The Samhita of the Shukla Yajurveda; its last chapter is the Isha Upanishad.' },
      { name: 'Isha Upanishad Bhashya of Shankara', note: 'Advaita commentary on the Kanva recension.' },
      { name: 'Isha Upanishad Bhashya of Madhva', note: 'Dvaita commentary, one of Madhva’s ten Upanishad commentaries.' },
    ],
    faqs: [
      {
        q: 'What is the main teaching of the Isha Upanishad?',
        a: 'Its main teaching is that the whole world is pervaded by the Lord, so one should enjoy life through renunciation and without greed. It also teaches that the one who sees the Self in all beings is free from grief.',
      },
      {
        q: 'Which Veda does the Isha Upanishad belong to?',
        a: 'It belongs to the Shukla Yajurveda. It is the fortieth and final chapter of the Vajasaneyi Samhita.',
      },
      {
        q: 'How many verses are in the Isha Upanishad?',
        a: 'The commonly read Kanva recension has 18 verses. The Madhyandina recension differs slightly in wording and verse order.',
      },
      {
        q: 'What does "tena tyaktena bhunjitha" mean?',
        a: 'It means "enjoy through renunciation", or "enjoy by what has been given up". It comes from the first verse, which asks the reader to see all things as pervaded by the Lord and not to covet anyone’s wealth.',
      },
    ],
    related: ['upanishads', 'yajurveda', 'brihadaranyaka-upanishad', 'kena-upanishad', 'bhagavad-gita'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'kena-upanishad',
    group: 'vedanta',
    name: 'Kena Upanishad',
    shortName: 'Kena',
    devanagari: 'केनोपनिषद्',
    icon: 'sparkle',
    epithet: 'The Upanishad that asks "by whom?" — the power behind mind, speech and the senses.',
    metaTitle: 'Kena Upanishad: The Question "By Whom?" and the Yaksha',
    metaDescription:
      'An introduction to the Kena Upanishad of the Samaveda: its four khandas, the power behind the senses, and the story of the Yaksha, the devas and Uma Haimavati.',
    facts: [
      { label: 'Veda', value: 'Samaveda' },
      { label: 'Source text', value: 'Jaiminiya (Talavakara) Upanishad Brahmana' },
      { label: 'Length', value: '4 khandas' },
      { label: 'Key idea', value: 'Brahman is the power behind the senses' },
    ],
    verse: {
      devanagari:
        'केनेषितं पतति प्रेषितं मनः केन प्राणः प्रथमः प्रैति युक्तः।\nकेनेषितां वाचमिमां वदन्ति चक्षुः श्रोत्रं क उ देवो युनक्ति॥',
      roman:
        'keneṣitaṃ patati preṣitaṃ manaḥ kena prāṇaḥ prathamaḥ praiti yuktaḥ,\nkeneṣitāṃ vācam imāṃ vadanti cakṣuḥ śrotraṃ ka u devo yunakti.',
      meaning:
        'By whom willed and directed does the mind go to its objects? By whom commanded does the first breath move? By whom willed do people speak this speech? What god directs the eye and the ear?',
      reference: 'Kena Upanishad 1.1',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Kena Upanishad is named after its first word, kena, "by whom". It opens with a student’s question: by whom is the mind directed, by whom does the breath move, and what power makes the eye see and the ear hear.',
          'It belongs to the Samaveda and is also known as the Talavakara Upanishad, after the Talavakara or Jaiminiya branch of that Veda. It forms a section of the Jaiminiya Upanishad Brahmana.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text has four khandas (sections). The first two are in verse and carry the philosophical teaching. The last two are in prose and tell a story that illustrates it.',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The teacher answers that the Self is the ear of the ear, the mind of the mind and the speech of speech. It is not an object that the senses can reach; it is that by which they themselves work. Verse after verse in the first khanda says: know that alone to be Brahman, not what people worship here as an object.',
          'The second khanda turns this into a paradox. The one who thinks he has fully understood Brahman has not, and the one who knows that it is beyond the grasp of thought has understood. Brahman is known, the text says, in every act of awareness.',
        ],
      },
      {
        id: 'yaksha-story',
        title: 'The story of the Yaksha',
        paragraphs: [
          'After a victory won by the power of Brahman, the devas grow proud and think the victory was theirs. Brahman appears before them as a mysterious being, a yaksha, and they send Agni to find out who it is. The Yaksha places a blade of grass before him, and Agni cannot burn it. Vayu is sent next and cannot blow it away.',
          'When Indra approaches, the Yaksha disappears, and in its place stands Uma Haimavati, a radiant goddess, often understood as the daughter of the Himalaya. She tells Indra that the being was Brahman, and that the devas’ greatness was Brahman’s own. The story teaches that every power in nature and in the person draws its strength from one source.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote two commentaries on the Kena: one explaining it word by word and one explaining it sentence by sentence. Madhva and later teachers of other Vedanta schools also commented on it. The figure of Uma Haimavati has been read by many as an early appearance of the Goddess as the revealer of knowledge.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Jaiminiya Upanishad Brahmana', devanagari: 'जैमिनीयोपनिषद्ब्राह्मण', note: 'Samaveda text of the Jaiminiya (Talavakara) branch that contains the Kena.' },
      { name: 'Kena Upanishad Pada Bhashya and Vakya Bhashya', note: 'Shankara’s two Advaita commentaries on the Kena.' },
      { name: 'Kena Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Kena.' },
    ],
    faqs: [
      {
        q: 'What is the Kena Upanishad about?',
        a: 'It asks what power lies behind the mind, breath, speech and senses, and answers that it is Brahman, the Self, which cannot itself be seen as an object. A story about the devas and a mysterious Yaksha illustrates this.',
      },
      {
        q: 'Which Veda does the Kena Upanishad belong to?',
        a: 'It belongs to the Samaveda. It is part of the Jaiminiya Upanishad Brahmana and is also called the Talavakara Upanishad.',
      },
      {
        q: 'Who is Uma Haimavati in the Kena Upanishad?',
        a: 'Uma Haimavati is a radiant goddess, often understood as the daughter of the Himalaya, who appears to Indra after the Yaksha vanishes. She tells him that the Yaksha was Brahman.',
      },
      {
        q: 'Why is it called the Kena Upanishad?',
        a: 'It is named after its first word, kena, which means "by whom". The opening verse asks by whom the mind, breath, speech, eye and ear are directed.',
      },
    ],
    related: ['upanishads', 'samaveda', 'isha-upanishad', 'katha-upanishad', 'shakta-tantras'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'katha-upanishad',
    group: 'vedanta',
    name: 'Katha Upanishad',
    shortName: 'Katha',
    devanagari: 'कठोपनिषद्',
    icon: 'agni',
    epithet: 'The dialogue of the boy Nachiketa with Yama, lord of death, on what lies beyond death.',
    metaTitle: 'Katha Upanishad: Nachiketa, Yama and the Chariot Image',
    metaDescription:
      'An introduction to the Katha Upanishad: Nachiketa’s three boons from Yama, the choice between shreyas and preyas, the chariot image, and the undying Self.',
    facts: [
      { label: 'Veda', value: 'Krishna Yajurveda' },
      { label: 'Shakha', value: 'Katha' },
      { label: 'Length', value: '2 adhyayas, 6 vallis' },
      { label: 'Key idea', value: 'The Self is not born and does not die' },
    ],
    verse: {
      devanagari:
        'आत्मानं रथिनं विद्धि शरीरं रथमेव तु।\nबुद्धिं तु सारथिं विद्धि मनः प्रग्रहमेव च॥',
      roman:
        'ātmānaṃ rathinaṃ viddhi śarīraṃ ratham eva tu,\nbuddhiṃ tu sārathiṃ viddhi manaḥ pragraham eva ca.',
      meaning:
        'Know the Self as the lord of the chariot and the body as the chariot. Know the intellect as the charioteer and the mind as the reins.',
      reference: 'Katha Upanishad 1.3.3',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Katha Upanishad belongs to the Katha branch of the Krishna Yajurveda. It is one of the best known Upanishads because its teaching is set in a story: a young boy, Nachiketa, stands before Yama, the lord of death, and asks what happens to a person after death.',
          'A shorter version of the Nachiketa story appears in the Taittiriya Brahmana; the Upanishad develops it into a full teaching on the Self.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text has two adhyayas (chapters), each made of three vallis (sections), six vallis in all. It is written in verse.',
          'Nachiketa’s father, Vajashravasa, performs a sacrifice in which he gives away his possessions, but the cows he gives are old and barren. The boy asks again and again to whom he himself will be given, and his father in anger says, "To Death". Nachiketa goes to Yama’s house and waits there three nights without food, so Yama offers him three boons.',
        ],
        points: [
          { term: 'First boon', text: 'That his father be calm and welcome him back.' },
          { term: 'Second boon', text: 'Knowledge of the fire sacrifice that leads to heaven, which Yama names the Nachiketa fire.' },
          { term: 'Third boon', text: 'The answer to whether a person exists after death.' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'Yama tries to turn the boy aside with offers of long life, wealth and pleasures, but Nachiketa refuses them all. Yama then praises him for choosing shreyas, the good, over preyas, the pleasant (1.2.1–2). The wise choose the good; the foolish choose the pleasant for the sake of gain and comfort.',
          'Yama teaches that the Self is not born and does not die, and is not slain when the body is slain. In the chariot image (1.3.3–4) the Self is the rider, the body the chariot, the intellect the charioteer, the mind the reins and the senses the horses. One whose intellect keeps the mind steady reaches the end of the road.',
          'The call uttishthata jagrata, prapya varan nibodhata, "arise, awake, and learn by approaching the great ones" (1.3.14), comes from this Upanishad and was made widely known in modern times by Swami Vivekananda.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote a bhashya on the Katha, and Madhva and later Vedanta teachers commented on it as well. Several of its verses are closely paralleled in the Bhagavad Gita, especially in the teaching on the undying Self in the Gita’s second chapter.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Taittiriya Brahmana', devanagari: 'तैत्तिरीय ब्राह्मण', note: 'Krishna Yajurveda Brahmana containing an earlier version of the Nachiketa story.' },
      { name: 'Katha Upanishad Bhashya of Shankara', note: 'Advaita commentary on the Katha.' },
      { name: 'Katha Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Katha.' },
      { name: 'Bhagavad Gita', devanagari: 'भगवद्गीता', note: 'Shares several verses and images with the Katha, especially in chapter 2.' },
    ],
    faqs: [
      {
        q: 'What is the story of Nachiketa in the Katha Upanishad?',
        a: 'Nachiketa is a boy whose father, in anger, gives him to Death. He waits three nights at Yama’s house, receives three boons, and uses the third to ask what happens after death, which leads Yama to teach him about the undying Self.',
      },
      {
        q: 'What are shreyas and preyas?',
        a: 'Shreyas is the good and preyas is the pleasant. In the Katha Upanishad (1.2.1–2) Yama praises Nachiketa for choosing the good over the pleasant.',
      },
      {
        q: 'What is the chariot analogy in the Katha Upanishad?',
        a: 'In verses 1.3.3–4 the Self is the rider of the chariot, the body is the chariot, the intellect is the charioteer, the mind is the reins and the senses are the horses. It teaches that a steady intellect must guide the mind and senses.',
      },
      {
        q: 'Where does "uttishthata jagrata" come from?',
        a: 'It comes from Katha Upanishad 1.3.14. The line means "arise, awake, and learn by approaching the great ones".',
      },
    ],
    related: ['upanishads', 'yajurveda', 'bhagavad-gita', 'kena-upanishad', 'taittiriya-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'prashna-upanishad',
    group: 'vedanta',
    name: 'Prashna Upanishad',
    shortName: 'Prashna',
    devanagari: 'प्रश्नोपनिषद्',
    icon: 'sangha',
    epithet: 'Six seekers bring six questions to the sage Pippalada, on life, breath and Om.',
    metaTitle: 'Prashna Upanishad: Six Questions to the Sage Pippalada',
    metaDescription:
      'An introduction to the Prashna Upanishad of the Atharvaveda: the six seekers, their six questions to Pippalada, and its teaching on prana, sleep and Om.',
    facts: [
      { label: 'Veda', value: 'Atharvaveda' },
      { label: 'Shakha', value: 'Traditionally the Pippalada branch' },
      { label: 'Length', value: '6 prashnas (questions)' },
      { label: 'Key idea', value: 'Prana and the meditation on Om' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Prashna Upanishad belongs to the Atharvaveda and is traditionally associated with its Pippalada branch. Prashna means "question", and the whole text is arranged as six questions put to the sage Pippalada and his answers.',
          'It is mostly in prose. Its themes are the origin of living beings, prana (the life breath), the states of waking, dream and deep sleep, meditation on Om, and the Self from which all things arise.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'Six students, all devoted to Brahman and seeking the highest, come to Pippalada with fuel in their hands, the traditional sign of a student approaching a teacher. He asks them first to live with him for a year in austerity, self-control and faith, and only then to ask their questions.',
        ],
        points: [
          { term: 'Kabandhi Katyayana', text: 'From where are living beings born?' },
          { term: 'Bhargava Vaidarbhi', text: 'Which powers sustain the body, and which is the greatest?' },
          { term: 'Kausalya Ashvalayana', text: 'Where does prana come from, how does it enter the body and divide itself?' },
          { term: 'Sauryayani Gargya', text: 'What sleeps and what stays awake in a person?' },
          { term: 'Shaibya Satyakama', text: 'What does one gain by meditating on Om until the end of life?' },
          { term: 'Sukesha Bharadvaja', text: 'Who is the person of sixteen parts?' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'Pippalada’s answers move from the outer to the inner. Creation is explained as a pairing of matter and life (rayi and prana). Among the powers of the body, prana is shown to be chief: when it rises to leave, the other powers must leave with it, and when it settles they settle too.',
          'The fourth answer describes dream and deep sleep, in which the senses withdraw into the mind and the mind rests in the Self. The fifth teaches that meditation on Om, with its letters understood in stages, leads the seeker to higher and higher worlds. The sixth points to the Purusha within the body from whom the sixteen parts of the person arise and into whom they return, like rivers entering the sea.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote a bhashya on the Prashna, and acharyas of other schools, including Madhva, also commented on it. Its teaching on prana and its graded meditation on Om are often read together with the Mandukya and Mundaka, the other principal Upanishads of the Atharvaveda.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Prashna Upanishad Bhashya of Shankara', note: 'Advaita commentary on the Prashna.' },
      { name: 'Prashna Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Prashna.' },
      { name: 'Mundaka and Mandukya Upanishads', note: 'The other principal Upanishads of the Atharvaveda, often studied alongside it.' },
    ],
    faqs: [
      {
        q: 'What are the six questions of the Prashna Upanishad?',
        a: 'They ask where living beings come from, which powers sustain the body, where prana comes from and how it works, what sleeps and what wakes in a person, what meditation on Om achieves, and who the person of sixteen parts is.',
      },
      {
        q: 'Who is Pippalada in the Prashna Upanishad?',
        a: 'Pippalada is the sage who answers the six questions. He asks the six students to live with him for a year in austerity and faith before they ask.',
      },
      {
        q: 'Which Veda does the Prashna Upanishad belong to?',
        a: 'It belongs to the Atharvaveda and is traditionally associated with its Pippalada branch.',
      },
      {
        q: 'What does the Prashna Upanishad teach about prana?',
        a: 'It teaches that prana, the life breath, is chief among the powers that sustain the body. When prana departs, the other powers depart with it.',
      },
    ],
    related: ['upanishads', 'atharvaveda', 'mundaka-upanishad', 'mandukya-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'mundaka-upanishad',
    group: 'vedanta',
    name: 'Mundaka Upanishad',
    shortName: 'Mundaka',
    devanagari: 'मुण्डकोपनिषद्',
    icon: 'bow-arrow',
    epithet: 'The Upanishad of the higher and lower knowledge, source of India’s motto "satyameva jayate".',
    metaTitle: 'Mundaka Upanishad: Higher Knowledge and Satyameva Jayate',
    metaDescription:
      'An introduction to the Mundaka Upanishad of the Atharvaveda: para and apara vidya, the two birds on one tree, the bow and arrow of Om, and satyameva jayate.',
    facts: [
      { label: 'Veda', value: 'Atharvaveda' },
      { label: 'Teacher', value: 'Angiras teaches Shaunaka' },
      { label: 'Length', value: '3 mundakas, each of 2 khandas' },
      { label: 'Key idea', value: 'The higher knowledge of the Imperishable' },
    ],
    verse: {
      devanagari: 'सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः।',
      roman: 'satyam eva jayate nānṛtaṃ satyena panthā vitato devayānaḥ',
      meaning: 'Truth alone triumphs, not untruth. By truth is laid out the path that leads to the gods.',
      reference: 'Mundaka Upanishad 3.1.6',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Mundaka Upanishad belongs to the Atharvaveda. It is written in verse and is one of the clearest statements of the difference between learning about things and knowing the source of all things.',
          'The meaning of the name is not certain. It is often linked with munda, "shaven", and taken to refer to renunciants with shaven heads, but this explanation is not settled.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text has three mundakas, each divided into two khandas. It opens with a line of teachers going back to Brahma, and then with a question. Shaunaka, a great householder, approaches the sage Angiras and asks: what is that which, when known, makes all this known?',
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'Angiras answers that there are two kinds of knowledge. The lower, apara vidya, includes the four Vedas and the six Vedangas: phonetics, ritual, grammar, etymology, metre and astronomy. The higher, para vidya, is that by which the Imperishable (akshara) is known.',
          'From the Imperishable the world comes forth as a spider puts forth its thread, or as sparks fly from a fire. The text values ritual but says that sacrifices alone are a frail boat that cannot carry one across to freedom.',
        ],
      },
      {
        id: 'key-images',
        title: 'Key images',
        paragraphs: [
          'In 2.2.4 Om is the bow, the self is the arrow and Brahman is the target; it is to be struck with an undistracted mind, so that the arrow becomes one with the target.',
          'In 3.1.1 two birds, close companions, sit on the same tree. One eats the sweet fruit; the other looks on without eating. The verse also appears in the Rigveda (1.164.20) and is read as the individual self and the Supreme dwelling in the same body.',
          'Verse 3.1.6 begins satyameva jayate, "truth alone triumphs". The phrase is the national motto of India and is inscribed below the State Emblem.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote a bhashya on the Mundaka, and Madhva and later teachers of other Vedanta schools also commented on it. Its two-birds verse is a central text in debates between the schools on how the individual self and Brahman are related.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Rigveda 1.164', devanagari: 'ऋग्वेद', note: 'The Asya Vamasya hymn, whose verse 20 is the two-birds verse quoted in the Mundaka.' },
      { name: 'Mundaka Upanishad Bhashya of Shankara', note: 'Advaita commentary on the Mundaka.' },
      { name: 'Mundaka Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Mundaka.' },
    ],
    faqs: [
      {
        q: 'Where does "satyameva jayate" come from?',
        a: 'It comes from the Mundaka Upanishad, verse 3.1.6. It means "truth alone triumphs" and is the national motto of India.',
      },
      {
        q: 'What are para vidya and apara vidya?',
        a: 'Apara vidya, the lower knowledge, is the study of the Vedas and Vedangas. Para vidya, the higher knowledge, is the knowledge by which the Imperishable Brahman is realised.',
      },
      {
        q: 'What is the meaning of the two birds in the Mundaka Upanishad?',
        a: 'In 3.1.1 two birds sit on one tree: one eats the fruit and the other only watches. It is traditionally read as the individual self, which experiences the results of action, and the Supreme, which witnesses.',
      },
      {
        q: 'Which Veda does the Mundaka Upanishad belong to?',
        a: 'It belongs to the Atharvaveda. Its teaching is given by the sage Angiras to the householder Shaunaka.',
      },
    ],
    related: ['upanishads', 'atharvaveda', 'prashna-upanishad', 'mandukya-upanishad', 'vedangas'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'mandukya-upanishad',
    group: 'vedanta',
    name: 'Mandukya Upanishad',
    shortName: 'Mandukya',
    devanagari: 'माण्डूक्योपनिषद्',
    icon: 'om',
    epithet: 'Twelve verses on Om and the four states of consciousness.',
    metaTitle: 'Mandukya Upanishad: Om and the Four States of the Self',
    metaDescription:
      'An introduction to the Mandukya Upanishad: its 12 verses on Om, waking, dream, deep sleep and turiya, the mahavakya ayam atma brahma, and Gaudapada’s Karika.',
    facts: [
      { label: 'Veda', value: 'Atharvaveda' },
      { label: 'Length', value: '12 verses (prose)' },
      { label: 'Mahavakya', value: 'Ayam atma brahma' },
      { label: 'Key idea', value: 'Om and the four states of the Self' },
    ],
    verse: {
      devanagari: 'सर्वं ह्येतद्ब्रह्मायमात्मा ब्रह्म सोऽयमात्मा चतुष्पात्॥',
      roman: 'sarvaṃ hy etad brahmāyam ātmā brahma so ’yam ātmā catuṣpāt',
      meaning: 'All this is indeed Brahman. This Self is Brahman. This Self has four quarters.',
      reference: 'Mandukya Upanishad 2',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Mandukya Upanishad belongs to the Atharvaveda. With only twelve short prose verses it is the shortest of the principal Upanishads, but it is one of the most studied, because it compresses a whole account of consciousness into a meditation on the syllable Om.',
          'Its second verse contains ayam atma brahma, "this Self is Brahman", one of the four mahavakyas (great sayings) of the Upanishads, traditionally the one associated with the Atharvaveda.',
        ],
      },
      {
        id: 'four-states',
        title: 'Om and the four states',
        paragraphs: [
          'The text opens by saying that all this is Om: past, present and future, and whatever lies beyond time. It then describes the Self as having four quarters.',
        ],
        points: [
          { term: 'Vaishvanara (waking, jagrat)', text: 'Consciousness turned outward, experiencing gross objects.' },
          { term: 'Taijasa (dream, svapna)', text: 'Consciousness turned inward, experiencing subtle objects.' },
          { term: 'Prajna (deep sleep, sushupti)', text: 'A unified state without desire or dream, described as made of bliss.' },
          { term: 'The fourth (turiya)', text: 'Neither inward nor outward knowing, beyond description, peaceful and non-dual; this is the Self to be known.' },
        ],
      },
      {
        id: 'letters-of-om',
        title: 'The letters of Om',
        paragraphs: [
          'Verses 8 to 12 map the states onto the sounds of Om. A stands for waking, U for dream and M for deep sleep. The fourth has no letter or measure; it is the silence in which the sound ends, and it is identified with the Self itself.',
          'In this way the single syllable Om becomes a complete map of experience. Meditating on it, the seeker moves in attention from the outer world, through the inner world of dream and the stillness of sleep, to the fourth, which commentators describe not as one more state but as the ground of all three.',
        ],
      },
      {
        id: 'gaudapada-karika',
        title: 'Gaudapada’s Karika',
        paragraphs: [
          'Gaudapada, traditionally the teacher of Shankara’s own teacher Govinda, wrote a verse work on this Upanishad, the Mandukya Karika. It has four chapters, and its arguments became foundational for Advaita Vedanta. Shankara commented on the Upanishad and the Karika together.',
          'Traditions differ over the status of some Karika verses: Madhva treated certain verses of the first chapter as part of the Upanishad itself. A later text, the Muktika Upanishad, praises the Mandukya as sufficient by itself for a seeker of liberation.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Mandukya Karika of Gaudapada', devanagari: 'माण्डूक्यकारिका', note: 'Verse work in four chapters on the Mandukya; foundational for Advaita.' },
      { name: 'Bhashya of Shankara', note: 'Commentary on the Mandukya Upanishad together with Gaudapada’s Karika.' },
      { name: 'Mandukya Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Mandukya.' },
    ],
    faqs: [
      {
        q: 'What is the Mandukya Upanishad about?',
        a: 'It teaches that all is Om and that the Self has four states: waking, dream, deep sleep and a fourth, turiya, which is beyond them. The letters A, U and M of Om stand for the first three states and the silence after them for the fourth.',
      },
      {
        q: 'Which mahavakya is in the Mandukya Upanishad?',
        a: 'The Mandukya contains ayam atma brahma, "this Self is Brahman", in its second verse. It is traditionally the mahavakya of the Atharvaveda.',
      },
      {
        q: 'What is turiya?',
        a: 'Turiya, "the fourth", is the state beyond waking, dream and deep sleep described in the Mandukya Upanishad. It is described as peaceful, non-dual and the Self that is to be known.',
      },
      {
        q: 'How many verses does the Mandukya Upanishad have?',
        a: 'It has 12 short prose verses, which makes it the shortest of the principal Upanishads.',
      },
    ],
    related: ['upanishads', 'atharvaveda', 'prashna-upanishad', 'mundaka-upanishad', 'schools-of-vedanta'],
    reviewStatus: 'pending-scholar-review',
  },

  // -------------------------------------------------------------------------
  {
    slug: 'taittiriya-upanishad',
    group: 'vedanta',
    name: 'Taittiriya Upanishad',
    shortName: 'Taittiriya',
    devanagari: 'तैत्तिरीयोपनिषद्',
    icon: 'mandala',
    epithet: 'The Upanishad of the five sheaths and of Brahman as truth, knowledge and the infinite.',
    metaTitle: 'Taittiriya Upanishad: The Five Koshas and Brahman as Bliss',
    metaDescription:
      'An introduction to the Taittiriya Upanishad: its three vallis, the five koshas, satyam jnanam anantam brahma, Bhrigu’s inquiry, and the teacher’s advice.',
    facts: [
      { label: 'Veda', value: 'Krishna Yajurveda' },
      { label: 'Source text', value: 'Taittiriya Aranyaka, books 7–9' },
      { label: 'Length', value: '3 vallis' },
      { label: 'Key idea', value: 'The five koshas and Brahman as bliss' },
    ],
    verse: {
      devanagari: 'सत्यं ज्ञानमनन्तं ब्रह्म।',
      roman: 'satyaṃ jñānam anantaṃ brahma',
      meaning: 'Brahman is truth, knowledge and the infinite.',
      reference: 'Taittiriya Upanishad 2.1.1',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Taittiriya Upanishad belongs to the Taittiriya branch of the Krishna Yajurveda. It forms books 7, 8 and 9 of the Taittiriya Aranyaka, and is still widely chanted in the traditional Vedic style.',
          'It moves from the discipline of a Vedic student, through a teaching on the layers of the person, to the realisation of Brahman as bliss.',
        ],
      },
      {
        id: 'setting-and-structure',
        title: 'Setting and structure',
        paragraphs: [
          'The text has three vallis (sections).',
        ],
        points: [
          { term: 'Shiksha Valli', text: 'On phonetics, meditations, and the conduct of the student; ends with the teacher’s parting advice.' },
          { term: 'Brahmananda (Ananda) Valli', text: 'On Brahman, the five koshas, and the bliss of Brahman.' },
          { term: 'Bhrigu Valli', text: 'Bhrigu learns, step by step, what Brahman is from his father Varuna.' },
        ],
      },
      {
        id: 'core-teaching',
        title: 'Core teaching',
        paragraphs: [
          'The Brahmananda Valli opens with the definition satyam jnanam anantam brahma, "Brahman is truth, knowledge and the infinite" (2.1.1). It then describes the person as a series of sheaths, or koshas, each finer and more inward than the last.',
          'The five are the annamaya kosha, the sheath of food (the body); the pranamaya, of breath; the manomaya, of mind; the vijnanamaya, of understanding; and the anandamaya, of bliss. The valli also offers a graded measure of joys, from the human to the divine, all as portions of the bliss of Brahman.',
          'In the Bhrigu Valli, Bhrigu asks his father Varuna to teach him Brahman. Varuna sends him to practise tapas, and Bhrigu realises in turn that food, breath, mind and understanding are Brahman, and finally that Brahman is bliss.',
        ],
      },
      {
        id: 'convocation',
        title: 'The convocation address',
        paragraphs: [
          'Section 1.11 is the teacher’s advice to students at the end of their study. It begins satyam vada, dharmam chara, "speak the truth, practise dharma", and asks the student not to neglect study. It continues matri devo bhava, pitri devo bhava, acharya devo bhava, atithi devo bhava: treat mother, father, teacher and guest as divine. These lines remain widely quoted in India today.',
        ],
      },
      {
        id: 'commentaries',
        title: 'Commentaries and influence',
        paragraphs: [
          'Shankara wrote a bhashya on the Taittiriya, and Madhva and later Vedanta teachers also commented on it. Its account of the koshas became a standard framework in Vedanta, and the Brahma Sutras discuss its teaching on the anandamaya.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Taittiriya Aranyaka', devanagari: 'तैत्तिरीयारण्यक', note: 'Krishna Yajurveda Aranyaka; books 7–9 form the Taittiriya Upanishad.' },
      { name: 'Taittiriya Upanishad Bhashya of Shankara', note: 'Advaita commentary on the Taittiriya.' },
      { name: 'Taittiriya Upanishad Bhashya of Madhva', note: 'Dvaita commentary on the Taittiriya.' },
      { name: 'Brahma Sutras', devanagari: 'ब्रह्मसूत्र', note: 'Discusses the Taittiriya’s teaching on the anandamaya in its first chapter.' },
    ],
    faqs: [
      {
        q: 'What are the five koshas in the Taittiriya Upanishad?',
        a: 'They are the annamaya (food or body), pranamaya (breath), manomaya (mind), vijnanamaya (understanding) and anandamaya (bliss) sheaths. The Brahmananda Valli describes them as layers of the person, each more inward than the last.',
      },
      {
        q: 'Where does "satyam jnanam anantam brahma" come from?',
        a: 'It comes from Taittiriya Upanishad 2.1.1, at the opening of the Brahmananda Valli. It means "Brahman is truth, knowledge and the infinite".',
      },
      {
        q: 'Where does "matri devo bhava" come from?',
        a: 'It comes from the Shiksha Valli of the Taittiriya Upanishad (1.11), the teacher’s parting advice to students. It means "treat your mother as divine".',
      },
      {
        q: 'Which Veda does the Taittiriya Upanishad belong to?',
        a: 'It belongs to the Krishna Yajurveda. It forms books 7 to 9 of the Taittiriya Aranyaka.',
      },
    ],
    related: ['upanishads', 'yajurveda', 'shiksha', 'katha-upanishad', 'brahma-sutras'],
    reviewStatus: 'pending-scholar-review',
  },
];

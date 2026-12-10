import type { ScriptureTopic } from './types';

/**
 * Agamas and Tantras: the scriptures of temple and image worship in the
 * Shaiva, Vaishnava and Shakta traditions.
 *
 * Counts (28 Shaiva Agamas, 108 Pancharatra samhitas, 200+ upagamas) are
 * given as traditional counts. Classifications of individual texts vary by
 * tradition, and the text says so.
 */
export const AGAMA_TOPICS: ScriptureTopic[] = [
  // ─────────────────────────────────────────────────────────────── Agamas (overview)
  {
    slug: 'agamas',
    group: 'agamas',
    name: 'Agamas',
    devanagari: 'आगम',
    icon: 'gopuram',
    epithet: 'The scriptures of temple worship, consecration and devotion to a chosen deity',
    metaTitle: 'Agamas: Hindu Scriptures of Temple Worship and Ritual',
    metaDescription:
      'An introduction to the Agamas: Shaiva, Vaishnava and Shakta scriptures of worship, their four parts, their link with the Veda and their role in temple life.',
    facts: [
      { label: 'Meaning', value: '“That which has come down” (tradition)' },
      { label: 'Families', value: 'Shaiva, Vaishnava, Shakta' },
      { label: 'Four parts', value: 'Jnana, yoga, kriya, charya' },
      { label: 'Focus', value: 'Worship, temples, images, initiation' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The word agama is usually explained as “that which has come down”: teaching handed down through a line of teachers, and in the traditions themselves understood as revealed by the deity. The Agamas are a large body of Sanskrit scriptures on the worship of a chosen deity — Shiva, Vishnu or the Goddess — and on the knowledge, discipline and ritual that go with it.',
          'Where the Vedic samhitas centre on the fire sacrifice, the Agamas centre on worship of the deity in a consecrated image, in a temple or at home. Much of what people today think of as Hindu temple life — the layout of the shrine, the daily offerings, the festival processions — is described in detail in this literature.',
          'Many Agamas are framed as dialogues between a deity and a listener, and many are large compilations. Their dates are hard to fix: most scholars place the bulk of the surviving texts in the first millennium CE and later, while the traditions themselves regard them as timeless revelation.',
        ],
      },
      {
        id: 'three-families',
        title: 'The three families',
        paragraphs: [
          'The Agamas are usually grouped into three families according to the deity they hold supreme. The Shaiva Agamas teach the worship of Shiva; the best-known canon, that of Shaiva Siddhanta, counts 28 principal Agamas. The Vaishnava Agamas teach the worship of Vishnu and fall into two streams, Pancharatra and Vaikhanasa.',
          'The Shakta scriptures, usually called Tantras, teach the worship of the Goddess as Shakti, the power of the divine. The words agama and tantra overlap in use, and many texts call themselves by either name; the division into three families is a convenient map rather than a strict boundary.',
        ],
      },
      {
        id: 'agamas-and-veda',
        title: 'The Agamas and the Veda',
        paragraphs: [
          'How the Agamas relate to the Veda is a long-discussed question, and views differ. Many traditions regard the Agamas as consistent with the Veda or rooted in it, and some treat them as a further revelation that applies Vedic truth to worship. The Vaikhanasa tradition in particular presents itself as closely tied to Vedic ritual.',
          'Others, in classical debates, questioned whether the Agamas carried Vedic authority, and teachers such as Yamunacharya wrote works defending them. Today most temple traditions use Vedic mantras and Agamic procedures side by side, and do not see them as being in conflict.',
        ],
      },
      {
        id: 'four-padas',
        title: 'The four parts',
        paragraphs: [
          'A complete Agama is traditionally said to cover four subjects, called padas (“quarters”). The names and their order vary between traditions, and few surviving texts treat all four at equal length; in practice the ritual part is usually by far the largest.',
        ],
        points: [
          {
            term: 'Jnana pada',
            text: 'Knowledge: the nature of God, the soul, the world and liberation.',
          },
          {
            term: 'Yoga pada',
            text: 'Meditation and inner discipline, including concentration on the deity.',
          },
          {
            term: 'Kriya pada',
            text: 'Ritual: temple construction, image-making, consecration and the forms of worship.',
          },
          {
            term: 'Charya pada',
            text: 'Conduct: daily observances, personal discipline and the duties of the worshipper.',
          },
        ],
      },
      {
        id: 'temple-worship',
        title: 'Role in temple worship',
        paragraphs: [
          'The kriya portions of the Agamas give detailed rules for choosing and preparing a temple site, laying out the shrine and its surrounding halls, and making the image according to set proportions and iconography. They describe pratishtha, the installation and consecration by which the image is regarded as a seat of the deity’s presence.',
          'They also set out the daily cycle of puja — waking the deity, bathing, adornment, food offerings, the waving of lamps — and the calendar of festivals, including processions and periodic renewal rites. Much South Indian temple worship today follows Agamic rules, and temple priests are trained in the particular Agama their temple follows.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Shaiva Agamas',
        devanagari: 'शैवागम',
        note: 'Twenty-eight principal Agamas in the Shaiva Siddhanta canon, beginning with the Kamika.',
      },
      {
        name: 'Pancharatra Samhitas',
        devanagari: 'पाञ्चरात्रसंहिता',
        note: 'Vaishnava Agamas, traditionally said to number 108; basis of worship in many Shri Vaishnava temples.',
      },
      {
        name: 'Vaikhanasa Agama',
        devanagari: 'वैखानसागम',
        note: 'Vaishnava tradition traced to the sage Vikhanas, closely linked to Vedic ritual.',
      },
      {
        name: 'Shakta Tantras',
        devanagari: 'शाक्ततन्त्र',
        note: 'Scriptures of Goddess worship, including the texts of the Shri Vidya tradition.',
      },
    ],
    faqs: [
      {
        q: 'What are the Agamas in Hinduism?',
        a: 'The Agamas are scriptures on the worship of a chosen deity — Shiva, Vishnu or the Goddess — covering doctrine, meditation, ritual and conduct. They are the main source of the rules for Hindu temple construction, consecration and daily worship.',
      },
      {
        q: 'What are the three types of Agamas?',
        a: 'The Agamas are usually grouped as Shaiva (worship of Shiva), Vaishnava (worship of Vishnu, in the Pancharatra and Vaikhanasa streams) and Shakta (worship of the Goddess, usually called Tantras).',
      },
      {
        q: 'What are the four padas of the Agamas?',
        a: 'The four padas are jnana (knowledge), yoga (meditation), kriya (ritual, including temple building and consecration) and charya (conduct and daily observance). The names and order vary between traditions.',
      },
      {
        q: 'Are the Agamas part of the Vedas?',
        a: 'The Agamas are a separate body of scripture from the Vedic samhitas. Many traditions regard them as consistent with or rooted in the Veda, though this has been debated, and temple worship today commonly uses Vedic mantras alongside Agamic ritual.',
      },
    ],
    related: ['shaiva-agamas', 'vaishnava-agamas', 'shakta-tantras', 'sthapatya-veda', 'itihasa-puranas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ─────────────────────────────────────────────────────────────── Shaiva Agamas
  {
    slug: 'shaiva-agamas',
    group: 'agamas',
    name: 'Shaiva Agamas',
    shortName: 'Shaiva',
    devanagari: 'शैवागम',
    icon: 'shivling',
    epithet: 'The twenty-eight Agamas of Shiva worship and the philosophy of Shaiva Siddhanta',
    metaTitle: 'Shaiva Agamas: The 28 Agamas and the Shaiva Siddhanta School',
    metaDescription:
      'The Shaiva Agamas explained: the 28 Agamas of Shaiva Siddhanta, the upagamas, pati-pashu-pasha, the Tamil tradition and the Shivacharyas who keep the worship.',
    facts: [
      { label: 'Deity', value: 'Shiva' },
      { label: 'Principal Agamas', value: '28 (10 Shivabheda, 18 Rudrabheda)' },
      { label: 'First in the list', value: 'Kamika Agama' },
      { label: 'Main school', value: 'Shaiva Siddhanta' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Shaiva Agamas are the scriptures of Shiva worship. In the Shaiva Siddhanta tradition, which is strongest in Tamil Nadu and Sri Lanka, they are regarded as revealed by Shiva himself and stand alongside the Veda as authority. They teach the nature of God and the soul, meditation, temple ritual and the conduct of the worshipper.',
          'The Agamas present Shiva worship as a path entered through diksha, initiation, which is traditionally given in stages. They describe both the public rites of the temple and the private daily worship of the initiated householder.',
        ],
      },
      {
        id: 'twenty-eight-agamas',
        title: 'The twenty-eight Agamas',
        paragraphs: [
          'Shaiva Siddhanta counts 28 principal Agamas, divided into two groups. The first ten are called Shivabheda or Shaiva; the remaining eighteen are called Rudrabheda or Raudra. The list traditionally begins with the Kamika Agama.',
          'Among the better-known titles are the Kamika, Karana, Ajita and Suprabheda in the first group, and the Raurava and Makuta in the second. Not all 28 survive in full; several are known in partial or later versions, and the texts used in temple practice are often ritual manuals based on them.',
          'Each principal Agama is said to have its own subsidiary texts, the upagamas. Tradition counts these at over 200, though the exact number given varies and many are known only by name.',
        ],
      },
      {
        id: 'pati-pashu-pasha',
        title: 'Pati, pashu and pasha',
        paragraphs: [
          'The philosophy of Shaiva Siddhanta, drawn from the knowledge portions of the Agamas, is summed up in three terms. Liberation is understood as the removal of the bonds through Shiva’s grace, so that the soul comes to share in Shiva’s nature.',
        ],
        points: [
          { term: 'Pati', text: 'The Lord, Shiva, who is supreme and acts through grace.' },
          { term: 'Pashu', text: 'The individual soul, bound and in need of release.' },
          {
            term: 'Pasha',
            text: 'The bonds that hold the soul, usually listed as anava (innate limitation), karma and maya.',
          },
        ],
      },
      {
        id: 'tamil-tradition',
        title: 'The Tamil tradition',
        paragraphs: [
          'In Tamil Nadu, Agamic teaching is closely bound up with Tamil devotional and philosophical literature. Tirumular’s Tirumantiram, a long Tamil work on yoga, devotion and doctrine, is included in the Shaiva canon of the Tirumurai.',
          'Meykandar’s Shivajnanabodham, a short work of twelve sutras, is the foundational text of Tamil Shaiva Siddhanta philosophy. Tradition connects it to the Raurava Agama, describing it as a rendering of verses from that text, though scholars discuss how close the relationship is.',
          'The Tamil hymns of the Nayanmars, also collected in the Tirumurai, are sung in many Shiva temples alongside the Sanskrit Agamic rites, so that the two languages meet in daily worship.',
        ],
      },
      {
        id: 'other-shaiva-traditions',
        title: 'Kashmir Shaivism and temple priests',
        paragraphs: [
          'The non-dual Shaiva traditions of Kashmir draw on a different group of tantras, such as the Malinivijayottara Tantra, which Abhinavagupta treated as a central authority. The Shaiva scriptural world is therefore wider than the Siddhanta canon alone.',
          'In South Indian Shiva temples, Agamic worship is performed by hereditary priests known as Shivacharyas or Adi Shaivas, who are initiated and trained in the rites laid down in the Agamas. The daily pujas and the annual festival of a temple follow the rules of its Agama, often through later ritual handbooks based on it.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Kamika Agama',
        devanagari: 'कामिकागम',
        note: 'First of the 28 Shaiva Agamas; widely cited for temple ritual and festivals.',
      },
      {
        name: 'Karana Agama',
        devanagari: 'कारणागम',
        note: 'One of the ten Shivabheda Agamas, also used as a guide to temple ritual.',
      },
      {
        name: 'Raurava Agama',
        devanagari: 'रौरवागम',
        note: 'One of the eighteen Rudrabheda Agamas; traditionally linked to the Shivajnanabodham.',
      },
      {
        name: 'Tirumantiram',
        note: 'Tamil work by Tirumular on yoga, devotion and doctrine; part of the Tirumurai.',
      },
      {
        name: 'Shivajnanabodham',
        note: 'Twelve sutras by Meykandar; the foundational text of Tamil Shaiva Siddhanta.',
      },
      {
        name: 'Malinivijayottara Tantra',
        devanagari: 'मालिनीविजयोत्तरतन्त्र',
        note: 'A key scriptural authority for the non-dual Shaivism of Kashmir.',
      },
    ],
    faqs: [
      {
        q: 'How many Shaiva Agamas are there?',
        a: 'Shaiva Siddhanta counts 28 principal Agamas: 10 Shivabheda and 18 Rudrabheda. Tradition adds over 200 subsidiary texts called upagamas, though the count varies.',
      },
      {
        q: 'What is the first Shaiva Agama?',
        a: 'The Kamika Agama is traditionally listed first among the 28 Shaiva Agamas. It is widely cited as a guide to temple ritual.',
      },
      {
        q: 'What do pati, pashu and pasha mean in Shaiva Siddhanta?',
        a: 'Pati is the Lord, Shiva; pashu is the individual soul; and pasha is the bonds that hold the soul, usually listed as anava, karma and maya. Liberation comes through Shiva’s grace removing these bonds.',
      },
      {
        q: 'Who performs Agamic worship in Shiva temples?',
        a: 'In South Indian Shiva temples, Agamic worship is performed by hereditary priests called Shivacharyas or Adi Shaivas, who are initiated and trained in the Agamic rites.',
      },
    ],
    related: ['agamas', 'vaishnava-agamas', 'shakta-tantras', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ─────────────────────────────────────────────────────────────── Vaishnava Agamas
  {
    slug: 'vaishnava-agamas',
    group: 'agamas',
    name: 'Vaishnava Agamas',
    shortName: 'Vaishnava',
    devanagari: 'वैष्णवागम',
    icon: 'sudarshana-chakra',
    epithet: 'Pancharatra and Vaikhanasa: the two streams of Vishnu temple worship',
    metaTitle: 'Vaishnava Agamas: Pancharatra and Vaikhanasa Traditions',
    metaDescription:
      'The Vaishnava Agamas explained: the Pancharatra samhitas, the vyuha doctrine and five forms of God, and the Vaikhanasa tradition followed at Tirumala.',
    facts: [
      { label: 'Deity', value: 'Vishnu (Narayana)' },
      { label: 'Streams', value: 'Pancharatra and Vaikhanasa' },
      { label: 'Pancharatra texts', value: 'Traditionally 108 samhitas' },
      { label: 'Vaikhanasa link', value: 'Krishna Yajurveda ritual' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Vaishnava Agamas are the scriptures of Vishnu worship. They follow two distinct streams, Pancharatra and Vaikhanasa, each with its own texts, priestly lineages and temple procedures. Both describe the consecration of images, daily worship and festivals, and both remain in active use in Vishnu temples, especially in South India.',
          'Each temple follows one stream or the other, and its priests are trained in that stream’s procedures. The two share much, but differ in their texts, their mantras and the details of ritual.',
        ],
      },
      {
        id: 'pancharatra',
        title: 'Pancharatra',
        paragraphs: [
          'The Pancharatra texts are called samhitas, and are traditionally said to number 108, though the lists differ and the surviving texts do not match any one list exactly. Three — the Sattvata, Paushkara and Jayakhya Samhitas — are honoured as the “three gems”. Other well-known samhitas include the Ahirbudhnya Samhita, the Lakshmi Tantra, the Padma Samhita and the Ishvara Samhita.',
          'The samhitas usually take the form of dialogues and cover the same broad subjects as other Agamas: knowledge, yoga, ritual and conduct. The name Pancharatra (“five nights”) is explained in several ways within the tradition, and no single explanation is agreed.',
          'Pancharatra temple worship centres on the consecrated image, and its rites are open to devotees who have received the appropriate initiation. Many Shri Vaishnava temples, including the temple at Srirangam associated with Ramanuja, follow Pancharatra procedures.',
        ],
      },
      {
        id: 'five-forms',
        title: 'Vyuhas and the five forms of God',
        paragraphs: [
          'A central Pancharatra teaching is the vyuha doctrine, in which the supreme Vasudeva manifests as a series of emanations: Sankarshana, Pradyumna and Aniruddha. Together with Vasudeva these make up the four vyuhas, each associated with particular divine qualities and cosmic functions.',
          'Pancharatra also teaches that God is present in five forms. The archa form is the reason the image in the temple is treated as a living presence rather than a symbol.',
        ],
        points: [
          { term: 'Para', text: 'The supreme, transcendent form of God.' },
          { term: 'Vyuha', text: 'The emanations: Vasudeva, Sankarshana, Pradyumna and Aniruddha.' },
          { term: 'Vibhava', text: 'The avataras, such as Rama and Krishna.' },
          { term: 'Antaryamin', text: 'God as the inner controller dwelling in every being.' },
          { term: 'Archa', text: 'God present in the consecrated image, central to temple worship.' },
        ],
      },
      {
        id: 'authority',
        title: 'Defending Pancharatra',
        paragraphs: [
          'The authority of Pancharatra was questioned by some classical thinkers, who doubted that it agreed with the Veda. Yamunacharya, a teacher in the Shri Vaishnava line, defended it in his Agama Pramanya (“the validity of the Agama”), arguing that Pancharatra is a valid scripture in harmony with the Veda. Ramanuja and later Shri Vaishnava teachers carried this position forward.',
        ],
      },
      {
        id: 'vaikhanasa',
        title: 'Vaikhanasa',
        paragraphs: [
          'The Vaikhanasa tradition is traced to the sage Vikhanas, and its principal texts are traditionally attributed to four of his disciples: Atri, Bhrigu, Marichi and Kashyapa. It regards itself as closely tied to Vedic ritual, especially that of the Krishna Yajurveda, and presents temple worship as continuous with Vedic practice. In this view, worship of Vishnu in the temple is a form of the Vedic household rites, and Vedic mantras are used throughout.',
          'Vaikhanasa priests belong to hereditary families, and the tradition is followed at a number of major temples. The best known is the Venkateswara temple at Tirumala, where worship is performed according to Vaikhanasa procedure.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Jayakhya Samhita',
        devanagari: 'जयाख्यसंहिता',
        note: 'One of the three “gems” of Pancharatra, with the Sattvata and Paushkara Samhitas.',
      },
      {
        name: 'Sattvata Samhita',
        devanagari: 'सात्वतसंहिता',
        note: 'One of the three “gems” of Pancharatra; concerned with worship and the vyuhas.',
      },
      {
        name: 'Ahirbudhnya Samhita',
        devanagari: 'अहिर्बुध्न्यसंहिता',
        note: 'Pancharatra samhita known for its teaching on the Sudarshana and on creation.',
      },
      {
        name: 'Lakshmi Tantra',
        devanagari: 'लक्ष्मीतन्त्र',
        note: 'Pancharatra text centred on Lakshmi as the divine power of Vishnu.',
      },
      {
        name: 'Vaikhanasa Smarta Sutra',
        devanagari: 'वैखानसस्मार्तसूत्र',
        note: 'Ritual sutra of the Vaikhanasa tradition, belonging to the Krishna Yajurveda.',
      },
      {
        name: 'Agama Pramanya',
        devanagari: 'आगमप्रामाण्य',
        note: 'Yamunacharya’s defence of the authority of the Pancharatra Agama.',
      },
    ],
    faqs: [
      {
        q: 'What are the two types of Vaishnava Agamas?',
        a: 'The two streams of Vaishnava Agamas are Pancharatra and Vaikhanasa. Each has its own texts, priestly lineages and temple procedures.',
      },
      {
        q: 'Which Agama is followed at Tirumala?',
        a: 'Worship at the Venkateswara temple at Tirumala follows the Vaikhanasa Agama. It is performed by hereditary Vaikhanasa priests.',
      },
      {
        q: 'What are the four vyuhas in Pancharatra?',
        a: 'The four vyuhas are Vasudeva, Sankarshana, Pradyumna and Aniruddha. In Pancharatra teaching they are emanations of the supreme Lord.',
      },
      {
        q: 'What are the five forms of God in Pancharatra?',
        a: 'Pancharatra teaches five forms: para (supreme), vyuha (emanation), vibhava (avatara), antaryamin (inner controller) and archa (the consecrated image). The archa form is central to temple worship.',
      },
    ],
    related: ['agamas', 'shaiva-agamas', 'schools-of-vedanta', 'yajurveda', 'itihasa-puranas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ─────────────────────────────────────────────────────────────── Shakta Tantras
  {
    slug: 'shakta-tantras',
    group: 'agamas',
    name: 'Shakta Tantras',
    shortName: 'Shakta',
    devanagari: 'शाक्ततन्त्र',
    icon: 'yantra',
    epithet: 'Scriptures of worship of the Goddess as Shakti, the power of the divine',
    metaTitle: 'Shakta Tantras: Scriptures of Goddess Worship and Shri Vidya',
    metaDescription:
      'An introduction to the Shakta Tantras: worship of the Goddess through yantra, mantra and puja, the Shri Vidya tradition and the Shri Chakra, and its key texts.',
    facts: [
      { label: 'Deity', value: 'Devi, the Goddess as Shakti' },
      { label: 'Methods', value: 'Yantra, mantra, nyasa, puja' },
      { label: 'Major tradition', value: 'Shri Vidya (Lalita Tripurasundari)' },
      { label: 'Entry', value: 'Diksha from a qualified guru' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Shakta Tantras are scriptures devoted to the worship of the Goddess, Devi, as Shakti: the power through which the divine creates, sustains and dissolves the world. In this view the Goddess is not a subordinate figure but the supreme reality itself.',
          'The word tantra can mean a text, a system or a technique. In this literature it refers to a structured discipline of worship and meditation, often taught within a lineage and passed on through initiation.',
          'The Shakta and Shaiva tantric traditions are closely related. Many Shakta texts are framed as dialogues between Shiva and the Goddess, and the two share much of their ritual vocabulary.',
          'Popular images of Tantra often dwell on a narrow set of unusual rites. In the tradition itself, most of the literature concerns mantra, worship, meditation and the relationship between guru and disciple.',
        ],
      },
      {
        id: 'methods',
        title: 'Methods of worship',
        paragraphs: [
          'Tantric worship uses a set of related methods that together bring the worshipper into relationship with the deity.',
        ],
        points: [
          { term: 'Mantra', text: 'Sacred sound formulas regarded as forms of the deity.' },
          { term: 'Yantra', text: 'Geometric diagrams used as a seat of the deity in worship and meditation.' },
          { term: 'Nyasa', text: 'Placing mantras on parts of the body to sanctify the worshipper.' },
          { term: 'Puja', text: 'Offerings and worship, outward or inwardly visualised.' },
        ],
      },
      {
        id: 'shri-vidya',
        title: 'Shri Vidya and the Shri Chakra',
        paragraphs: [
          'Shri Vidya is one of the most influential Shakta traditions. It centres on the Goddess Lalita Tripurasundari, worshipped through her mantra and through the Shri Chakra (also called Shri Yantra), a diagram of interlocking triangles within circles of petals and a square enclosure.',
          'Traditions often describe two streams. The Kaula stream is associated with outer ritual worship, while the Samaya stream is described as emphasising inner, meditative worship. How these streams are defined and related differs between lineages and commentators.',
        ],
      },
      {
        id: 'texts',
        title: 'Texts and their place',
        paragraphs: [
          'Important Shri Vidya scriptures include the Vamakeshvara Tantra, of which the Nityashodashikarnava forms part, and the Tantraraja Tantra. The Kularnava Tantra is a well-known Kaula text, notable for its teaching on the guru. The Sharada Tilaka of Lakshmana Deshika is a widely used manual of mantra and ritual. How individual texts are classified varies, and some are claimed by more than one tradition.',
          'Several texts central to Shakta devotion are not Tantras. The Lalita Sahasranama, the thousand names of Lalita, comes from the Brahmanda Purana. The Devi Mahatmya, recited widely during Navaratri, is a section of the Markandeya Purana. The Saundarya Lahari, a hymn to the Goddess, is traditionally attributed to Shankara.',
        ],
      },
      {
        id: 'initiation',
        title: 'Initiation and practice',
        paragraphs: [
          'Many tantric practices are not meant to be taken up from books alone. The tradition holds that they require diksha, initiation, from a qualified guru, who gives the mantra and teaches the method. Devotional recitation of hymns such as the Lalita Sahasranama is widely practised without initiation.',
        ],
      },
    ],
    keyTexts: [
      {
        name: 'Vamakeshvara Tantra',
        devanagari: 'वामकेश्वरतन्त्र',
        note: 'Major Shri Vidya scripture; includes the Nityashodashikarnava.',
      },
      {
        name: 'Tantraraja Tantra',
        devanagari: 'तन्त्रराजतन्त्र',
        note: 'Shri Vidya text on the worship of the Nitya goddesses and related rites.',
      },
      {
        name: 'Kularnava Tantra',
        devanagari: 'कुलार्णवतन्त्र',
        note: 'Kaula text known especially for its teaching on the guru and initiation.',
      },
      {
        name: 'Sharada Tilaka',
        devanagari: 'शारदातिलक',
        note: 'Manual of mantra and ritual by Lakshmana Deshika.',
      },
      {
        name: 'Lalita Sahasranama',
        devanagari: 'ललितासहस्रनाम',
        note: 'The thousand names of Lalita, from the Brahmanda Purana.',
      },
      {
        name: 'Devi Mahatmya',
        devanagari: 'देवीमाहात्म्य',
        note: 'Section of the Markandeya Purana; not a Tantra, but central to Shakta worship.',
      },
    ],
    faqs: [
      {
        q: 'What are the Shakta Tantras?',
        a: 'The Shakta Tantras are scriptures on the worship of the Goddess as Shakti, the divine power. They teach worship through mantra, yantra, nyasa and puja, usually within a lineage and through initiation.',
      },
      {
        q: 'What is Shri Vidya?',
        a: 'Shri Vidya is a Shakta tradition centred on the Goddess Lalita Tripurasundari, worshipped through her mantra and the Shri Chakra. Its scriptures include the Vamakeshvara Tantra and the Tantraraja Tantra.',
      },
      {
        q: 'Is the Devi Mahatmya a Tantra?',
        a: 'No. The Devi Mahatmya is a section of the Markandeya Purana, though it is central to Shakta worship and widely recited during Navaratri.',
      },
      {
        q: 'Where does the Lalita Sahasranama come from?',
        a: 'The Lalita Sahasranama comes from the Brahmanda Purana. It lists a thousand names of the Goddess Lalita and is one of the most widely recited Shakta hymns.',
      },
      {
        q: 'Do tantric practices need initiation?',
        a: 'Many tantric practices are traditionally held to require diksha, initiation, from a qualified guru. Devotional recitation of hymns such as the Lalita Sahasranama is widely practised without it.',
      },
    ],
    related: ['agamas', 'shaiva-agamas', 'itihasa-puranas', 'vaishnava-agamas'],
    reviewStatus: 'pending-scholar-review',
  },
];

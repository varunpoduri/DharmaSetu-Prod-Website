/**
 * Upavedas: the "subsidiary Vedas" or applied sciences — Ayurveda,
 * Dhanurveda, Gandharvaveda (with the Natya Shastra) and Sthapatya Veda.
 *
 * Veda assignments follow the notes in data/vedas.ts: the common listing pairs
 * Ayurveda with the Rigveda (the Charaka and Sushruta Samhitas link it with the
 * Atharvaveda), Dhanurveda with the Yajurveda, Gandharvaveda with the Samaveda,
 * and Arthashastra or Sthapatyaveda with the Atharvaveda.
 */
import type { ScriptureTopic } from './types';

export const UPAVEDA_TOPICS: ScriptureTopic[] = [
  // ---------------------------------------------------------------------------
  {
    slug: 'upavedas',
    group: 'upavedas',
    name: 'Upavedas',
    devanagari: 'उपवेद',
    icon: 'kalash',
    epithet: 'The subsidiary Vedas: the applied sciences of health, defence, music and building',
    metaTitle: 'Upavedas: Ayurveda, Dhanurveda, Gandharvaveda and More',
    metaDescription:
      'An introduction to the four Upavedas, the subsidiary Vedas of applied knowledge, and how traditions differ in pairing each one with a Veda.',
    facts: [
      { label: 'Meaning', value: 'Subsidiary or secondary Vedas' },
      { label: 'Number', value: 'Usually four' },
      { label: 'Common list', value: 'Ayurveda, Dhanurveda, Gandharvaveda, Arthashastra or Sthapatya Veda' },
      { label: 'Status', value: 'Applied knowledge linked to the Vedas, not shruti itself' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The word upaveda means a subsidiary or secondary Veda. The Upavedas are bodies of applied knowledge that tradition attaches to the four Vedas: the care of the body, the training of the warrior, the arts of music and performance, and the craft of building or the running of the state.',
          'They are not part of the Vedic samhitas, and they are not counted as shruti, the revealed texts. Their authority comes from being presented as branches that grew out of the Vedas and serve the same ends of a well-ordered life. Each has its own literature, written over many centuries and largely in a technical style.',
        ],
      },
      {
        id: 'the-four',
        title: 'The four Upavedas',
        paragraphs: [
          'Most lists name four Upavedas. Later classifications of Sanskrit learning, such as the Prasthanabheda ascribed to Madhusudana Sarasvati, give the set as Ayurveda, Dhanurveda, Gandharvaveda and Arthashastra. Other lists put Sthapatya Veda, the science of architecture, in the fourth place.',
          'Where Arthashastra is counted, it means the science of statecraft, economics and law, best known through the Arthashastra traditionally ascribed to Kautilya. Where Sthapatya Veda is counted, it covers architecture, sculpture and town planning.',
        ],
        points: [
          { term: 'Ayurveda', text: 'The knowledge of life: health, disease and treatment.' },
          { term: 'Dhanurveda', text: 'The science of archery, arms and warfare.' },
          { term: 'Gandharvaveda', text: 'Music, song and dance, with the theory of performance.' },
          { term: 'Sthapatya Veda or Arthashastra', text: 'Architecture and sculpture in some lists; statecraft and economics in others.' },
        ],
      },
      {
        id: 'veda-assignments',
        title: 'Which Veda each belongs to',
        paragraphs: [
          'Traditions differ on which Veda each Upaveda belongs to, so any single table is a simplification. The common listing pairs Ayurveda with the Rigveda, Dhanurveda with the Yajurveda, Gandharvaveda with the Samaveda, and Arthashastra or Sthapatya Veda with the Atharvaveda.',
          'The main medical texts tell a different story for Ayurveda. The Charaka Samhita and the Sushruta Samhita both connect Ayurveda with the Atharvaveda, which contains many hymns for healing and protection. For the fourth Upaveda, some lists give Arthashastra (statecraft) and others Sthapatya Veda or Shilpa Shastra (architecture and the crafts).',
          'The pairing of music with the Samaveda is the most stable of these links, since the Samaveda is the Veda of chant. The pairing of Dhanurveda with the Yajurveda is also widely repeated, though few early sources explain the reason for it.',
        ],
      },
      {
        id: 'why-they-matter',
        title: 'Why they matter',
        paragraphs: [
          'The Upavedas show that the Vedic tradition did not limit sacred knowledge to ritual and philosophy. Practical skills that keep a community healthy, safe and cultured were given a place within the same framework of learning and dharma.',
          'Several of these sciences are still living traditions. Ayurveda is practised across India and beyond, Indian classical music and dance trace their theory to the works of the Gandharvaveda, and temple builders continue to consult the Vastu and Shilpa Shastras.',
          'Each was traditionally learned from a teacher within a lineage, through practice and apprenticeship as much as through texts. A physician, musician or builder was expected to combine skill with right conduct.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Charaka Samhita', devanagari: 'चरकसंहिता', note: 'Foundational text of Ayurvedic internal medicine.' },
      { name: 'Sushruta Samhita', devanagari: 'सुश्रुतसंहिता', note: 'Foundational text of Ayurvedic surgery.' },
      { name: 'Natya Shastra', devanagari: 'नाट्यशास्त्र', note: 'Attributed to Bharata Muni; the classic treatise on drama, dance and music.' },
      { name: 'Sangita Ratnakara', devanagari: 'सङ्गीतरत्नाकर', note: 'Sharngadeva’s 13th-century treatise on music and dance.' },
      { name: 'Mayamata and Manasara', devanagari: 'मयमत, मानसार', note: 'Classic texts of architecture and sculpture in the South Indian tradition.' },
    ],
    faqs: [
      {
        q: 'What are the four Upavedas?',
        a: 'The four Upavedas are usually given as Ayurveda (medicine), Dhanurveda (archery and warfare), Gandharvaveda (music and dance), and either Arthashastra (statecraft) or Sthapatya Veda (architecture). Lists differ on the fourth.',
      },
      {
        q: 'Is Ayurveda the Upaveda of the Rigveda or the Atharvaveda?',
        a: 'Both views exist. The common listing pairs Ayurveda with the Rigveda, while the Charaka and Sushruta Samhitas themselves connect Ayurveda with the Atharvaveda.',
      },
      {
        q: 'Are the Upavedas part of the Vedas?',
        a: 'No. The Upavedas are subsidiary sciences linked to the Vedas by tradition; they are not part of the Vedic samhitas and are not counted as shruti.',
      },
      {
        q: 'What is the difference between the Upavedas and the Vedangas?',
        a: 'The Vedangas are six auxiliary disciplines, such as phonetics and grammar, needed to recite, understand and use the Vedas correctly. The Upavedas are applied sciences, such as medicine and music, that serve life more broadly.',
      },
    ],
    related: ['ayurveda', 'dhanurveda', 'gandharvaveda', 'sthapatya-veda', 'vedangas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'ayurveda',
    group: 'upavedas',
    name: 'Ayurveda',
    devanagari: 'आयुर्वेद',
    icon: 'kharal',
    epithet: 'The knowledge of life: the traditional Indian science of health and healing',
    metaTitle: 'Ayurveda: Charaka, Sushruta, Doshas and the Eight Branches',
    metaDescription:
      'Ayurveda, the knowledge of life: its classic texts, the three doshas, the eight branches of treatment, Dhanvantari, and daily and seasonal routines.',
    facts: [
      { label: 'Meaning', value: 'Knowledge (veda) of life (ayus)' },
      { label: 'Veda', value: 'Rigveda in the common list; the Charaka and Sushruta Samhitas link it with the Atharvaveda' },
      { label: 'Great three texts', value: 'Charaka Samhita, Sushruta Samhita, Ashtanga Hridaya' },
      { label: 'Deity', value: 'Dhanvantari' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Ayurveda means the knowledge (veda) of life (ayus). It is the traditional Indian science of health, which aims both to preserve the health of the healthy and to relieve the illness of the sick. It treats the body, mind and senses as one living whole.',
          'Tradition traces Ayurveda back to the gods. Dhanvantari, who in the Puranic story rises from the churning of the ocean carrying the pot of amrita, is honoured as the deity of Ayurveda. The Sushruta Samhita presents its teaching as given by Divodasa, king of Kashi, regarded as an embodiment of Dhanvantari.',
          'This page describes the Ayurvedic tradition and is not medical advice.',
        ],
      },
      {
        id: 'great-three',
        title: 'The great three texts',
        paragraphs: [
          'Three classic works are called the Brihat-trayi, the great three. Their dates are debated; most scholars place the first two, in the forms we have them, around the turn of the Common Era and the early centuries CE, and the third later in the first millennium CE. Traditional accounts place their origins much earlier.',
          'The Charaka Samhita is the foundational text of internal medicine. It is a revision by Charaka of an earlier work by Agnivesha, a student of the sage Atreya, and was later completed by Dridhabala. The Sushruta Samhita, taught by Sushruta, is best known for surgery and describes many instruments and operations. The Ashtanga Hridaya of Vagbhata brings the teaching of both into a compact verse summary.',
          'The Charaka Samhita is arranged in eight sections (sthanas) and 120 chapters. Besides medicine, it discusses logic, the training and conduct of the physician, and the place of health in the aims of life.',
        ],
      },
      {
        id: 'doshas-dhatus-agni',
        title: 'Doshas, dhatus and agni',
        paragraphs: [
          'Ayurvedic physiology rests on the three doshas: vata, linked with movement; pitta, linked with heat and transformation; and kapha, linked with structure and cohesion. Health is understood as their balance, and disease as their disturbance. The doshas are themselves described in terms of the five elements: vata from air and space, pitta mainly from fire, and kapha from water and earth.',
          'The body is described as built from seven dhatus, or tissues: rasa (nutrient fluid), rakta (blood), mamsa (muscle), meda (fat), asthi (bone), majja (marrow) and shukra (reproductive tissue). Agni, the digestive and metabolic fire, transforms food into these tissues, and its strength is treated as central to health.',
          'Treatment aims to restore balance through diet, daily conduct, medicines prepared mostly from plants, and purification therapies, of which panchakarma is the best known.',
        ],
      },
      {
        id: 'eight-branches',
        title: 'The eight branches',
        paragraphs: [
          'Ayurveda is often called Ashtanga Ayurveda, the science of eight limbs, because its classic texts divide medicine into eight branches.',
        ],
        points: [
          { term: 'Kaya chikitsa', text: 'Internal medicine.' },
          { term: 'Kaumara bhritya (Bala)', text: 'Care of children (paediatrics).' },
          { term: 'Graha chikitsa (Bhuta vidya)', text: 'Treatment of afflictions of the mind attributed to unseen influences; often compared with psychiatry.' },
          { term: 'Shalakya tantra', text: 'Diseases above the collarbone: eye, ear, nose, throat and head.' },
          { term: 'Shalya tantra', text: 'Surgery.' },
          { term: 'Agada tantra', text: 'Toxicology: poisons and their remedies.' },
          { term: 'Rasayana', text: 'Rejuvenation and the support of long life.' },
          { term: 'Vajikarana', text: 'Reproductive health and virility.' },
        ],
      },
      {
        id: 'daily-and-seasonal-routine',
        title: 'Daily and seasonal routine',
        paragraphs: [
          'Prevention has a large place in Ayurveda. Dinacharya, the daily routine, sets out habits such as rising early, cleaning the teeth and tongue, exercise, bathing and regular meals. Ritucharya, the seasonal routine, adjusts food and conduct to the changing seasons.',
          'The texts also stress sound sleep, moderation in food and conduct, and right living (sadvritta) as part of health, so that medicine is joined to ethics and daily discipline.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Charaka Samhita', devanagari: 'चरकसंहिता', note: 'Charaka’s revision of Agnivesha’s work, completed by Dridhabala; internal medicine.' },
      { name: 'Sushruta Samhita', devanagari: 'सुश्रुतसंहिता', note: 'Attributed to Sushruta; the classic text of surgery.' },
      { name: 'Ashtanga Hridaya', devanagari: 'अष्टाङ्गहृदय', note: 'By Vagbhata; a verse synthesis of the eight branches.' },
    ],
    faqs: [
      {
        q: 'What does the word Ayurveda mean?',
        a: 'Ayurveda means the knowledge (veda) of life (ayus). It is the traditional Indian science of health and healing.',
      },
      {
        q: 'What are the three doshas in Ayurveda?',
        a: 'The three doshas are vata, pitta and kapha. Ayurveda understands health as their balance and disease as their disturbance.',
      },
      {
        q: 'What are the eight branches of Ayurveda?',
        a: 'They are kaya chikitsa (internal medicine), kaumara bhritya (care of children), graha chikitsa (afflictions of the mind), shalakya tantra (diseases of the head and senses), shalya tantra (surgery), agada tantra (toxicology), rasayana (rejuvenation) and vajikarana (reproductive health).',
      },
      {
        q: 'Who is the god of Ayurveda?',
        a: 'Dhanvantari is honoured as the deity of Ayurveda. In the Puranic story he rises from the churning of the ocean holding the pot of amrita.',
      },
      {
        q: 'Which Veda is Ayurveda connected with?',
        a: 'The common listing makes Ayurveda the Upaveda of the Rigveda. The Charaka and Sushruta Samhitas themselves connect it with the Atharvaveda.',
      },
    ],
    related: ['upavedas', 'atharvaveda', 'rigveda', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'dhanurveda',
    group: 'upavedas',
    name: 'Dhanurveda',
    devanagari: 'धनुर्वेद',
    icon: 'bow-arrow',
    epithet: 'The science of archery, arms and the discipline of the warrior',
    metaTitle: 'Dhanurveda: The Vedic Science of Archery and Warfare',
    metaDescription:
      'Dhanurveda, the Upaveda of archery and warfare linked with the Yajurveda: its surviving texts, training, classes of weapons and the warrior’s dharma.',
    facts: [
      { label: 'Meaning', value: 'Knowledge of the bow (dhanus)' },
      { label: 'Veda', value: 'Usually linked with the Yajurveda' },
      { label: 'Subject', value: 'Archery, weapons, training and warfare' },
      { label: 'Exemplars', value: 'Drona and Arjuna in the Mahabharata' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Dhanurveda means the knowledge of the bow. It is the Upaveda of archery and, more broadly, of arms and warfare, and it is usually linked with the Yajurveda. The bow gives the science its name because it was the most honoured weapon of the classical warrior.',
          'Dhanurveda appears in the standard lists of the Upavedas and of the branches of learning. Its subject covers the choice and care of weapons, the training of the body and eye, the stances of the archer, and the ethics of combat.',
        ],
      },
      {
        id: 'texts',
        title: 'Texts that survive',
        paragraphs: [
          'Little early literature on Dhanurveda survives. Most of what we have comes from later sources. The Agni Purana contains chapters on archery and arms, and texts titled Dhanurveda are known from medieval compilations, among them one ascribed to the sage Vasishtha, which scholars generally regard as late.',
          'The epics are also an important source. The Mahabharata and the Ramayana describe weapons, training and battle in detail, and they shaped how later tradition imagined the science.',
        ],
      },
      {
        id: 'training-and-weapons',
        title: 'Training and weapons',
        paragraphs: [
          'Training began with posture, grip and concentration before moving to moving targets, chariot fighting and other arms. One classification found in this literature, though not applied the same way in every source, sorts weapons by how they are used.',
        ],
        points: [
          { term: 'Mukta', text: 'Released weapons, such as arrows and thrown missiles.' },
          { term: 'Amukta', text: 'Held weapons, such as the sword.' },
          { term: 'Muktamukta', text: 'Weapons that can be both held and released.' },
        ],
      },
      {
        id: 'warrior-dharma',
        title: 'The warrior’s dharma',
        paragraphs: [
          'Dhanurveda was never only technique. It was taught within the framework of kshatriya dharma, the duty of the warrior to protect the people and fight justly. The epics set out rules of fair combat, such as not striking an unarmed or fleeing opponent, even while showing how often those rules were strained in war.',
          'In the Mahabharata, Drona is the great teacher of arms to the Kuru princes, and Arjuna is his finest student. The story of Arjuna seeing only the eye of the target bird, when the other students saw the tree and the branches, is often told as a picture of the single-minded focus this training demanded.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Agni Purana', devanagari: 'अग्निपुराण', note: 'Contains chapters on archery, weapons and warfare.' },
      { name: 'Mahabharata', devanagari: 'महाभारत', note: 'Describes Drona’s teaching of arms and the battles of the Kurukshetra war.' },
      { name: 'Dhanurveda texts', devanagari: 'धनुर्वेद', note: 'Works under this title, such as one ascribed to Vasishtha, known from later compilations.' },
    ],
    faqs: [
      {
        q: 'What is Dhanurveda?',
        a: 'Dhanurveda is the traditional Indian science of archery and warfare. It is one of the Upavedas and is usually linked with the Yajurveda.',
      },
      {
        q: 'Which Veda is Dhanurveda connected with?',
        a: 'Dhanurveda is usually listed as the Upaveda of the Yajurveda.',
      },
      {
        q: 'Are there ancient texts of Dhanurveda?',
        a: 'Few early texts survive. Most material comes from later sources such as the Agni Purana, medieval works titled Dhanurveda, and the descriptions of training and battle in the epics.',
      },
      {
        q: 'Who taught archery in the Mahabharata?',
        a: 'Drona taught arms to the Kaurava and Pandava princes, and Arjuna became his most accomplished student in archery.',
      },
    ],
    related: ['upavedas', 'yajurveda', 'itihasa-puranas', 'bhagavad-gita'],
    reviewStatus: 'pending-scholar-review',
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'gandharvaveda',
    group: 'upavedas',
    name: 'Gandharvaveda',
    devanagari: 'गान्धर्ववेद',
    icon: 'veena',
    epithet: 'The science of music and dance, rooted in the chant of the Samaveda',
    metaTitle: 'Gandharvaveda: The Vedic Science of Music and Dance',
    metaDescription:
      'Gandharvaveda, the Upaveda of the Samaveda: song, instrument and dance, the seven svaras, and the classic treatises of Indian music from Bharata on.',
    facts: [
      { label: 'Meaning', value: 'Knowledge of the Gandharvas, the celestial musicians' },
      { label: 'Veda', value: 'Samaveda' },
      { label: 'Sangita', value: 'Song, instrumental music and dance' },
      { label: 'Key texts', value: 'Natya Shastra, Brihaddeshi, Sangita Ratnakara' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Gandharvaveda is the Upaveda of music and dance. It takes its name from the Gandharvas, the celestial musicians of Indian tradition, and it is consistently linked with the Samaveda, the Veda of chant.',
          'Tradition sees the sung verses of the Samaveda as a root of Indian music. The Samavedic singers set Rigvedic verses to melodies with a defined range of tones, and later music theory looked back to this chant as its sacred source.',
        ],
      },
      {
        id: 'sangita',
        title: 'What sangita includes',
        paragraphs: [
          'In classical theory, sangita is wider than the English word music. The Sangita Ratnakara defines it as the union of three arts.',
        ],
        points: [
          { term: 'Gita', text: 'Vocal music, or song.' },
          { term: 'Vadya', text: 'Instrumental music.' },
          { term: 'Nritta', text: 'Dance.' },
        ],
      },
      {
        id: 'svaras',
        title: 'The seven svaras',
        paragraphs: [
          'Indian music is built on seven svaras, or notes: shadja, rishabha, gandhara, madhyama, panchama, dhaivata and nishada. They are sung in short form as sa, re (or ri), ga, ma, pa, dha and ni.',
          'The Natya Shastra also classifies instruments into four kinds: tata (stringed), sushira (wind), avanaddha (covered with skin, such as drums) and ghana (solid, such as cymbals and bells). This fourfold scheme is still used in Indian musicology.',
          'Bharata describes scales in terms of gramas, or parent scales, such as the shadja grama and the madhyama grama, and of jatis, melodic types often seen as forerunners of the later raga.',
        ],
      },
      {
        id: 'treatises',
        title: 'The great treatises',
        paragraphs: [
          'The Natya Shastra, attributed to Bharata Muni, is the earliest major surviving treatise. Several of its chapters deal with music, including notes, scales and instruments, as part of its theory of drama.',
          'The Brihaddeshi of Matanga, usually placed in the second half of the first millennium CE, is commonly said to be the first text to use and define raga as a technical term. The Sangita Ratnakara of Sharngadeva, written in the 13th century, gathered the theory of its time into a comprehensive work that later writers in both North and South India treated as a standard reference.',
        ],
      },
      {
        id: 'living-traditions',
        title: 'Living traditions',
        paragraphs: [
          'Two ideas organise this music. Raga is a melodic framework defined by its notes, characteristic phrases and mood. Tala is a cycle of beats that gives the rhythmic frame.',
          'In later centuries Indian art music developed into two great systems: Hindustani music in the north and Carnatic music in the south. Both build on the svaras, ragas and talas described in the older treatises, while differing in style, repertoire and theory.',
          'Music in this tradition is also a spiritual practice. Nada, sacred sound, is treated as a path to the divine, and devotional song has a central place in temple worship and in the bhakti movements.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Natya Shastra', devanagari: 'नाट्यशास्त्र', note: 'Attributed to Bharata Muni; drama, dance and music, including the fourfold classes of instruments.' },
      { name: 'Brihaddeshi', devanagari: 'बृहद्देशी', note: 'By Matanga; commonly cited as the first text to define raga.' },
      { name: 'Sangita Ratnakara', devanagari: 'सङ्गीतरत्नाकर', note: 'By Sharngadeva, 13th century; a standard work on music and dance.' },
    ],
    faqs: [
      {
        q: 'What is Gandharvaveda?',
        a: 'Gandharvaveda is the traditional Indian science of music and dance. It is the Upaveda of the Samaveda.',
      },
      {
        q: 'Why is the Samaveda linked with Indian music?',
        a: 'The Samaveda consists of verses set to melodies for chanting in ritual. Tradition regards this sung chant as a root of Indian music.',
      },
      {
        q: 'What are the seven svaras?',
        a: 'The seven svaras are shadja, rishabha, gandhara, madhyama, panchama, dhaivata and nishada, sung as sa, re, ga, ma, pa, dha and ni.',
      },
      {
        q: 'Which text first defined raga?',
        a: 'The Brihaddeshi of Matanga is commonly cited as the first text to use and define raga as a technical term.',
      },
    ],
    related: ['upavedas', 'natya-shastra', 'samaveda', 'shiksha'],
    reviewStatus: 'pending-scholar-review',
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'natya-shastra',
    group: 'upavedas',
    name: 'Natya Shastra',
    shortName: 'Natya Shastra',
    devanagari: 'नाट्यशास्त्र',
    icon: 'mudra',
    epithet: 'Bharata’s treatise on drama, dance and music, called the fifth Veda',
    metaTitle: 'Natya Shastra: Bharata’s Treatise on Drama, Rasa and Dance',
    metaDescription:
      'The Natya Shastra of Bharata Muni: the fifth Veda of drama, its origin story, the theory of rasa and bhava, the four abhinayas and its influence on dance.',
    facts: [
      { label: 'Attributed to', value: 'Bharata Muni' },
      { label: 'Chapters', value: 'About 36 in common recensions' },
      { label: 'Subject', value: 'Drama, dance, music and aesthetics' },
      { label: 'Date', value: 'Usually placed between about 200 BCE and 200 CE; traditional dating is earlier' },
    ],
    verse: {
      devanagari: 'विभावानुभावव्यभिचारिसंयोगाद्रसनिष्पत्तिः',
      roman: 'vibhāvānubhāvavyabhicārisaṃyogād rasaniṣpattiḥ',
      meaning:
        'Rasa arises from the combination of the determinants (vibhava), the consequent expressions (anubhava) and the transitory states (vyabhicari bhava).',
      reference: 'Natya Shastra, chapter 6 (the rasa sutra)',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Natya Shastra is the classic Sanskrit treatise on the performing arts. It is attributed to the sage Bharata Muni and covers drama, dance, music, acting, costume, stagecraft and even the design of the playhouse. It has about 36 chapters in the common recensions; some manuscripts have 37.',
          'Most scholars place the text between roughly 200 BCE and 200 CE, and many think it grew over time before reaching its present form. Traditional accounts place it much earlier.',
        ],
      },
      {
        id: 'fifth-veda',
        title: 'The fifth Veda',
        paragraphs: [
          'The Natya Shastra opens with its own origin story. The gods asked Brahma for a pastime that could be both seen and heard and that would be open to everyone, since not all people could study the Vedas. Brahma then created the Natyaveda, the Veda of drama, as a fifth Veda.',
          'To make it, Brahma drew one element from each of the four Vedas: recitation (pathya) from the Rigveda, song (gita) from the Samaveda, acting (abhinaya) from the Yajurveda, and rasa, aesthetic feeling, from the Atharvaveda. He gave the art to Bharata, who staged it with his sons.',
          'According to the same account, the first performance showed the victory of the gods over the asuras. The asuras, offended, disrupted it, and Brahma had a playhouse built to protect the performers. The story explains why the text gives so much attention to the theatre building and to rites before a play.',
        ],
      },
      {
        id: 'contents',
        title: 'What the text covers',
        paragraphs: [
          'The Natya Shastra is a practical manual as much as a work of theory. It describes three shapes of playhouse (rectangular, square and triangular), the preliminary rites before a performance, the hand gestures, gaits and movements of the actor, speech, metre and dialects, costume and make-up, and music.',
          'It also classifies plays into ten types, among them the nataka, drawn from famous stories, and the prakarana, with an invented plot. Later dramatic theory, such as the Dasharupaka of Dhananjaya, built on this classification.',
        ],
      },
      {
        id: 'rasa-and-bhava',
        title: 'Rasa and bhava',
        paragraphs: [
          'The heart of the Natya Shastra is the theory of rasa, the aesthetic experience a performance awakens in the audience. Rasa arises when a stable emotion (sthayi bhava) is brought out by its causes, its outward signs and passing feelings, as the rasa sutra quoted above states. The text lists eight stable emotions, thirty-three transitory states and eight involuntary physical responses.',
          'The text names eight rasas. A ninth, shanta (peace), was added in later tradition; Abhinavagupta and others discussed and defended it, though not every theorist accepted it.',
        ],
        points: [
          { term: 'Shringara', text: 'The erotic or romantic.' },
          { term: 'Hasya', text: 'The comic.' },
          { term: 'Karuna', text: 'The compassionate or sorrowful.' },
          { term: 'Raudra', text: 'The furious.' },
          { term: 'Vira', text: 'The heroic.' },
          { term: 'Bhayanaka', text: 'The fearful.' },
          { term: 'Bibhatsa', text: 'The disgusting or repellent.' },
          { term: 'Adbhuta', text: 'The marvellous.' },
        ],
      },
      {
        id: 'four-abhinayas',
        title: 'The four abhinayas',
        paragraphs: [
          'Abhinaya, the art of carrying meaning to the audience, is described as fourfold. Angika is expression through the body, including gestures of the hands, face and limbs. Vachika is expression through speech and song. Aharya is costume, make-up and ornament. Sattvika is the display of inner states through responses such as tears, trembling or a change of colour.',
        ],
      },
      {
        id: 'commentary-and-influence',
        title: 'Commentary and influence',
        paragraphs: [
          'The most important surviving commentary is the Abhinavabharati of Abhinavagupta, the Kashmiri philosopher of around the 10th and 11th centuries. He reviewed earlier interpretations of rasa and gave the theory a deep philosophical grounding that shaped all later Indian aesthetics.',
          'The Natya Shastra remains a reference point for Indian classical dance and theatre. Bharatanatyam, Kathakali, Odissi and the Sanskrit theatre of Kerala, Kudiyattam, all draw on its vocabulary of gesture, expression and rasa, even as each has its own regional history.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Natya Shastra', devanagari: 'नाट्यशास्त्र', note: 'Attributed to Bharata Muni; about 36 chapters on drama, dance and music.' },
      { name: 'Abhinavabharati', devanagari: 'अभिनवभारती', note: 'Abhinavagupta’s commentary, around the 10th–11th centuries; the classic exposition of rasa.' },
      { name: 'Sangita Ratnakara', devanagari: 'सङ्गीतरत्नाकर', note: 'Sharngadeva’s 13th-century work, which carried forward the theory of music and dance.' },
    ],
    faqs: [
      {
        q: 'Who wrote the Natya Shastra?',
        a: 'The Natya Shastra is attributed to the sage Bharata Muni. Many scholars think the text grew over time before reaching its present form.',
      },
      {
        q: 'Why is the Natya Shastra called the fifth Veda?',
        a: 'In its origin story, Brahma created drama as a fifth Veda, the Natyaveda, open to all people. He drew recitation from the Rigveda, song from the Samaveda, acting from the Yajurveda and rasa from the Atharvaveda.',
      },
      {
        q: 'How many rasas are there in the Natya Shastra?',
        a: 'The Natya Shastra names eight rasas. A ninth, shanta (peace), was added in later tradition and discussed by Abhinavagupta and others.',
      },
      {
        q: 'What are the four types of abhinaya?',
        a: 'The four abhinayas are angika (body and gesture), vachika (speech and song), aharya (costume and make-up) and sattvika (the display of inner states).',
      },
      {
        q: 'When was the Natya Shastra written?',
        a: 'Most scholars date it to between about 200 BCE and 200 CE, though the exact date is uncertain. Traditional accounts place it earlier.',
      },
    ],
    related: ['gandharvaveda', 'upavedas', 'samaveda', 'shaiva-agamas'],
    reviewStatus: 'pending-scholar-review',
  },

  // ---------------------------------------------------------------------------
  {
    slug: 'sthapatya-veda',
    group: 'upavedas',
    name: 'Sthapatya Veda',
    shortName: 'Sthapatya',
    devanagari: 'स्थापत्यवेद',
    icon: 'temple',
    epithet: 'The science of architecture, sculpture and sacred space',
    metaTitle: 'Sthapatya Veda: Vastu, Shilpa Shastra and Temple Architecture',
    metaDescription:
      'Sthapatya Veda, the traditional science of architecture: Vastu and Shilpa Shastras, the vastu-purusha-mandala, and the Nagara, Dravida and Vesara styles.',
    facts: [
      { label: 'Meaning', value: 'Knowledge of building and establishing (sthapatya)' },
      { label: 'Veda', value: 'Linked with the Atharvaveda in some lists; others give Arthashastra as its fourth Upaveda' },
      { label: 'Literature', value: 'Vastu Shastras and Shilpa Shastras' },
      { label: 'Temple styles', value: 'Nagara, Dravida, Vesara' },
    ],
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'Sthapatya Veda is the traditional science of architecture, sculpture and the planning of towns and villages. A sthapati is a master builder, and the science covers everything from choosing and preparing a site to measuring, building and consecrating a structure.',
          'Some lists name Sthapatya Veda as the Upaveda of the Atharvaveda. Others give Arthashastra, the science of statecraft, in that place, so its status as one of the four Upavedas depends on the list.',
          'Tradition honours two divine architects: Vishvakarma, the builder of the gods, and Maya, the builder of the asuras, whose name the Mayamata carries. Builders’ guilds and families long traced their skills to them.',
        ],
      },
      {
        id: 'vastu-and-shilpa',
        title: 'Vastu and Shilpa Shastras',
        paragraphs: [
          'The literature of this science falls into two broad families. The Vastu Shastras deal with sites, buildings and settlements, and the Shilpa Shastras with the crafts, especially the making of images and ornament. In practice the two overlap.',
          'Important texts include the Mayamata and the Manasara, central to the South Indian tradition, and the Samarangana Sutradhara, attributed to King Bhoja of the Paramara dynasty. The Vishvakarma Prakasha, named after Vishvakarma, the divine architect, is another work in this line. The Brihat Samhita of Varahamihira and several Agamas and Puranas also contain chapters on building and image-making.',
        ],
      },
      {
        id: 'vastu-purusha-mandala',
        title: 'The vastu-purusha-mandala',
        paragraphs: [
          'At the centre of Vastu thought is the vastu-purusha-mandala, a square diagram laid over the site. It represents a cosmic being, the Vastu Purusha, lying within the square, with deities assigned to its parts and Brahma at the centre.',
          'The square is divided into a grid, most often of 64 or 81 smaller squares. The plan of a temple or house is set out on this grid, so that the building is understood as a model of the ordered cosmos.',
          'Before building, the texts prescribe testing the soil, choosing the site and fixing the cardinal directions, since the orientation of a building to east and west is treated as essential.',
        ],
      },
      {
        id: 'temple-styles',
        title: 'Temple styles',
        paragraphs: [
          'The texts and the surviving temples recognise three broad styles.',
        ],
        points: [
          { term: 'Nagara', text: 'The northern style, with a curved tower (shikhara) rising over the sanctum.' },
          { term: 'Dravida', text: 'The southern style, with a stepped, pyramidal tower (vimana) and, in later temples, great gateway towers (gopuras).' },
          { term: 'Vesara', text: 'A mixed style that combines features of the other two, associated especially with the Deccan.' },
        ],
      },
      {
        id: 'vedic-roots',
        title: 'Vedic roots',
        paragraphs: [
          'An early root of Indian sacred architecture lies in the Shulba Sutras, part of the Kalpa literature attached to the Vedas. They give exact geometric rules for constructing the fire altars of Vedic ritual, including methods for making squares, transforming one shape into another of equal area, and the relation between the sides and diagonal of a rectangle.',
          'The idea that a sacred structure must be laid out by precise measure and in harmony with the cosmos carries through from these altars to the temple builders of later centuries.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Mayamata', devanagari: 'मयमत', note: 'A major Vastu text of the South Indian tradition, on buildings, towns and images.' },
      { name: 'Manasara', devanagari: 'मानसार', note: 'A comprehensive Shilpa text on architecture and sculpture.' },
      { name: 'Samarangana Sutradhara', devanagari: 'समराङ्गणसूत्रधार', note: 'Attributed to King Bhoja; architecture, town planning and mechanical devices.' },
      { name: 'Vishvakarma Prakasha', devanagari: 'विश्वकर्मप्रकाश', note: 'A Vastu work named after Vishvakarma, the divine architect.' },
      { name: 'Shulba Sutras', devanagari: 'शुल्बसूत्र', note: 'Part of the Kalpa literature; geometry for building Vedic fire altars.' },
    ],
    faqs: [
      {
        q: 'What is Sthapatya Veda?',
        a: 'Sthapatya Veda is the traditional Indian science of architecture, sculpture and town planning. Some lists count it as the Upaveda of the Atharvaveda.',
      },
      {
        q: 'What is the difference between Vastu Shastra and Shilpa Shastra?',
        a: 'Vastu Shastra deals mainly with sites, buildings and settlements, while Shilpa Shastra deals with the crafts, especially sculpture and image-making. The two traditions overlap.',
      },
      {
        q: 'What is the vastu-purusha-mandala?',
        a: 'It is a square diagram, usually divided into 64 or 81 smaller squares, that represents a cosmic being lying over the site with Brahma at the centre. Temples and houses are planned on this grid.',
      },
      {
        q: 'What are the three styles of Hindu temple architecture?',
        a: 'The three styles are Nagara (northern), Dravida (southern) and Vesara (a mixed style associated with the Deccan).',
      },
    ],
    related: ['upavedas', 'kalpa', 'atharvaveda', 'agamas'],
    reviewStatus: 'pending-scholar-review',
  },
];

/**
 * Vedanta group: the overview, the Upanishads as a body of texts, the Brahma
 * Sutras, the Bhagavad Gita and the schools of Vedanta. The thirteen principal
 * Upanishads have their own pages (upanishads-1.ts, upanishads-2.ts).
 */
import type { ScriptureTopic } from './types';

export const VEDANTA_TOPICS: ScriptureTopic[] = [
  {
    slug: 'vedanta',
    group: 'vedanta',
    name: 'Vedanta',
    devanagari: 'वेदान्त',
    icon: 'diya',
    epithet: 'The end and culmination of the Veda, read through the Upanishads, the Brahma Sutras and the Bhagavad Gita',
    metaTitle: 'Vedanta: Meaning, the Prasthana Traya and Key Concepts',
    metaDescription:
      'What Vedanta means, why it is called Uttara Mimamsa, the three sources of the prasthana traya, and its key ideas: Brahman, atman, maya and moksha.',
    facts: [
      { label: 'Meaning', value: 'Veda + anta: the end or culmination of the Veda' },
      { label: 'Also called', value: 'Uttara Mimamsa, the later inquiry' },
      { label: 'Sources', value: 'Upanishads, Brahma Sutras, Bhagavad Gita' },
      { label: 'Main theme', value: 'Brahman, the self and liberation' },
    ],
    sections: [
      {
        id: 'meaning',
        title: 'What the word means',
        paragraphs: [
          'Vedanta joins two words, veda and anta, “end”. It is the end of the Veda in two senses. The Upanishads, on which it rests, come at the close of each Vedic layer of texts, and they are held to give the Veda’s final and highest teaching. The word itself already appears in the Upanishads, for example in the Mundaka and the Shvetashvatara.',
          'Vedanta is one of the six classical darshanas, the systems of thought that accept the authority of the Veda. It is also called Uttara Mimamsa, the “later inquiry”. Purva Mimamsa, the “earlier inquiry”, studies the ritual portion of the Veda and the nature of dharma; Uttara Mimamsa studies the knowledge portion and the nature of Brahman.',
        ],
      },
      {
        id: 'prasthana-traya',
        title: 'The three starting points',
        paragraphs: [
          'Vedanta draws on three bodies of text known together as the prasthana traya, the “three starting points”. Each stands for a different kind of authority.',
          'A teacher who founded or systematised a school of Vedanta was expected to show that his view agreed with all three. Most of the great acharyas wrote commentaries on the principal Upanishads, the Brahma Sutras and the Gita, or their followers did so in their name. These commentaries are the main way the schools still argue with one another.',
        ],
        points: [
          { term: 'Upanishads', text: 'Shruti prasthana: revealed scripture, the closing teachings of the Vedas.' },
          { term: 'Brahma Sutras', text: 'Nyaya prasthana: the reasoned summary that arranges the Upanishadic teaching and answers objections.' },
          { term: 'Bhagavad Gita', text: 'Smriti prasthana: remembered tradition, the teaching of Krishna to Arjuna in the Mahabharata.' },
        ],
      },
      {
        id: 'key-concepts',
        title: 'Key concepts',
        paragraphs: [
          'Brahman is the word for the ultimate reality, the source from which the world arises, by which it is sustained and into which it returns. Atman is the self, the conscious subject in each living being. Every school of Vedanta asks how these two are related, and the answers differ.',
          'Maya and avidya are understood differently across the schools. In Advaita, avidya is the ignorance that hides the self’s identity with Brahman, and maya is the power by which the one reality appears as many. Theistic schools such as Vishishtadvaita and Dvaita treat the world as real, and use maya mainly for the power of God or for the bondage that God removes.',
          'Moksha is liberation from samsara, the cycle of birth and death. Some schools hold that it comes chiefly through knowledge, others through devotion and grace, and most give a place to both. The Brihadaranyaka Upanishad names three steps of study that all schools use: hearing the teaching (shravana), reflecting on it (manana) and deep contemplation (nididhyasana).',
        ],
      },
      {
        id: 'schools',
        title: 'One source, many schools',
        paragraphs: [
          'Because the Upanishads speak both of oneness and of difference, readers drew different conclusions from the same texts. This gave rise to several schools, among them Advaita, Vishishtadvaita, Dvaita, Dvaitadvaita, Shuddhadvaita and Achintya Bhedabheda.',
          'They share a great deal: the authority of the Veda, the reality of Brahman as the source of all, and the goal of liberation. They differ on how the individual soul, the world and God are related. The schools of Vedanta page sets out each view in its own terms.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Principal Upanishads', devanagari: 'उपनिषद्', note: 'Shruti prasthana; the closing teachings of the four Vedas.' },
      { name: 'Brahma Sutras', devanagari: 'ब्रह्मसूत्र', note: 'Nyaya prasthana; attributed to Badarayana, a concise summary of Upanishadic teaching.' },
      { name: 'Bhagavad Gita', devanagari: 'भगवद्गीता', note: 'Smriti prasthana; 700 verses within the Bhishma Parva of the Mahabharata.' },
      { name: 'Brahma Sutra Bhashya of Shankara', devanagari: 'ब्रह्मसूत्रभाष्य', note: 'The foundational Advaita commentary on the Brahma Sutras.' },
      { name: 'Shri Bhashya of Ramanuja', devanagari: 'श्रीभाष्य', note: 'The foundational Vishishtadvaita commentary on the Brahma Sutras.' },
    ],
    faqs: [
      {
        q: 'What does Vedanta mean?',
        a: 'Vedanta means “the end of the Veda”. It refers both to the Upanishads, which come at the close of the Vedic texts, and to the philosophy built on them, which is held to be the culmination of Vedic teaching.',
      },
      {
        q: 'What is the prasthana traya?',
        a: 'The prasthana traya is the threefold foundation of Vedanta: the Upanishads (revealed scripture), the Brahma Sutras (reasoned summary) and the Bhagavad Gita (remembered tradition). Founders of Vedanta schools were expected to show that their teaching agreed with all three.',
      },
      {
        q: 'Why is Vedanta called Uttara Mimamsa?',
        a: 'Vedanta is called Uttara Mimamsa, the “later inquiry”, because it examines the later, knowledge-centred portion of the Veda. Purva Mimamsa, the “earlier inquiry”, examines the ritual portion.',
      },
      {
        q: 'Is Vedanta the same as Advaita?',
        a: 'No. Advaita is one school of Vedanta. Vishishtadvaita, Dvaita, Dvaitadvaita, Shuddhadvaita and Achintya Bhedabheda are also schools of Vedanta, all based on the same three source texts.',
      },
    ],
    related: ['upanishads', 'brahma-sutras', 'bhagavad-gita', 'schools-of-vedanta', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },

  {
    slug: 'upanishads',
    group: 'vedanta',
    name: 'The Upanishads',
    shortName: 'Upanishads',
    devanagari: 'उपनिषद्',
    icon: 'guru',
    epithet: 'The closing teachings of the Vedas, on Brahman, the self and liberation',
    metaTitle: 'The Upanishads: Meaning, the Principal 13 and the Mahavakyas',
    metaDescription:
      'An introduction to the Upanishads: what the word means, their place in the Vedas, the principal thirteen with their Vedas, the mahavakyas and key dialogues.',
    facts: [
      { label: 'Place in the Veda', value: 'The final layer, after Samhita, Brahmana and Aranyaka' },
      { label: 'Traditional count', value: '108 in the Muktika Upanishad list' },
      { label: 'Principal', value: '10 commented on by Shankara; usually 13 in all' },
      { label: 'Status', value: 'Shruti, revealed scripture' },
    ],
    verse: {
      devanagari: 'असतो मा सद्गमय । तमसो मा ज्योतिर्गमय । मृत्योर्माऽमृतं गमय ॥',
      roman: 'asato ma sad gamaya, tamaso ma jyotir gamaya, mrityor ma amritam gamaya',
      meaning: 'Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to immortality.',
      reference: 'Brihadaranyaka Upanishad 1.3.28',
    },
    sections: [
      {
        id: 'meaning',
        title: 'What the word means',
        paragraphs: [
          'The word upanishad is commonly explained as upa (near), ni (down) and sad (to sit): sitting down near a teacher to receive a teaching. It also came to mean a hidden or secret teaching. Shankara, in his commentaries, explains it differently, taking the root sad in the sense of loosening or destroying, so that upanishad is the knowledge that destroys ignorance. Both readings are found in the tradition.',
        ],
      },
      {
        id: 'place-in-the-veda',
        title: 'Place in the Veda',
        paragraphs: [
          'Each Veda is handed down in layers: the Samhita of hymns and formulas, the Brahmanas on ritual, the Aranyakas or “forest texts”, and the Upanishads. The Upanishads come last, and they turn from the outer ritual to the inner meaning: the self, Brahman and liberation. For this reason they are called Vedanta, the end of the Veda.',
          'The tradition regards them as shruti, revealed and without human author. Modern scholars usually date the oldest, such as the Brihadaranyaka and the Chandogya, to the first millennium BCE and see many others as later; traditional accounts do not date them in this way.',
          'Some are in prose, some in verse and some mix the two. A few are very short, such as the Isha, which forms the last chapter of the Vajasaneyi Samhita, while the Brihadaranyaka and the Chandogya run to many chapters.',
        ],
      },
      {
        id: 'principal-upanishads',
        title: 'The principal Upanishads',
        paragraphs: [
          'The Muktika Upanishad gives a traditional list of 108 Upanishads, and many more texts bear the name. Ten are called mukhya, or principal, because Shankara wrote commentaries on them. The Shvetashvatara, Kaushitaki and Maitri are often added, giving the thirteen listed below with the Veda each belongs to.',
        ],
        points: [
          { term: 'Isha', text: 'Shukla Yajurveda' },
          { term: 'Kena', text: 'Samaveda' },
          { term: 'Katha', text: 'Krishna Yajurveda' },
          { term: 'Prashna', text: 'Atharvaveda' },
          { term: 'Mundaka', text: 'Atharvaveda' },
          { term: 'Mandukya', text: 'Atharvaveda' },
          { term: 'Taittiriya', text: 'Krishna Yajurveda' },
          { term: 'Aitareya', text: 'Rigveda' },
          { term: 'Chandogya', text: 'Samaveda' },
          { term: 'Brihadaranyaka', text: 'Shukla Yajurveda' },
          { term: 'Shvetashvatara', text: 'Krishna Yajurveda' },
          { term: 'Kaushitaki', text: 'Rigveda' },
          { term: 'Maitri', text: 'Krishna Yajurveda' },
        ],
      },
      {
        id: 'mahavakyas',
        title: 'The four mahavakyas',
        paragraphs: [
          'Tradition picks out four “great sayings”, one from an Upanishad of each Veda, as summing up the teaching on Brahman and the self. Advaita reads them as statements of identity; other schools read them as statements of a close relation, such as that of a part to the whole or a body to its indwelling self.',
        ],
        points: [
          { term: 'प्रज्ञानं ब्रह्म (Prajnanam brahma)', text: '“Consciousness is Brahman.” Aitareya Upanishad 3.3, Rigveda.' },
          { term: 'अहं ब्रह्मास्मि (Aham brahmasmi)', text: '“I am Brahman.” Brihadaranyaka Upanishad 1.4.10, Yajurveda.' },
          { term: 'तत्त्वमसि (Tat tvam asi)', text: '“You are that.” Chandogya Upanishad 6.8.7, Samaveda.' },
          { term: 'अयमात्मा ब्रह्म (Ayam atma brahma)', text: '“This self is Brahman.” Mandukya Upanishad 2, Atharvaveda.' },
        ],
      },
      {
        id: 'dialogues',
        title: 'Teachers and seekers',
        paragraphs: [
          'Much of the teaching is given as dialogue. In the Katha Upanishad the boy Nachiketa, granted three boons by Yama, the lord of death, asks what becomes of a person after death, and refuses every lesser gift until he is taught. In the sixth chapter of the Chandogya, the sage Uddalaka Aruni teaches his son Shvetaketu through a series of examples, each ending with “tat tvam asi”.',
          'In the Brihadaranyaka, the sage Yajnavalkya teaches his wife Maitreyi that the self is what makes all things dear, and in the court of King Janaka he answers the searching questions of the philosopher Gargi Vachaknavi. Elsewhere, in the Taittiriya, Bhrigu learns about Brahman from his father Varuna; in the Prashna, six seekers put their questions to the sage Pippalada; and in the Mundaka, the householder Shaunaka approaches the teacher Angiras. These scenes show that the Upanishads value questioning, and that women as well as men took part in the inquiry.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Brihadaranyaka Upanishad', devanagari: 'बृहदारण्यकोपनिषद्', note: 'Shukla Yajurveda; among the longest of the principal Upanishads, home of Yajnavalkya’s teachings.' },
      { name: 'Chandogya Upanishad', devanagari: 'छान्दोग्योपनिषद्', note: 'Samaveda; contains the teaching of Uddalaka to Shvetaketu.' },
      { name: 'Katha Upanishad', devanagari: 'कठोपनिषद्', note: 'Krishna Yajurveda; the dialogue of Nachiketa and Yama.' },
      { name: 'Mandukya Upanishad', devanagari: 'माण्डूक्योपनिषद्', note: 'Atharvaveda; twelve verses on Om and the four states of consciousness.' },
      { name: 'Muktika Upanishad', devanagari: 'मुक्तिकोपनिषद्', note: 'A later text that gives the traditional list of 108 Upanishads.' },
    ],
    faqs: [
      {
        q: 'How many Upanishads are there?',
        a: 'The traditional list in the Muktika Upanishad names 108 Upanishads, and many more texts carry the title. Ten are considered principal because Shankara commented on them, and thirteen are usually counted when the Shvetashvatara, Kaushitaki and Maitri are added.',
      },
      {
        q: 'What does the word Upanishad mean?',
        a: 'It is commonly explained as “sitting down near” a teacher to receive a teaching. Shankara explains it as the knowledge that loosens or destroys ignorance.',
      },
      {
        q: 'What are the four mahavakyas?',
        a: 'They are Prajnanam brahma (Aitareya 3.3), Aham brahmasmi (Brihadaranyaka 1.4.10), Tat tvam asi (Chandogya 6.8.7) and Ayam atma brahma (Mandukya 2), one from an Upanishad of each of the four Vedas.',
      },
      {
        q: 'What is the main teaching of the Upanishads?',
        a: 'The Upanishads teach about Brahman, the ultimate reality, and atman, the self, and how knowing their relation leads to liberation from the cycle of birth and death. The schools of Vedanta interpret that relation in different ways.',
      },
    ],
    related: ['vedanta', 'brahma-sutras', 'katha-upanishad', 'chandogya-upanishad', 'brihadaranyaka-upanishad'],
    reviewStatus: 'pending-scholar-review',
  },

  {
    slug: 'brahma-sutras',
    group: 'vedanta',
    name: 'Brahma Sutras',
    devanagari: 'ब्रह्मसूत्र',
    icon: 'scroll',
    epithet: 'Badarayana’s concise summary of Upanishadic teaching, the nyaya prasthana of Vedanta',
    metaTitle: 'Brahma Sutras: Badarayana, Structure and Commentaries',
    metaDescription:
      'An introduction to the Brahma Sutras of Badarayana: the four chapters, how the sutras are counted, the opening sutra and the major commentaries of each school.',
    facts: [
      { label: 'Author', value: 'Badarayana, traditionally identified with Vyasa' },
      { label: 'Also called', value: 'Vedanta Sutras, Shariraka Sutras' },
      { label: 'Structure', value: '4 adhyayas, each of 4 padas' },
      { label: 'Sutras', value: 'About 555; counts vary by commentator' },
    ],
    verse: {
      devanagari: 'अथातो ब्रह्मजिज्ञासा ।',
      roman: 'athato brahma-jijnasa',
      meaning: 'Now, therefore, the inquiry into Brahman.',
      reference: 'Brahma Sutras 1.1.1',
    },
    sections: [
      {
        id: 'overview',
        title: 'Overview',
        paragraphs: [
          'The Brahma Sutras gather the teaching of the Upanishads into a single ordered work. They are attributed to Badarayana, whom tradition identifies with Vyasa, the compiler of the Vedas; many modern scholars treat the two as distinct. The work is also called the Vedanta Sutras, and the Shariraka Sutras, the sutras on the embodied self.',
          'A sutra is a very short statement, often only a few words, meant to be memorised and explained by a teacher. On their own, many of the Brahma Sutras are hard to understand. This is why the commentaries matter so much, and why each school of Vedanta reads the same sutras in its own way.',
        ],
      },
      {
        id: 'structure',
        title: 'Structure',
        paragraphs: [
          'The text has four adhyayas, or chapters, and each is divided into four padas. In Shankara’s reading there are about 555 sutras; other commentators divide and group them somewhat differently, so the count varies.',
          'The second chapter examines rival views, including those of Samkhya, Vaisheshika and the Buddhist and Jaina schools, and argues that they do not explain the world as well as Brahman does. Throughout the work the sutras also mention earlier Vedanta teachers by name, such as Ashmarathya, Audulomi and Kashakritsna, showing that a tradition of interpretation already existed.',
        ],
        points: [
          { term: 'Samanvaya (1)', text: 'Harmony: the Upanishadic texts all point to Brahman.' },
          { term: 'Avirodha (2)', text: 'Non-contradiction: answering objections from other systems and from reason.' },
          { term: 'Sadhana (3)', text: 'Means: the practices and disciplines that lead to knowledge of Brahman.' },
          { term: 'Phala (4)', text: 'Fruit: the result of that knowledge, liberation.' },
        ],
      },
      {
        id: 'opening',
        title: 'The opening sutras',
        paragraphs: [
          'The work opens with “athato brahma-jijnasa”, “now, therefore, the inquiry into Brahman”. The second sutra, “janmady asya yatah”, defines Brahman as that from which the origin and so on of this world proceed, meaning its origin, sustenance and dissolution. Commentators differ on what “now” and “therefore” refer to, such as what qualifications must come before the inquiry.',
        ],
      },
      {
        id: 'commentaries',
        title: 'The commentaries',
        paragraphs: [
          'Writing a commentary on the Brahma Sutras was the main way to establish a school of Vedanta. Shankara’s commentary is the oldest complete one that survives and is the basis of Advaita. Ramanuja’s Shri Bhashya sets out Vishishtadvaita, and Madhva’s commentary sets out Dvaita.',
          'Nimbarka, Vallabha and Baladeva Vidyabhushana also wrote commentaries for their schools, and there are others, including Shaiva readings. Each commentary groups the sutras into adhikaranas, or topics, and the grouping itself is often part of the argument.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Brahma Sutra Bhashya', devanagari: 'ब्रह्मसूत्रभाष्य', note: 'Shankara; the classic Advaita commentary.' },
      { name: 'Shri Bhashya', devanagari: 'श्रीभाष्य', note: 'Ramanuja; the classic Vishishtadvaita commentary.' },
      { name: 'Brahma Sutra Bhashya of Madhva', note: 'Madhva; the Dvaita commentary, expanded in his Anuvyakhyana.' },
      { name: 'Vedanta Parijata Saurabha', devanagari: 'वेदान्तपारिजातसौरभ', note: 'Nimbarka; a brief commentary from the Dvaitadvaita school.' },
      { name: 'Anubhashya', devanagari: 'अणुभाष्य', note: 'Vallabha; the Shuddhadvaita commentary.' },
      { name: 'Govinda Bhashya', devanagari: 'गोविन्दभाष्य', note: 'Baladeva Vidyabhushana; the Gaudiya Vaishnava commentary.' },
    ],
    faqs: [
      {
        q: 'Who wrote the Brahma Sutras?',
        a: 'The Brahma Sutras are attributed to Badarayana. Tradition identifies Badarayana with Vyasa, while many modern scholars treat them as different figures.',
      },
      {
        q: 'How many sutras are in the Brahma Sutras?',
        a: 'There are about 555 sutras in Shankara’s reading. Other commentators divide and count them somewhat differently, so totals vary slightly.',
      },
      {
        q: 'What is the first sutra of the Brahma Sutras?',
        a: 'The first sutra is “athato brahma-jijnasa”, “now, therefore, the inquiry into Brahman” (1.1.1).',
      },
      {
        q: 'Why are there so many commentaries on the Brahma Sutras?',
        a: 'The sutras are very brief and need explanation, and they are one of the three sources of Vedanta. Each founder of a Vedanta school therefore wrote, or had written, a commentary showing that the sutras support his view.',
      },
    ],
    related: ['vedanta', 'upanishads', 'bhagavad-gita', 'schools-of-vedanta'],
    reviewStatus: 'pending-scholar-review',
  },

  {
    slug: 'bhagavad-gita',
    group: 'vedanta',
    name: 'Bhagavad Gita',
    shortName: 'Gita',
    devanagari: 'भगवद्गीता',
    icon: 'shankha',
    epithet: 'Krishna’s teaching to Arjuna at Kurukshetra, the smriti prasthana of Vedanta',
    metaTitle: 'Bhagavad Gita: Setting, Teachings and Commentaries',
    metaDescription:
      'An introduction to the Bhagavad Gita: its place in the Mahabharata, the dialogue of Krishna and Arjuna, karma, jnana and bhakti yoga, and classic commentaries.',
    facts: [
      { label: 'Verses', value: '700 in the commonly accepted text' },
      { label: 'Chapters', value: '18' },
      { label: 'Source', value: 'Bhishma Parva of the Mahabharata' },
      { label: 'Speakers', value: 'Krishna and Arjuna, narrated by Sanjaya' },
    ],
    verse: {
      devanagari: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन । मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
      roman: 'karmany evadhikaras te ma phaleshu kadachana, ma karma-phala-hetur bhur ma te sango ’stv akarmani',
      meaning: 'Your right is to the action alone, never to its fruits. Do not let the fruit of action be your motive, and do not cling to inaction.',
      reference: 'Bhagavad Gita 2.47',
    },
    sections: [
      {
        id: 'setting',
        title: 'Setting',
        paragraphs: [
          'The Bhagavad Gita, the “Song of the Lord”, is a dialogue of 18 chapters within the Bhishma Parva of the Mahabharata. The commonly accepted text has 700 verses. It takes place on the field of Kurukshetra, just before the great war between the Pandavas and the Kauravas.',
          'The warrior Arjuna sees his teachers, elders and kin in the opposing army and sets down his bow, unwilling to fight. Krishna, his friend and charioteer, answers his grief and doubt. The whole conversation is narrated by Sanjaya, who has been granted the power to see the battlefield, to the blind king Dhritarashtra.',
          'Each chapter is named in its colophon as a yoga, such as the yoga of knowledge or the yoga of devotion. Many teachers read the 18 chapters as three groups of six, emphasising action, devotion and knowledge in turn, though traditions describe the grouping in different ways.',
        ],
      },
      {
        id: 'teachings',
        title: 'Main teachings',
        paragraphs: [
          'Krishna begins by teaching that the self is not born and does not die; only the body perishes. He then describes several paths, or yogas, which the text weaves together rather than setting against one another.',
          'Karma yoga is the path of action done as duty, without attachment to its results. This is often called nishkama karma, desireless action, and is expressed in verse 2.47. Jnana yoga is the path of knowledge, discerning the self from what is not the self. Bhakti yoga is the path of loving devotion to the Lord, to whom one offers every act. Meditation and self-discipline, described especially in chapter six, support all three.',
          'Different traditions read the balance between these paths differently. Some see knowledge as the highest, some devotion, and some a synthesis in which each supports the others.',
        ],
      },
      {
        id: 'vishvarupa',
        title: 'The universal form',
        paragraphs: [
          'In chapter eleven Arjuna asks to see Krishna’s divine form. Granted divine sight, he beholds the vishvarupa, the universal form, containing all beings and all worlds, and time itself consuming the warriors on both sides. Overwhelmed, he asks Krishna to return to his familiar form. The chapter is among the most recited in the Gita.',
        ],
      },
      {
        id: 'place-in-vedanta',
        title: 'Place in Vedanta',
        paragraphs: [
          'The Gita is the smriti prasthana, the remembered-tradition source, of Vedanta. The colophons at the end of each chapter describe it as an Upanishad, a teaching on Brahman and a scripture of yoga. For this reason it is studied alongside the Upanishads and the Brahma Sutras.',
          'Shankara’s commentary is the oldest that survives. Ramanuja and Madhva also wrote commentaries, and the Gita has been explained in many later works, in Sanskrit and in regional languages, such as the Marathi Jnaneshvari of Sant Jnaneshvar. Abhinavagupta wrote a Kashmiri Shaiva reading, Madhusudana Sarasvati an Advaita commentary rich in devotion, and in modern times Bal Gangadhar Tilak argued in his Gita Rahasya that the Gita teaches a life of action.',
          'The day the Gita was spoken is remembered as Gita Jayanti, observed on the Shukla Ekadashi of the month of Margashirsha.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Gita Bhashya of Shankara', note: 'The oldest surviving commentary; reads the Gita from the Advaita view.' },
      { name: 'Gita Bhashya of Ramanuja', note: 'Vishishtadvaita commentary, giving a central place to bhakti and surrender.' },
      { name: 'Gita Bhashya of Madhva', note: 'Dvaita commentary, supplemented by his Gita Tatparya.' },
      { name: 'Jnaneshvari', devanagari: 'ज्ञानेश्वरी', note: 'Sant Jnaneshvar; a celebrated Marathi verse commentary.' },
      { name: 'Mahabharata', devanagari: 'महाभारत', note: 'The epic in whose Bhishma Parva the Gita is found.' },
    ],
    faqs: [
      {
        q: 'How many verses are in the Bhagavad Gita?',
        a: 'The commonly accepted text of the Bhagavad Gita has 700 verses in 18 chapters.',
      },
      {
        q: 'Where is the Bhagavad Gita found in the Mahabharata?',
        a: 'The Gita is found in the Bhishma Parva, the sixth book of the Mahabharata, just before the battle of Kurukshetra begins.',
      },
      {
        q: 'Who narrates the Bhagavad Gita?',
        a: 'Sanjaya narrates the dialogue between Krishna and Arjuna to the blind king Dhritarashtra, having been granted the power to see the battlefield from afar.',
      },
      {
        q: 'What is nishkama karma?',
        a: 'Nishkama karma is action performed as duty without desire for its results. It is a central teaching of the Gita, expressed in verse 2.47.',
      },
    ],
    related: ['vedanta', 'upanishads', 'brahma-sutras', 'itihasa-puranas', 'schools-of-vedanta'],
    reviewStatus: 'pending-scholar-review',
  },

  {
    slug: 'schools-of-vedanta',
    group: 'vedanta',
    name: 'Schools of Vedanta',
    shortName: 'Schools',
    devanagari: 'वेदान्त सम्प्रदाय',
    icon: 'compass-mandala',
    epithet: 'Six classical readings of the same scriptures on the soul, the world and God',
    metaTitle: 'Schools of Vedanta: Advaita, Dvaita, Vishishtadvaita and More',
    metaDescription:
      'A neutral guide to the schools of Vedanta: Advaita, Vishishtadvaita, Dvaita, Dvaitadvaita, Shuddhadvaita and Achintya Bhedabheda, and how they agree and differ.',
    facts: [
      { label: 'Shared sources', value: 'Upanishads, Brahma Sutras, Bhagavad Gita' },
      { label: 'Central question', value: 'How soul, world and Brahman are related' },
      { label: 'Schools covered', value: 'Six classical schools' },
    ],
    sections: [
      {
        id: 'common-ground',
        title: 'Common ground and differences',
        paragraphs: [
          'All schools of Vedanta accept the authority of the Veda and of the prasthana traya: the Upanishads, the Brahma Sutras and the Bhagavad Gita. All hold that Brahman is the source of the world and that the goal of life is liberation from the cycle of birth and death.',
          'They differ on how the individual soul (jiva), the world (jagat) and Brahman or God (Ishvara) are related, on the status of the world, and on the means to liberation. Each school is presented here in its own terms, in roughly the order in which they are usually introduced.',
        ],
      },
      {
        id: 'advaita',
        title: 'Advaita',
        paragraphs: [
          'Advaita, “non-dualism”, was systematised by Adi Shankara, building on the earlier teacher Gaudapada and his verses on the Mandukya Upanishad. It holds that Brahman alone is ultimately real, one without a second, and that the self is not different from Brahman. The world of many things is an appearance due to maya, and the sense of being a separate individual is due to avidya, ignorance. Liberation comes through knowledge (jnana) that removes this ignorance, prepared for by ethical discipline and devotion. Tradition credits Shankara with founding monastic centres, or mathas, in the four directions of India.',
        ],
      },
      {
        id: 'vishishtadvaita',
        title: 'Vishishtadvaita',
        paragraphs: [
          'Vishishtadvaita, “qualified non-dualism”, was systematised by Ramanuja and is the philosophy of the Shri Vaishnava tradition. Brahman, identified with Narayana, is one, but qualified by real souls and a real world, which form his body as he is their inner self. Liberation comes through bhakti, loving devotion, and prapatti, complete surrender to the Lord, by whose grace the soul attains him. Ramanuja built on earlier teachers such as Nathamuni and Yamunacharya, and the tradition honours the Tamil hymns of the Alvars alongside the Sanskrit scriptures.',
        ],
      },
      {
        id: 'dvaita',
        title: 'Dvaita',
        paragraphs: [
          'Dvaita, “dualism”, was taught by Madhva, also known as Anandatirtha and Purnaprajna, who founded the Krishna matha at Udupi. It holds that difference is real and eternal, set out as the pancha-bheda, five differences: between God and soul, God and matter, soul and soul, soul and matter, and one material thing and another. Vishnu is supreme and wholly independent; souls and the world depend on him. Liberation comes through devotion founded on knowledge, and by the grace of Vishnu.',
        ],
      },
      {
        id: 'dvaitadvaita',
        title: 'Dvaitadvaita',
        paragraphs: [
          'Dvaitadvaita, “difference and non-difference”, was taught by Nimbarka. Souls and the world are both different from Brahman and not different from him, a relation the tradition illustrates with images such as the sun and its rays. Brahman is worshipped as Krishna together with Radha, and the path is one of devotion and surrender. His brief commentary on the Brahma Sutras is the Vedanta Parijata Saurabha.',
        ],
      },
      {
        id: 'shuddhadvaita',
        title: 'Shuddhadvaita',
        paragraphs: [
          'Shuddhadvaita, “pure non-dualism”, was taught by Vallabha. It is non-dualism without maya: the world is a real manifestation of Brahman, not an illusion, and Brahman is Krishna. Its path is pushti marga, the “path of grace”, in which devotion is a gift of divine grace. The worship of Shrinathji, now at Nathdwara, is central to the tradition. Vallabha’s works include the Anubhashya on the Brahma Sutras and the Subodhini on the Bhagavata Purana.',
        ],
      },
      {
        id: 'achintya-bhedabheda',
        title: 'Achintya Bhedabheda',
        paragraphs: [
          'Achintya Bhedabheda, “inconceivable oneness and difference”, is the philosophy of the tradition of Chaitanya Mahaprabhu. It was systematised by the Gosvamis of Vrindavan, especially Jiva Gosvami, and later by Baladeva Vidyabhushana, who wrote the Govinda Bhashya on the Brahma Sutras. Souls and the world are at once one with and different from Krishna, in a way the mind cannot fully grasp. The path is devotion to Radha and Krishna, especially through the chanting of the divine names.',
        ],
      },
    ],
    keyTexts: [
      { name: 'Mandukya Karika', devanagari: 'माण्डूक्यकारिका', note: 'Gaudapada; early verses foundational for Advaita.' },
      { name: 'Brahma Sutra Bhashya', devanagari: 'ब्रह्मसूत्रभाष्य', note: 'Shankara; the classic Advaita commentary.' },
      { name: 'Shri Bhashya', devanagari: 'श्रीभाष्य', note: 'Ramanuja; the classic Vishishtadvaita commentary.' },
      { name: 'Anuvyakhyana', devanagari: 'अनुव्याख्यान', note: 'Madhva; a verse work expanding his Dvaita reading of the Brahma Sutras.' },
      { name: 'Govinda Bhashya', devanagari: 'गोविन्दभाष्य', note: 'Baladeva Vidyabhushana; the Gaudiya commentary on the Brahma Sutras.' },
    ],
    faqs: [
      {
        q: 'What are the main schools of Vedanta?',
        a: 'The main classical schools are Advaita (Shankara), Vishishtadvaita (Ramanuja), Dvaita (Madhva), Dvaitadvaita (Nimbarka), Shuddhadvaita (Vallabha) and Achintya Bhedabheda (the tradition of Chaitanya).',
      },
      {
        q: 'What is the difference between Advaita and Dvaita?',
        a: 'Advaita holds that the self is not ultimately different from Brahman and that liberation comes through knowledge of this. Dvaita holds that God, souls and matter are eternally distinct, with Vishnu supreme, and that liberation comes through devotion and grace.',
      },
      {
        q: 'What do all schools of Vedanta agree on?',
        a: 'All accept the authority of the Veda and the prasthana traya, hold that Brahman is the source of the world, and seek liberation from the cycle of birth and death. They differ on how soul, world and God are related.',
      },
      {
        q: 'What is the pancha-bheda in Dvaita?',
        a: 'The pancha-bheda are the five real differences taught by Madhva: between God and soul, God and matter, soul and soul, soul and matter, and between material things.',
      },
    ],
    related: ['vedanta', 'brahma-sutras', 'bhagavad-gita', 'upanishads', 'darshanas'],
    reviewStatus: 'pending-scholar-review',
  },
];

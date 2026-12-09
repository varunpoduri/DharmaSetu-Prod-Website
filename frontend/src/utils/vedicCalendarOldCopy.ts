/**
 * Original ("Old") Panchang copy, restored from commit 957575a for the Old / New content comparison.
 *
 * The astronomy in vedicCalendar.ts (tithi, nakshatra, sunrise) is the corrected calculation and is
 * used for both versions. Only the descriptive text (deity titles, "why today is special", mantra,
 * offering, practice, vrata names) differs, so this module rebuilds the old text from a computed day.
 * Emoji that were in the old vrata badges are left out (brand rule: no emoji).
 */
import type { DaySignificance } from './vedicCalendar';

export interface OldDayCopy {
    weekdaySanskrit: string;
    rulingDeity: string;
    rulingDeityTitle: string;
    vrataName: string;
    vrataBadge: string;
    isSpecialVrata: boolean;
    whySpecial: string;
    spiritualSignificanceHindi: string;
    mantra: string;
    mantraMeaning: string;
    sacredOffering: string;
    spiritualPractice: string;
}

// Weekday spiritual energy mappings (original text)
export const OLD_WEEKDAY_DATA = [
    {
        name: 'Sunday',
        sanskrit: 'रविवासर (भानुवार)',
        deity: 'Lord Surya (The Sun God)',
        deityTitle: 'Pratyaksha Daivam • Source of Life & Spiritual Illumination',
        deityIcon: 'sun',
        color: '#EA580C',
        mantra: 'ॐ घृणिः सूर्याय नमः (Om Ghrinih Suryaya Namah)',
        mantraMeaning: 'Salutations to the Supreme Sun God, the radiant dispeller of all darkness and ignorance.',
        offering: 'Arghya (copper pot water with red vermillion, akshata, and red flowers)',
        practice: 'Offer water to the rising Sun while chanting the Gayatri Mantra 24 or 108 times. Consume satvik food without heavy salt. Ideal day for vitality, eye health, and inner confidence.',
        whySpecial: 'Sunday is sacred to Lord Surya, the celestial soul of the cosmos (Atmakaraka). In the Vedic worldview, Surya is the only directly visible deity (Pratyaksha Devata). Worship today burns away karmic lethargy, enhances leadership qualities, and elevates spiritual vitality.',
        whySpecialHi: 'रविवार प्रत्यक्ष देवता भगवान सूर्य का पावन दिवस है। आज के दिन सूर्यदेव को तांबे के लोटे से अर्घ्य देने और गायत्री मंत्र का जप करने से आत्मबल, तेज, स्वास्थ्य और यश की वृद्धि होती है।'
    },
    {
        name: 'Monday',
        sanskrit: 'सोमवासर (चन्द्रवार)',
        deity: 'Lord Shiva (Mahadeva) & Chandra Deva',
        deityTitle: 'Chandrashekhara • Destroyer of Ego & Lord of Peace',
        deityIcon: 'om',
        color: '#64748B',
        mantra: 'ॐ नमः शिवाय (Om Namah Shivaya)',
        mantraMeaning: 'I bow with profound surrender to Lord Shiva, the eternal transcendent consciousness.',
        offering: 'Raw milk, holy water, Bilva leaves, and white chandan on the Shiva Linga',
        practice: 'Meditate quietly during morning or twilight (Sandhya). Chant the Maha Mrityunjaya Mantra 11 times. Keep your mind calm and peaceful. Excellent for emotional healing and family harmony.',
        whySpecial: 'Monday is deeply sanctified to Lord Shiva. Chandra (the moon), which governs the mind and emotional tides, adorns Mahadeva\'s matted locks. Worshipping Shiva on Somavara brings profound emotional serenity, calms anxieties, and liberates the mind from worldly stress.',
        whySpecialHi: 'सोमवार देवाधिदेव महादेव का परम प्रिय दिन है। आज के दिन शिवलिंग पर गंगाजल, कच्चा दूध और बिल्वपत्र अर्पित करने से मानसिक शांति, पारिवारिक सुख और समस्त विघ्नों से मुक्ति प्राप्त होती है।'
    },
    {
        name: 'Tuesday',
        sanskrit: 'मङ्गलवासर (भौमवार)',
        deity: 'Lord Hanuman & Lord Kartikeya (Skanda)',
        deityTitle: 'Sankat Mochan • Embodiment of Courage & Protection',
        deityIcon: 'shield-check',
        color: '#DC2626',
        mantra: 'ॐ हं हनुमते नमः (Om Ham Hanumate Namah)',
        mantraMeaning: 'Salutations to Lord Hanuman, the mighty protector who removes all fears, afflictions, and obstacles.',
        offering: 'Red vermillion (sindoor), jasmine oil, jaggery and roasted gram (chana-gur)',
        practice: 'Recite the sacred Hanuman Chalisa or Sundarakanda. Wear red or saffron. Avoid non-satvik thoughts. Perfect day for conquering internal weaknesses, fear, and debt.',
        whySpecial: 'Tuesday is consecrated to Sri Hanuman and Lord Murugan. Governed by Mangala (Mars), it provides fierce spiritual courage and willpower. Worshipping Hanuman Ji today eliminates Manglik afflictions, destroys malefic energies, and empowers righteous resolve.',
        whySpecialHi: 'मंगलवार संकटमोचन श्री हनुमान जी और भगवान कार्तिकेय को समर्पित है। आज हनुमान चालीसा का पाठ करने और सिन्दूर-गुड़-चना अर्पित करने से भय, संकट और नकारात्मक शक्तियों का नाश होता है।'
    },
    {
        name: 'Wednesday',
        sanskrit: 'बुधवासर (सौम्यवार)',
        deity: 'Lord Ganesha (Vighnaharta) & Budha Graha',
        deityTitle: 'Lord of Beginnings, Intellect & Cosmic Wisdom',
        deityIcon: 'om',
        color: '#16A34A',
        mantra: 'ॐ गं गणपतये नमः (Om Gam Ganapataye Namah)',
        mantraMeaning: 'Salutations to Lord Ganesha, the lord of all celestial hosts and supreme remover of obstacles.',
        offering: '21 fresh blades of Durva grass, Modak/Laddus, and red flowers',
        practice: 'Chant the Ganesha Atharvashirsha. Feed green grass or spinach to sacred cows (Go Seva). Ideal day for starting studies, creative projects, signing agreements, and learning sacred scriptures.',
        whySpecial: 'Wednesday is governed by Budha (Mercury) and ruled by Lord Ganesha, the repository of Buddhi (intellect) and Siddhi (spiritual attainment). Worshipping Ganesha today unblocks stagnant energy, resolves intellectual confusion, and bestows eloquence and business prosperity.',
        whySpecialHi: 'बुधवार प्रथम पूज्य विघ्नहर्ता भगवान श्री गणेश जी का विशेष दिन है। आज के दिन 21 दूर्वा दल और मोदक अर्पित कर गणेश जी का ध्यान करने से बुद्धि, विद्या, व्यापार में अपार सफलता और विघ्नों का शमन होता है।'
    },
    {
        name: 'Thursday',
        sanskrit: 'गुरुवासर (बृहस्पतिवार)',
        deity: 'Lord Vishnu (Narayana) & Guru Brihaspati',
        deityTitle: 'Jagadguru • Preserver of Creation & Divine Teacher',
        deityIcon: 'lotus',
        color: '#D97706',
        mantra: 'ॐ नमो भगवते वासुदेवाय (Om Namo Bhagavate Vasudevaya)',
        mantraMeaning: 'I bow with devotion to Lord Vasudeva, the indwelling supreme protector of the cosmos.',
        offering: 'Yellow marigold flowers, yellow chana dal, jaggery, banana, and pure turmeric water',
        practice: 'Read from the Bhagavad Gita or Vishnu Sahasranama. Bow in gratitude to your teachers and spiritual gurus. Wear yellow clothing. Ideal day for philosophical study, higher knowledge, and spiritual growth.',
        whySpecial: 'Thursday is the day of Guru (the preceptor) and Lord Vishnu. In the Sanatana tradition, the Guru illuminates the pathway to liberation. Worshipping Vishnu and honouring one\'s Guru today attracts divine wisdom, domestic harmony, and spiritual elevation.',
        whySpecialHi: 'गुरुवार जगत के पालनहार भगवान श्री हरि विष्णु एवं देवगुरु बृहस्पति का पावन दिवस है। आज पीले पुष्प, चने की दाल और केले के वृक्ष का पूजन करने से ज्ञान, सद्बुद्धि, वैवाहिक सुख और गुरु-कृपा की प्राप्ति होती है।'
    },
    {
        name: 'Friday',
        sanskrit: 'शुक्रवासर (भृगुवार)',
        deity: 'Goddess Mahalakshmi & Devi Durga',
        deityTitle: 'Adishakti • Giver of Auspiciousness, Beauty & Abundance',
        deityIcon: 'sparkles',
        color: '#DB2777',
        mantra: 'ॐ श्रीं ह्रीं क्लीं महालक्ष्म्यै नमः (Om Shreem Hreem Kleem Mahalakshmaye Namah)',
        mantraMeaning: 'Salutations to Goddess Mahalakshmi, the embodiment of abundance, auspiciousness, and spiritual sovereignty.',
        offering: 'Pink lotus or fragrant red roses, sweet kheer (rice pudding), and lighted pure cow ghee deepams',
        practice: 'Recite Sri Suktam, Mahalakshmi Ashtakam, or Durga Saptashati. Light two ghee lamps at temple altar during twilight. Ideal day for gratitude, charity, arts, and invoking maternal divine grace.',
        whySpecial: 'Friday is consecrated to the Divine Mother in her sovereign manifestation as Mahalakshmi and Durga. It embodies the sacred feminine energy (Prakriti / Shakti). Worshipping Devi today purifies the home, dispels poverty of spirit, and ushers in radiant prosperity.',
        whySpecialHi: 'शुक्रवार धन, धान्य और ऐश्वर्य की अधिष्ठात्री माँ महालक्ष्मी और जगदम्बा दुर्गा का परम पावन दिन है। आज श्रीसूक्त का पाठ और खीर का भोग लगाने से घर में सुख-समृद्धि, सकारात्मकता और सौभाग्य का वास होता है।'
    },
    {
        name: 'Saturday',
        sanskrit: 'शनिवासर (मन्दवार)',
        deity: 'Lord Shani (Saturn) & Lord Hanuman',
        deityTitle: 'Karmaphala Daata • Lord of Justice, Penance & Humility',
        deityIcon: 'heart-hand',
        color: '#3B0F0F',
        mantra: 'ॐ शं शनैश्चराय नमः (Om Sham Shanaishcharaya Namah)',
        mantraMeaning: 'Salutations to Lord Shani, the dispenser of karma, teacher of patience, and granter of enduring strength.',
        offering: 'Mustard or sesame (til) oil lamp lit under a Peepal tree, black sesame seeds, and blue flowers',
        practice: 'Recite the Hanuman Chalisa 3 times in the evening. Practice acts of selfless charity (Dana) to the needy, feed black dogs or birds. Cultivate humility, patience, and non-judgment.',
        whySpecial: 'Saturday is governed by Lord Shani, the cosmic judge of karma who teaches endurance, humility, and detachment. Hanuman Ji protects devotees from harsh karmic trials. Worshipping on Saturday burns past negative karmas and bestows deep mental resilience.',
        whySpecialHi: 'शनिवार न्याय के देवता शनिदेव और संकटमोचन हनुमान जी का दिन है। आज पीपल के नीचे तिल या सरसों के तेल का दीपक प्रज्वलित करने और जरूरतमंदों की सेवा करने से साढ़ेसाती और शनि दोषों का निवारण होता है।'
    }
];


/** Rebuilds the original descriptive copy for a day computed by calculateDayDetails. */
export const oldDayCopy = (day: DaySignificance): OldDayCopy => {
    const weekday = OLD_WEEKDAY_DATA[day.date.getDay()];
    const tithiNumber = day.tithiNumber;
    const isShukla = tithiNumber <= 15;
    const paksha = day.paksha;
    const pakshaSanskrit = day.pakshaSanskrit;
    const tithiName = tithiNumber === 15 ? 'Purnima (Full Moon)' : tithiNumber === 30 ? 'Amavasya (New Moon)' : day.tithiNameEn;
    const tithiNameHi = day.tithiNameHi;
    const nakshatra = day.nakshatra;

    let isSpecialVrata = false;
    let vrataName = '';
    let vrataBadge = '';
    let extraSignificance = '';

    if (tithiNumber === 11 || tithiNumber === 26) {
        isSpecialVrata = true;
        vrataName = isShukla ? 'Shukla Ekadashi Vrata (Hari Dinam)' : 'Krishna Ekadashi Vrata (Hari Dinam)';
        vrataBadge = 'EKADASHI VRATA';
        extraSignificance = 'Today is sacred EKADASHI, the supreme day consecrated to Lord Vishnu. Fasting on grains today cleanses internal impurities, purifies bodily tissues, and elevates consciousness.';
    } else if (tithiNumber === 13 || tithiNumber === 28) {
        isSpecialVrata = true;
        vrataName = 'Maha Pradosh Vrat (Shiva Pradosham)';
        vrataBadge = 'PRADOSHAM';
        extraSignificance = 'Today is PRADOSHAM! The sacred twilight window (1.5 hours before and after sunset) is when Lord Shiva performs the cosmic Ananda Tandava. Prayers during this window burn lifetimes of karma.';
    } else if (tithiNumber === 4 || tithiNumber === 19) {
        isSpecialVrata = true;
        vrataName = isShukla ? 'Vinayaka Chaturthi Vrata' : 'Sankashti Chaturthi Vrata';
        vrataBadge = 'CHATURTHI VRATA';
        extraSignificance = isShukla
            ? 'Today is Vinayaka Chaturthi, a sacred day to worship Lord Ganesha for auspicious beginnings and wisdom.'
            : 'Today is Sankashti Chaturthi! Fasting until moonrise and worshipping Lord Ganesha with Durva removes the most deep-seated difficulties.';
    } else if (tithiNumber === 15) {
        isSpecialVrata = true;
        vrataName = 'Purnima Vrat (Satyanarayana Puja)';
        vrataBadge = 'PURNIMA';
        extraSignificance = 'Today is holy PURNIMA (Full Moon). Divine celestial nectar permeates creation. Auspicious for Satyanarayan Puja, river baths, and deep meditation under moonlight.';
    } else if (tithiNumber === 30) {
        isSpecialVrata = true;
        vrataName = 'Amavasya (Pitru Tarpanam & Dhyana)';
        vrataBadge = 'AMAVASYA';
        extraSignificance = 'Today is AMAVASYA (New Moon). A deeply reflective day consecrated to ancestor gratitude (Pitru Tarpanam), silence, self-inquiry, and lighting lamps to illuminate the soul.';
    } else if (tithiNumber === 29) {
        isSpecialVrata = true;
        vrataName = 'Masa Shivaratri Vrat';
        vrataBadge = 'MASA SHIVARATRI';
        extraSignificance = 'Today is monthly Shivaratri! The night before Amavasya is the dark night of Shiva, perfect for late evening meditation, chanting Om Namah Shivaya, and offering Bilva leaves.';
    } else if (tithiNumber === 8 || tithiNumber === 23) {
        isSpecialVrata = true;
        vrataName = isShukla ? 'Durga Ashtami' : 'Kalashtami (Bhairava Puja)';
        vrataBadge = 'ASHTAMI';
        extraSignificance = isShukla
            ? 'Today is sacred Durga Ashtami, invoking the protective motherly radiance of Goddess Mahishasuramardini.'
            : 'Today is Kalashtami, invoking the fearsome protective grace of Lord Bhairava to master time and conquer fear.';
    }

    const whySpecial = extraSignificance
        ? `${extraSignificance} Furthermore, as ${weekday.name}, this day carries the celestial vibrations of ${weekday.deity}. ${weekday.whySpecial}`
        : `${weekday.whySpecial} Today is positioned in ${paksha} on the sacred ${tithiName} tithi under the gentle stellar influence of ${nakshatra} Nakshatra.`;

    const spiritualSignificanceHindi = extraSignificance
        ? `${weekday.whySpecialHi} साथ ही आज ${pakshaSanskrit} की पावन ${tithiNameHi} तिथि एवं ${nakshatra} नक्षत्र का शुभ संयोग है।`
        : `${weekday.whySpecialHi} आज ${pakshaSanskrit} की ${tithiNameHi} तिथि है जो आध्यात्मिक साधना के लिए अनुकूल है।`;

    return {
        weekdaySanskrit: weekday.sanskrit,
        rulingDeity: weekday.deity,
        rulingDeityTitle: weekday.deityTitle,
        vrataName,
        vrataBadge,
        isSpecialVrata,
        whySpecial,
        spiritualSignificanceHindi,
        mantra: weekday.mantra,
        mantraMeaning: weekday.mantraMeaning,
        sacredOffering: weekday.offering,
        spiritualPractice: weekday.practice,
    };
};

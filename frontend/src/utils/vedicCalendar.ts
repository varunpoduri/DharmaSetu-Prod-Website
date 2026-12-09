/**
 * Vedic calendar (panchang) for a single day.
 *
 * Tithi and nakshatra come from the actual positions of the Sun and Moon:
 *   - Sun: Meeus, "Astronomical Algorithms", ch. 25 (about 0.01°).
 *   - Moon: Meeus ch. 47, the main periodic terms (about 0.02°).
 *   - Sidereal positions use the Lahiri (Chitrapaksha) ayanamsha.
 *   - Checked against published Delhi panchang tithi end times (2024–2025): within about 2 minutes.
 *   - tithi     = floor((Moon − Sun) / 12°) + 1, taken at local sunrise (udaya tithi)
 *   - nakshatra = floor(sidereal Moon / 13°20′), taken at local sunrise
 * Sunrise, sunset and muhurta windows are computed for a reference location
 * (New Delhi, IST). Times elsewhere in India differ by a few minutes to over an hour,
 * so the panel labels these values as approximate and names the location.
 */

import type { SacredIconName } from '../components/sacred';

export interface MuhuratTimes {
    brahmaMuhurta: string;
    abhijitMuhurat: string;
    rahuKaal: string;
    godhuliVela: string;
    sunrise: string;
    sunset: string;
}

export type MoonPhase = 'new' | 'waxing' | 'full' | 'waning';

export interface DaySignificance {
    date: Date;
    dayNumber: number;
    weekdayName: string;
    weekdaySanskrit: string;
    /** 1–30: 1–15 Shukla Pratipada…Purnima, 16–30 Krishna Pratipada…Amavasya. */
    tithiNumber: number;
    /** "हिन्दी (English)", e.g. "अमावस्या (Amavasya)". */
    tithiName: string;
    tithiNameEn: string;
    tithiNameHi: string;
    /** When the sunrise tithi ends, in reference-location time, e.g. "11:41 PM" or "7:05 AM, Thu". */
    tithiEndsAt: string;
    paksha: 'Shukla Paksha (Waxing Moon)' | 'Krishna Paksha (Waning Moon)';
    pakshaSanskrit: string;
    nakshatra: string;
    nakshatraEndsAt: string;
    moonPhase: MoonPhase;
    rulingDeity: string;
    rulingDeityTitle: string;
    /** Brand maroon for every day (no per-deity colour coding). */
    deityColor: string;
    /** Name in the general UI icon set (components/Icon). */
    deityIcon: string;
    /** Name in the SacredIcon set. */
    sacredIcon: SacredIconName;
    isSpecialVrata: boolean;
    vrataName?: string;
    /** Short observance label, e.g. "Ekadashi". */
    vrataBadge?: string;
    whySpecial: string;
    spiritualSignificanceHindi: string;
    recommendedSadhana: {
        mantra: string;
        mantraMeaning: string;
        sacredOffering: string;
        spiritualPractice: string;
    };
    muhurats: MuhuratTimes;
    /** Place the sunrise-based values are computed for. */
    referenceLocation: string;
    festivalName?: string;
    isToday: boolean;
}

// ---------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------

export const NAKSHATRAS = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira',
    'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha',
    'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati',
    'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha',
    'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const TITHI_NAMES = [
    'Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami',
    'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami',
    'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi',
];

const TITHI_NAMES_HI = [
    'प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी',
    'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी',
    'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी',
];

interface WeekdayInfo {
    name: string;
    sanskrit: string;
    deity: string;
    deityTitle: string;
    deityIcon: string;
    sacredIcon: SacredIconName;
    mantra: string;
    mantraMeaning: string;
    offering: string;
    practice: string;
    whySpecial: string;
    whySpecialHi: string;
}

// Sunday first, matching Date.getDay().
const WEEKDAY_DATA: WeekdayInfo[] = [
    {
        name: 'Sunday',
        sanskrit: 'रविवार',
        deity: 'Surya',
        deityTitle: 'The Sun, honoured as the visible divinity',
        deityIcon: 'sun',
        sacredIcon: 'sun',
        mantra: 'ॐ घृणिः सूर्याय नमः (Om Ghrinih Suryaya Namah)',
        mantraMeaning: 'Salutations to Surya, the radiant one.',
        offering: 'Arghya: water offered to the rising sun from a copper vessel, with red flowers and akshata.',
        practice: 'Offer arghya at sunrise and recite the Gayatri Mantra or the Aditya Hridayam.',
        whySpecial: 'Sunday (Ravivara) is named after Ravi, the Sun. Many households offer water to the rising sun and recite hymns to Surya.',
        whySpecialHi: 'रविवार भगवान सूर्य को समर्पित है। इस दिन प्रातः सूर्य को अर्घ्य देने और गायत्री मंत्र अथवा आदित्य हृदय स्तोत्र के पाठ की परंपरा है।',
    },
    {
        name: 'Monday',
        sanskrit: 'सोमवार',
        deity: 'Shiva',
        deityTitle: 'Chandrashekhara, who wears the crescent moon',
        deityIcon: 'trishul',
        sacredIcon: 'trishul',
        mantra: 'ॐ नमः शिवाय (Om Namah Shivaya)',
        mantraMeaning: 'Salutations to Shiva, the auspicious one.',
        offering: 'Water, milk and bilva leaves offered to the Shivalinga.',
        practice: 'Recite Om Namah Shivaya on the mala, or the Mahamrityunjaya Mantra eleven times. Many keep the Somavara vrata.',
        whySpecial: 'Monday (Somavara) is named after Soma, the Moon, which Shiva wears in his matted hair. It is widely observed as the day of Shiva.',
        whySpecialHi: 'सोमवार भगवान शिव का दिन माना जाता है। इस दिन शिवलिंग पर जल, दूध और बिल्वपत्र अर्पित करने तथा सोमवार व्रत रखने की परंपरा है।',
    },
    {
        name: 'Tuesday',
        sanskrit: 'मंगलवार',
        deity: 'Hanuman',
        deityTitle: 'The devoted servant of Rama',
        deityIcon: 'gada',
        sacredIcon: 'gada',
        mantra: 'ॐ हनुमते नमः (Om Hanumate Namah)',
        mantraMeaning: 'Salutations to Hanuman.',
        offering: 'Sindoor, jasmine oil, and jaggery with roasted gram.',
        practice: 'Recite the Hanuman Chalisa or a chapter of the Sundara Kanda.',
        whySpecial: 'Tuesday (Mangalavara) is named after Mangala, the planet Mars. In the north it is widely kept for Hanuman; in the south, for Murugan.',
        whySpecialHi: 'मंगलवार हनुमान जी को समर्पित माना जाता है। इस दिन हनुमान चालीसा अथवा सुन्दरकाण्ड के पाठ की परंपरा है।',
    },
    {
        name: 'Wednesday',
        sanskrit: 'बुधवार',
        deity: 'Ganesha',
        deityTitle: 'Vighnaharta, remover of obstacles',
        deityIcon: 'om',
        sacredIcon: 'ganesha',
        mantra: 'ॐ गं गणपतये नमः (Om Gam Ganapataye Namah)',
        mantraMeaning: 'Salutations to Ganapati, lord of the ganas.',
        offering: 'Durva grass, modak and red flowers.',
        practice: 'Recite the Ganapati Atharvashirsha, or begin a new study with a prayer to Ganesha.',
        whySpecial: 'Wednesday (Budhavara) is named after Budha, the planet Mercury. In many regions it is kept for Ganesha, who is honoured before any new undertaking.',
        whySpecialHi: 'बुधवार को अनेक क्षेत्रों में भगवान गणेश की पूजा की जाती है। इस दिन दूर्वा और मोदक अर्पित करने की परंपरा है।',
    },
    {
        name: 'Thursday',
        sanskrit: 'गुरुवार',
        deity: 'Vishnu and Brihaspati',
        deityTitle: 'The preserver, and the teacher of the devas',
        deityIcon: 'sudarshana-chakra',
        sacredIcon: 'shankha',
        mantra: 'ॐ नमो भगवते वासुदेवाय (Om Namo Bhagavate Vasudevaya)',
        mantraMeaning: 'Salutations to the Lord Vasudeva, who dwells in all beings.',
        offering: 'Yellow flowers, chana dal, jaggery and bananas.',
        practice: 'Read a chapter of the Bhagavad Gita or recite the Vishnu Sahasranama. Remember your teachers with gratitude.',
        whySpecial: 'Thursday (Guruvara) is named after Brihaspati, the planet Jupiter and teacher of the devas. It is kept for Vishnu and for honouring one’s teachers.',
        whySpecialHi: 'गुरुवार भगवान विष्णु और देवगुरु बृहस्पति का दिन है। इस दिन पीले पुष्प और चने की दाल अर्पित करने तथा गुरुजनों को स्मरण करने की परंपरा है।',
    },
    {
        name: 'Friday',
        sanskrit: 'शुक्रवार',
        deity: 'Lakshmi and Devi',
        deityTitle: 'Mahalakshmi and the Divine Mother',
        deityIcon: 'lotus',
        sacredIcon: 'kamal',
        mantra: 'ॐ श्रीं महालक्ष्म्यै नमः (Om Shreem Mahalakshmyai Namah)',
        mantraMeaning: 'Salutations to Mahalakshmi.',
        offering: 'Lotus or red flowers, kheer, and a ghee lamp at dusk.',
        practice: 'Recite the Sri Suktam or the Mahalakshmi Ashtakam, and light a lamp at sunset.',
        whySpecial: 'Friday (Shukravara) is named after Shukra, the planet Venus. It is widely kept for Lakshmi and the Divine Mother.',
        whySpecialHi: 'शुक्रवार माँ लक्ष्मी और देवी दुर्गा का दिन माना जाता है। इस दिन श्रीसूक्त का पाठ और संध्या को घी का दीपक जलाने की परंपरा है।',
    },
    {
        name: 'Saturday',
        sanskrit: 'शनिवार',
        deity: 'Shani and Hanuman',
        deityTitle: 'Shani, associated with patience and the fruits of karma',
        deityIcon: 'diya',
        sacredIcon: 'shani',
        mantra: 'ॐ शं शनैश्चराय नमः (Om Sham Shanaishcharaya Namah)',
        mantraMeaning: 'Salutations to Shani, the slow-moving one.',
        offering: 'A sesame-oil lamp, black sesame seeds, and charity to those in need.',
        practice: 'Light a sesame-oil lamp in the evening, recite the Hanuman Chalisa, and give in charity.',
        whySpecial: 'Saturday (Shanivara) is named after Shani, the planet Saturn. It is kept for Shani and for Hanuman, with lamps of sesame oil and acts of charity.',
        whySpecialHi: 'शनिवार शनिदेव और हनुमान जी का दिन माना जाता है। इस दिन तिल के तेल का दीपक जलाने और दान करने की परंपरा है।',
    },
];

// ---------------------------------------------------------------------------
// Astronomy
// ---------------------------------------------------------------------------

const D2R = Math.PI / 180;
const norm360 = (x: number) => ((x % 360) + 360) % 360;
const jdFromMs = (ms: number) => ms / 86400000 + 2440587.5;
const msFromJd = (jd: number) => (jd - 2440587.5) * 86400000;
/** ΔT = TT − UT, about 69 s in the 2020s; the ephemeris formulas expect Terrestrial Time. */
const DELTA_T_DAYS = 69 / 86400;
const centuries = (jdUt: number) => (jdUt + DELTA_T_DAYS - 2451545.0) / 36525;

/** Nutation in longitude, degrees (main term only). */
const nutationLongitude = (T: number) => -0.00478 * Math.sin((125.04452 - 1934.136261 * T) * D2R);

/** Apparent geocentric tropical longitude of the Sun, degrees. */
export const sunLongitude = (jd: number): number => {
    const T = centuries(jd);
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = (357.52911 + 35999.05029 * T - 0.0001537 * T * T) * D2R;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(M)
        + (0.019993 - 0.000101 * T) * Math.sin(2 * M)
        + 0.000289 * Math.sin(3 * M);
    return norm360(L0 + C - 0.00569 + nutationLongitude(T));
};

// Meeus table 47.A: multiples of D, M, M′, F and the sine coefficient (1e-6 degrees).
const MOON_TERMS: ReadonlyArray<readonly [number, number, number, number, number]> = [
    [0, 0, 1, 0, 6288774], [2, 0, -1, 0, 1274027], [2, 0, 0, 0, 658314], [0, 0, 2, 0, 213618],
    [0, 1, 0, 0, -185116], [0, 0, 0, 2, -114332], [2, 0, -2, 0, 58793], [2, -1, -1, 0, 57066],
    [2, 0, 1, 0, 53322], [2, -1, 0, 0, 45758], [0, 1, -1, 0, -40923], [1, 0, 0, 0, -34720],
    [0, 1, 1, 0, -30383], [2, 0, 0, -2, 15327], [0, 0, 1, 2, -12528], [0, 0, 1, -2, 10980],
    [4, 0, -1, 0, 10675], [0, 0, 3, 0, 10034], [4, 0, -2, 0, 8548], [2, 1, -1, 0, -7888],
    [2, 1, 0, 0, -6766], [1, 0, -1, 0, -5163], [1, 1, 0, 0, 4987], [2, -1, 1, 0, 4036],
    [2, 0, 2, 0, 3994], [4, 0, 0, 0, 3861], [2, 0, -3, 0, 3665], [0, 1, -2, 0, -2689],
    [2, 0, -1, 2, -2602], [2, -1, -2, 0, 2390], [1, 0, 1, 0, -2348], [2, -2, 0, 0, 2236],
    [0, 1, 2, 0, -2120], [0, 2, 0, 0, -2069], [2, -2, -1, 0, 2048], [2, 0, 1, -2, -1773],
    [2, 0, 0, 2, -1595], [4, -1, -1, 0, 1215], [0, 0, 2, 2, -1110], [3, 0, -1, 0, -892],
    [2, 1, 1, 0, -810], [4, -1, -2, 0, 759], [0, 2, -1, 0, -713], [2, 2, -1, 0, -700],
    [2, 1, -2, 0, 691], [2, -1, 0, -2, 596], [4, 0, 1, 0, 549], [0, 0, 4, 0, 537],
    [4, -1, 0, 0, 520], [1, 0, -2, 0, -487], [2, 1, 0, -2, -399], [0, 0, 2, -2, -381],
    [1, 1, 1, 0, 351], [3, 0, -2, 0, -340], [4, 0, -3, 0, 330], [2, -1, 2, 0, 327],
    [0, 2, 1, 0, -323], [1, 1, -1, 0, 299], [2, 0, 3, 0, 294],
];

/** Apparent geocentric tropical longitude of the Moon, degrees. */
export const moonLongitude = (jd: number): number => {
    const T = centuries(jd);
    const T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    const Lp = 218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000;
    const D = 297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000;
    const M = 357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000;
    const Mp = 134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000;
    const F = 93.272095 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    let sum = 0;
    for (const [d, m, mp, f, c] of MOON_TERMS) {
        let term = c * Math.sin((d * D + m * M + mp * Mp + f * F) * D2R);
        if (m === 1 || m === -1) term *= E;
        else if (m === 2 || m === -2) term *= E * E;
        sum += term;
    }
    const A1 = 119.75 + 131.849 * T;
    const A2 = 53.09 + 479264.29 * T;
    sum += 3958 * Math.sin(A1 * D2R) + 1962 * Math.sin((Lp - F) * D2R) + 318 * Math.sin(A2 * D2R);
    return norm360(Lp + sum / 1e6 + nutationLongitude(T));
};

/** Lahiri (Chitrapaksha) ayanamsha, degrees. */
export const lahiriAyanamsha = (jd: number): number => 23.8571 + 1.3969 * centuries(jd);

/** Moon − Sun elongation, 0–360°. */
export const elongation = (jd: number) => norm360(moonLongitude(jd) - sunLongitude(jd));
/** Sidereal (Lahiri) longitude of the Moon, 0–360°. */
export const moonSidereal = (jd: number) => norm360(moonLongitude(jd) - lahiriAyanamsha(jd));

/**
 * First moment after `jd0` when an increasing angle `fn` reaches `boundary` (degrees, mod 360).
 * Steps hourly, then bisects to within a few seconds.
 */
const findCrossing = (fn: (jd: number) => number, jd0: number, boundary: number): number => {
    const v0 = fn(jd0);
    const target = norm360(boundary - v0) || 360;
    const progress = (jd: number) => norm360(fn(jd) - v0);
    const step = 1 / 24;
    let lo = jd0;
    let hi = jd0 + step;
    for (let i = 0; i < 24 * 3 && progress(hi) < target; i++) {
        lo = hi;
        hi += step;
    }
    for (let i = 0; i < 24; i++) {
        const mid = (lo + hi) / 2;
        if (progress(mid) < target) lo = mid; else hi = mid;
    }
    return hi;
};

// --- Sunrise and sunset ---

export interface ReferenceLocation {
    name: string;
    latitude: number;
    longitude: number;
    /** Minutes east of UTC. */
    utcOffsetMinutes: number;
    timeZone: string;
}

export const NEW_DELHI: ReferenceLocation = {
    name: 'New Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    utcOffsetMinutes: 330,
    timeZone: 'Asia/Kolkata',
};

const solarDeclinationAndEoT = (jd: number) => {
    const T = centuries(jd);
    const lambda = sunLongitude(jd) * D2R;
    const omega = (125.04 - 1934.136 * T) * D2R;
    const epsilon = (23.439291 - 0.0130042 * T + 0.00256 * Math.cos(omega)) * D2R;
    const decl = Math.asin(Math.sin(epsilon) * Math.sin(lambda));
    const ra = norm360(Math.atan2(Math.cos(epsilon) * Math.sin(lambda), Math.cos(lambda)) / D2R);
    const L0 = norm360(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
    let eot = L0 - 0.0057183 - ra;
    eot = ((eot + 180) % 360 + 360) % 360 - 180;
    return { decl, eotMinutes: eot * 4 };
};

/** UTC milliseconds of sunrise or sunset on a civil date (y, m 0-based, d) at a location. */
export const sunEvent = (y: number, m: number, d: number, loc: ReferenceLocation, rising: boolean): number => {
    const dayStartUtc = Date.UTC(y, m, d);
    let ms = dayStartUtc + (12 * 60 - loc.utcOffsetMinutes) * 60000;
    const lat = loc.latitude * D2R;
    for (let i = 0; i < 3; i++) {
        const { decl, eotMinutes } = solarDeclinationAndEoT(jdFromMs(ms));
        const cosH = (Math.sin(-0.833 * D2R) - Math.sin(lat) * Math.sin(decl)) / (Math.cos(lat) * Math.cos(decl));
        const H = Math.acos(Math.max(-1, Math.min(1, cosH))) / D2R;
        const noonUtcMin = 720 - 4 * loc.longitude - eotMinutes;
        ms = dayStartUtc + (noonUtcMin + (rising ? -4 * H : 4 * H)) * 60000;
    }
    return ms;
};

// --- Formatting ---

const timeFormatter = (loc: ReferenceLocation) =>
    new Intl.DateTimeFormat('en-US', { timeZone: loc.timeZone, hour: 'numeric', minute: '2-digit', hour12: true });
const weekdayFormatter = (loc: ReferenceLocation) =>
    new Intl.DateTimeFormat('en-US', { timeZone: loc.timeZone, weekday: 'short' });

const formatTime = (ms: number, loc: ReferenceLocation) => timeFormatter(loc).format(new Date(ms));
const formatRange = (a: number, b: number, loc: ReferenceLocation) => `${formatTime(a, loc)} – ${formatTime(b, loc)}`;

/** "11:41 PM" on the same civil day, otherwise "7:05 AM, Thu". */
const formatEnd = (ms: number, dayStartUtc: number, loc: ReferenceLocation) => {
    const localMidnightNext = dayStartUtc + (24 * 60 - loc.utcOffsetMinutes) * 60000;
    const time = formatTime(ms, loc);
    return ms < localMidnightNext ? time : `${time}, ${weekdayFormatter(loc).format(new Date(ms))}`;
};

// ---------------------------------------------------------------------------
// Observances
// ---------------------------------------------------------------------------

const observanceFor = (tithi: number): { name: string; badge: string; note: string } | null => {
    const shukla = tithi <= 15;
    switch (tithi) {
        case 11:
        case 26:
            return { name: `${shukla ? 'Shukla' : 'Krishna'} Ekadashi`, badge: 'Ekadashi', note: 'Ekadashi, the eleventh lunar day, is kept for Vishnu. Many fast from grains and spend the day in prayer.' };
        case 13:
        case 28:
            return { name: 'Pradosha', badge: 'Pradosha', note: 'Trayodashi brings Pradosha, kept for Shiva in the twilight hours around sunset.' };
        case 4:
            return { name: 'Vinayaka Chaturthi', badge: 'Chaturthi', note: 'Vinayaka Chaturthi, the fourth day of the waxing moon, is kept for Ganesha.' };
        case 19:
            return { name: 'Sankashti Chaturthi', badge: 'Chaturthi', note: 'Sankashti Chaturthi, the fourth day of the waning moon, is kept for Ganesha, often with a fast until moonrise.' };
        case 8:
            return { name: 'Durga Ashtami', badge: 'Ashtami', note: 'The eighth day of the waxing moon is kept for Durga.' };
        case 23:
            return { name: 'Kalashtami', badge: 'Ashtami', note: 'The eighth day of the waning moon, Kalashtami, is kept for Bhairava.' };
        case 15:
            return { name: 'Purnima', badge: 'Purnima', note: 'Purnima, the full moon, is a traditional day for Satyanarayana puja, holy baths and charity.' };
        case 29:
            return { name: 'Masik Shivaratri', badge: 'Shivaratri', note: 'Masik Shivaratri falls on the fourteenth day of the waning moon and is kept for Shiva, often with a night vigil.' };
        case 30:
            return { name: 'Amavasya', badge: 'Amavasya', note: 'Amavasya, the new moon, is traditionally a day for remembering ancestors (pitru tarpana) and for quiet reflection.' };
        default:
            return null;
    }
};

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/** Panchang for the civil date of `date` (its local year, month and day), at the reference location. */
export const calculateDayDetails = (date: Date, loc: ReferenceLocation = NEW_DELHI): DaySignificance => {
    const raw = date && !isNaN(new Date(date).getTime()) ? new Date(date) : new Date();
    const y = raw.getFullYear();
    const m = raw.getMonth();
    const dd = raw.getDate();
    const d = new Date(y, m, dd, 12, 0, 0, 0);

    const now = new Date();
    const isToday = y === now.getFullYear() && m === now.getMonth() && dd === now.getDate();

    const dayStartUtc = Date.UTC(y, m, dd);
    const sunriseMs = sunEvent(y, m, dd, loc, true);
    const sunsetMs = sunEvent(y, m, dd, loc, false);
    const jdSunrise = jdFromMs(sunriseMs);

    // Tithi and nakshatra prevailing at sunrise
    const tithiNumber = Math.min(30, Math.floor(elongation(jdSunrise) / 12) + 1);
    const tithiEndsMs = msFromJd(findCrossing(elongation, jdSunrise, tithiNumber * 12));

    const span = 360 / 27;
    const nakIndex = Math.floor(moonSidereal(jdSunrise) / span) % 27;
    const nakshatraEndsMs = msFromJd(findCrossing(moonSidereal, jdSunrise, (nakIndex + 1) * span));

    const isShukla = tithiNumber <= 15;
    const paksha = isShukla ? 'Shukla Paksha (Waxing Moon)' : 'Krishna Paksha (Waning Moon)';
    const pakshaSanskrit = isShukla ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष';

    let tithiNameEn = TITHI_NAMES[(tithiNumber - 1) % 15] ?? 'Pratipada';
    let tithiNameHi = TITHI_NAMES_HI[(tithiNumber - 1) % 15] ?? 'प्रतिपदा';
    if (tithiNumber === 15) { tithiNameEn = 'Purnima'; tithiNameHi = 'पूर्णिमा'; }
    if (tithiNumber === 30) { tithiNameEn = 'Amavasya'; tithiNameHi = 'अमावस्या'; }

    const moonPhase: MoonPhase = tithiNumber === 30 ? 'new' : tithiNumber === 15 ? 'full' : isShukla ? 'waxing' : 'waning';

    const weekday = WEEKDAY_DATA[d.getDay()];
    const observance = observanceFor(tithiNumber);
    const nakshatra = NAKSHATRAS[nakIndex];

    // Muhurta windows from sunrise and sunset
    const dayLength = sunsetMs - sunriseMs;
    const brahmaStart = sunriseMs - 96 * 60000;
    const brahmaEnd = sunriseMs - 48 * 60000;
    const abhijitStart = sunriseMs + (7 * dayLength) / 15;
    const abhijitEnd = sunriseMs + (8 * dayLength) / 15;
    // Rahu kaal: one of eight equal parts of the day (Sun 8th, Mon 2nd, Tue 7th, Wed 5th, Thu 6th, Fri 4th, Sat 3rd)
    const rahuPart = [8, 2, 7, 5, 6, 4, 3][d.getDay()];
    const rahuStart = sunriseMs + ((rahuPart - 1) * dayLength) / 8;
    const rahuEnd = sunriseMs + (rahuPart * dayLength) / 8;

    const muhurats: MuhuratTimes = {
        brahmaMuhurta: formatRange(brahmaStart, brahmaEnd, loc),
        abhijitMuhurat: formatRange(abhijitStart, abhijitEnd, loc),
        rahuKaal: formatRange(rahuStart, rahuEnd, loc),
        godhuliVela: formatRange(sunsetMs - 24 * 60000, sunsetMs + 24 * 60000, loc),
        sunrise: formatTime(sunriseMs, loc),
        sunset: formatTime(sunsetMs, loc),
    };

    const tithiLine = `${isShukla ? 'Shukla' : 'Krishna'} ${tithiNameEn}`;
    const whySpecial = observance
        ? `${observance.note} ${weekday.whySpecial}`
        : `${weekday.whySpecial} The tithi at sunrise is ${tithiLine}, and the Moon is in ${nakshatra} nakshatra.`;
    const whySpecialHi = `${weekday.whySpecialHi} आज ${pakshaSanskrit} की ${tithiNameHi} तिथि है।`;

    return {
        date: d,
        dayNumber: dd,
        weekdayName: weekday.name,
        weekdaySanskrit: weekday.sanskrit,
        tithiNumber,
        tithiName: `${tithiNameHi} (${tithiNameEn})`,
        tithiNameEn,
        tithiNameHi,
        tithiEndsAt: formatEnd(tithiEndsMs, dayStartUtc, loc),
        paksha,
        pakshaSanskrit,
        nakshatra,
        nakshatraEndsAt: formatEnd(nakshatraEndsMs, dayStartUtc, loc),
        moonPhase,
        rulingDeity: weekday.deity,
        rulingDeityTitle: weekday.deityTitle,
        deityColor: '#6B1717',
        deityIcon: weekday.deityIcon,
        sacredIcon: weekday.sacredIcon,
        isSpecialVrata: Boolean(observance),
        vrataName: observance?.name,
        vrataBadge: observance?.badge,
        whySpecial,
        spiritualSignificanceHindi: whySpecialHi,
        recommendedSadhana: {
            mantra: weekday.mantra,
            mantraMeaning: weekday.mantraMeaning,
            sacredOffering: weekday.offering,
            spiritualPractice: weekday.practice,
        },
        muhurats,
        referenceLocation: loc.name,
        isToday,
    };
};

/** Panchang for every day of a month (month is 0-based). */
export const getMonthCalendar = (year: number, month: number): DaySignificance[] => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: DaySignificance[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
        days.push(calculateDayDetails(new Date(year, month, day)));
    }
    return days;
};

export const calculateDaySignificance = calculateDayDetails;

/**
 * The rest of the panchang for one day, built on the Sun and Moon positions
 * exported by vedicCalendar.ts (same ephemeris, same Lahiri ayanamsha, same
 * reference location and sunrise):
 *   - yoga   = floor((sidereal Sun + sidereal Moon) / 13°20′), at sunrise
 *   - karana = half-tithi (6° of Moon − Sun elongation), at sunrise
 *   - lunar month (amanta) = named from the Sun's sidereal sign at the new moon
 *     that began it; adhika when no sankranti falls between two new moons
 *   - Yamaganda and Gulika kaal = fixed eighths of the daytime, by weekday
 * No browser APIs: vite.config.ts imports this at build time.
 */
import {
    sunLongitude,
    lahiriAyanamsha,
    elongation,
    moonSidereal,
    sunEvent,
    NEW_DELHI,
    type ReferenceLocation,
    type DaySignificance,
} from './vedicCalendar';

export const YOGAS = [
    'Vishkambha', 'Priti', 'Ayushman', 'Saubhagya', 'Shobhana', 'Atiganda', 'Sukarma',
    'Dhriti', 'Shula', 'Ganda', 'Vriddhi', 'Dhruva', 'Vyaghata', 'Harshana',
    'Vajra', 'Siddhi', 'Vyatipata', 'Variyana', 'Parigha', 'Shiva', 'Siddha',
    'Sadhya', 'Shubha', 'Shukla', 'Brahma', 'Indra', 'Vaidhriti',
];

const MOVABLE_KARANAS = ['Bava', 'Balava', 'Kaulava', 'Taitila', 'Gara', 'Vanija', 'Vishti'];

export const LUNAR_MONTHS = [
    'Chaitra', 'Vaishakha', 'Jyeshtha', 'Ashadha', 'Shravana', 'Bhadrapada',
    'Ashwin', 'Kartika', 'Margashirsha', 'Pausha', 'Magha', 'Phalguna',
];

const norm360 = (x: number) => ((x % 360) + 360) % 360;
const jdFromMs = (ms: number) => ms / 86400000 + 2440587.5;
const msFromJd = (jd: number) => (jd - 2440587.5) * 86400000;

const sunSidereal = (jd: number) => norm360(sunLongitude(jd) - lahiriAyanamsha(jd));
const yogaAngle = (jd: number) => norm360(sunSidereal(jd) + moonSidereal(jd));

/** First moment after jd0 when an increasing angle reaches `boundary` (same method as vedicCalendar). */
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

/** Moment of the new moon nearest `jd` (Moon − Sun elongation = 0). */
const newMoonNear = (jd: number): number => {
    let t = jd;
    for (let i = 0; i < 10; i++) {
        const signed = ((elongation(t) + 180) % 360) - 180;
        t -= signed / 12.19;
    }
    return t;
};

const timeFormat = (loc: ReferenceLocation) =>
    new Intl.DateTimeFormat('en-US', { timeZone: loc.timeZone, hour: 'numeric', minute: '2-digit', hour12: true });
const weekdayFormat = (loc: ReferenceLocation) =>
    new Intl.DateTimeFormat('en-US', { timeZone: loc.timeZone, weekday: 'short' });

export interface TimeWindow {
    start: number;
    end: number;
    label: string;
}

export interface PanchangExtras {
    sunriseMs: number;
    sunsetMs: number;
    /** e.g. "10 h 21 m" */
    dayLength: string;
    /** Moon − Sun elongation at sunrise, degrees (for drawing the phase). */
    elongationAtSunrise: number;
    yoga: string;
    yogaEndsAt: string;
    karana: string;
    karanaEndsAt: string;
    /** Amanta month (new moon to new moon), e.g. "Margashirsha" or "Adhika Jyeshtha". */
    amantaMonth: string;
    /** Purnimanta month (full moon to full moon); omitted in an adhika month. */
    purnimantaMonth?: string;
    isAdhika: boolean;
    rahuKaal: TimeWindow;
    yamaganda: TimeWindow;
    gulika: TimeWindow;
    abhijit: TimeWindow;
}

/** Extra panchang values for the civil date of `date` at the reference location. */
export const calculatePanchangExtras = (date: Date, loc: ReferenceLocation = NEW_DELHI): PanchangExtras => {
    const y = date.getFullYear();
    const m = date.getMonth();
    const d = date.getDate();
    const dow = new Date(y, m, d, 12).getDay();
    const dayStartUtc = Date.UTC(y, m, d);
    const localMidnightNext = dayStartUtc + (24 * 60 - loc.utcOffsetMinutes) * 60000;

    const fmt = timeFormat(loc);
    const wk = weekdayFormat(loc);
    const time = (ms: number) => fmt.format(new Date(ms));
    const endLabel = (ms: number) => (ms < localMidnightNext ? time(ms) : `${time(ms)}, ${wk.format(new Date(ms))}`);
    const windowOf = (start: number, end: number): TimeWindow => ({ start, end, label: `${time(start)} – ${time(end)}` });

    const sunriseMs = sunEvent(y, m, d, loc, true);
    const sunsetMs = sunEvent(y, m, d, loc, false);
    const jd = jdFromMs(sunriseMs);
    const dayLen = sunsetMs - sunriseMs;
    const minutes = Math.round(dayLen / 60000);

    // Yoga
    const yogaSpan = 360 / 27;
    const yogaIndex = Math.floor(yogaAngle(jd) / yogaSpan) % 27;
    const yogaEnd = msFromJd(findCrossing(yogaAngle, jd, (yogaIndex + 1) * yogaSpan));

    // Karana (60 half-tithis per lunar month)
    const elong = elongation(jd);
    const k = Math.floor(elong / 6) % 60;
    const karana = k === 0 ? 'Kimstughna' : k >= 57 ? ['Shakuni', 'Chatushpada', 'Naga'][k - 57] : MOVABLE_KARANAS[(k - 1) % 7];
    const karanaEnd = msFromJd(findCrossing(elongation, jd, (k + 1) * 6));

    // Lunar month, from the new moons either side of sunrise
    const prevNewMoon = newMoonNear(jd - elong / 12.19);
    const nextNewMoon = newMoonNear(jd + (360 - elong) / 12.19);
    const signAtStart = Math.floor(sunSidereal(prevNewMoon) / 30);
    const signAtEnd = Math.floor(sunSidereal(nextNewMoon) / 30);
    const isAdhika = signAtStart === signAtEnd;
    const monthIndex = (signAtStart + 1) % 12;
    const amantaMonth = `${isAdhika ? 'Adhika ' : ''}${LUNAR_MONTHS[monthIndex]}`;
    const shukla = elong < 180;
    const purnimantaMonth = isAdhika ? undefined : LUNAR_MONTHS[shukla ? monthIndex : (monthIndex + 1) % 12];

    // Eighths of the daytime: Rahu, Yamaganda, Gulika (Sunday first)
    const part = (n: number) => windowOf(sunriseMs + ((n - 1) * dayLen) / 8, sunriseMs + (n * dayLen) / 8);

    return {
        sunriseMs,
        sunsetMs,
        dayLength: `${Math.floor(minutes / 60)} h ${minutes % 60} m`,
        elongationAtSunrise: elong,
        yoga: YOGAS[yogaIndex],
        yogaEndsAt: endLabel(yogaEnd),
        karana,
        karanaEndsAt: endLabel(karanaEnd),
        amantaMonth,
        purnimantaMonth,
        isAdhika,
        rahuKaal: part([8, 2, 7, 5, 6, 4, 3][dow]),
        yamaganda: part([5, 4, 3, 2, 1, 7, 6][dow]),
        gulika: part([7, 6, 5, 4, 3, 2, 1][dow]),
        abhijit: windowOf(sunriseMs + (7 * dayLen) / 15, sunriseMs + (8 * dayLen) / 15),
    };
};

/** "Shukla Dwitiya", or just "Purnima" / "Amavasya". */
export const tithiLabel = (day: DaySignificance): string =>
    day.tithiNumber === 15 || day.tithiNumber === 30
        ? day.tithiNameEn
        : `${day.tithiNumber <= 15 ? 'Shukla' : 'Krishna'} ${day.tithiNameEn}`;

/** One-sentence summary for meta descriptions (client and prerendered pages). */
export const panchangSummary = (day: DaySignificance, ex: PanchangExtras): string =>
    `${ex.amantaMonth} ${tithiLabel(day)} tithi until ${day.tithiEndsAt}, ${day.nakshatra} nakshatra until ${day.nakshatraEndsAt}, ${ex.yoga} yoga.`
    + `${day.vrataName ? ` ${day.vrataName}.` : ''}`
    + ` Sunrise ${day.muhurats.sunrise}, sunset ${day.muhurats.sunset}, Rahu kaal ${day.muhurats.rahuKaal}. New Delhi (IST).`;

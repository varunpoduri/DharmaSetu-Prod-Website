import React, { useEffect, useMemo, useState } from 'react';
import { calculateDayDetails, type DaySignificance, type MoonPhase } from '../utils/vedicCalendar';
import { calculatePanchangExtras, panchangSummary, tithiLabel, type TimeWindow } from '../utils/panchangExtras';
import { navigate, parseDateKey, toDateKey, todayKeyIST, formatLongDate, panchangTitle } from '../routes';
import { SacredIcon, IconMedallion, SectionHeading, OrnamentDivider, Badge, type SacredIconName } from './sacred';
import { FaqSection } from '../seo/FaqSection';
import { PAGE_FAQS } from '../seo/faqs';

/**
 * One day's panchang at its own address: /panchang (today in India) and
 * /panchang/YYYY-MM-DD. Values come from utils/vedicCalendar (tithi, nakshatra,
 * sun times, muhurtas, vrata) and utils/panchangExtras (yoga, karana, lunar month,
 * Yamaganda, Gulika), all for New Delhi (IST).
 */

const DEVANAGARI: React.CSSProperties = { fontFamily: "'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', serif" };
const EYEBROW = 'text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink';
const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const MOON_ICON: Record<MoonPhase, SacredIconName> = {
    new: 'new-moon',
    full: 'full-moon',
    waxing: 'crescent-moon',
    waning: 'crescent-moon',
};

const addDays = (date: Date, n: number) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + n, 12);
const shortDate = (date: Date) => `${SHORT_WEEKDAYS[date.getDay()]} ${date.getDate()} ${SHORT_MONTHS[date.getMonth()]}`;

const splitMantra = (text: string) => {
    const match = text.match(/^(.*?)\s*\((.*)\)\s*$/);
    return match ? { script: match[1], roman: match[2] } : { script: text, roman: '' };
};

/** Client-side link to another day: a real <a href> that navigates without a reload. */
const dayLinkHandler = (key: string | null) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigate('panchang', key);
};
const dayHref = (key: string | null) => (key ? `/panchang/${key}` : '/panchang');

// --- Festivals listed in public/data/festivals.json ---------------------------

interface FestivalEntry { name: string; date: string; description?: string }
let festivalsRequest: Promise<FestivalEntry[]> | null = null;
const loadFestivals = () => {
    festivalsRequest ??= fetch('/data/festivals.json')
        .then(r => (r.ok ? r.json() : []))
        .then(d => (Array.isArray(d) ? (d as FestivalEntry[]) : []))
        .catch(() => []);
    return festivalsRequest;
};

// --- Moon at sunrise: the 30 tithis as a ring, with the actual phase drawn inside ---

const polar = (cx: number, cy: number, r: number, deg: number) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

const TithiWheel = ({ tithi, elongationDeg, label }: { tithi: number; elongationDeg: number; label: string }) => {
    const size = 240;
    const c = size / 2;
    const R = 102;
    const moonR = 40;
    const e = (elongationDeg * Math.PI) / 180;
    const waxing = elongationDeg < 180;
    const crescent = Math.cos(e) > 0;
    const rx = Math.abs(Math.cos(e)) * moonR;
    const top = `${c} ${c - moonR}`;
    const bottom = `${c} ${c + moonR}`;
    const lit = `M ${top} A ${moonR} ${moonR} 0 0 ${waxing ? 1 : 0} ${bottom} A ${rx} ${moonR} 0 0 ${crescent ? (waxing ? 0 : 1) : (waxing ? 1 : 0)} ${top} Z`;
    const [mx, my] = polar(c, c, R + 13, elongationDeg);

    return (
        <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-[200px] sm:w-[240px]" role="img" aria-label={label}>
            {Array.from({ length: 30 }, (_, i) => {
                const [x1, y1] = polar(c, c, R, i * 12 + 0.8);
                const [x2, y2] = polar(c, c, R, (i + 1) * 12 - 0.8);
                const current = i + 1 === tithi;
                const stroke = current ? '#E7C056' : i < 15 ? 'rgba(255,253,249,0.34)' : 'rgba(255,253,249,0.14)';
                return (
                    <path
                        key={i}
                        d={`M ${x1} ${y1} A ${R} ${R} 0 0 1 ${x2} ${y2}`}
                        fill="none"
                        stroke={stroke}
                        strokeWidth={current ? 16 : 12}
                        strokeLinecap="butt"
                    />
                );
            })}
            <circle cx={mx} cy={my} r={3.5} fill="#E7C056" />
            <text x={c} y={c - 58} textAnchor="middle" fontSize="9" letterSpacing="2" fill="rgba(255,253,249,0.7)">AMAVASYA</text>
            <text x={c} y={c + 66} textAnchor="middle" fontSize="9" letterSpacing="2" fill="rgba(255,253,249,0.7)">PURNIMA</text>
            <circle cx={c} cy={c} r={moonR} fill="#2A0215" stroke="rgba(231,192,86,0.45)" strokeWidth="1" />
            <path d={lit} fill="#F6E9C4" />
        </svg>
    );
};

// --- Daytime bar: sunrise to sunset in eighths, with the muhurta windows on it ---

interface MuhurtaWindow extends TimeWindow { key: string; name: string; swatch: string; favourable: boolean; note: string; onBar: boolean }

const DayBar = ({ sunrise, sunset, windows, nowMs }: { sunrise: number; sunset: number; windows: MuhurtaWindow[]; nowMs: number | null }) => {
    const span = sunset - sunrise;
    const pct = (ms: number) => `${Math.max(0, Math.min(100, ((ms - sunrise) / span) * 100))}%`;
    return (
        <div aria-hidden="true">
            <div className="relative h-11 overflow-hidden rounded-full border border-ds-border bg-ds-ivory">
                {Array.from({ length: 7 }, (_, i) => (
                    <span key={i} className="absolute inset-y-2 w-px bg-ds-border" style={{ left: `${((i + 1) / 8) * 100}%` }} />
                ))}
                {windows.filter(w => w.onBar).map(w => (
                    <span
                        key={w.key}
                        className={`absolute inset-y-0 ${w.swatch}`}
                        style={{ left: pct(w.start), width: `calc(${pct(w.end)} - ${pct(w.start)})` }}
                    />
                ))}
                {nowMs !== null && nowMs > sunrise && nowMs < sunset ? (
                    <span className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-ds-maroon" style={{ left: pct(nowMs) }} />
                ) : null}
            </div>
        </div>
    );
};

// --- Page ----------------------------------------------------------------------

export const PanchangPage = ({ id }: { id?: string | null }) => {
    const todayKey = todayKeyIST();
    const date = parseDateKey(id ?? todayKey);
    if (!date) return <InvalidDate raw={id ?? ''} />;
    return <PanchangDay date={date} todayKey={todayKey} onTodayRoute={!id} />;
};

const InvalidDate = ({ raw }: { raw: string }) => {
    useEffect(() => { document.title = 'Panchang — date not found | Dharma Setu'; }, []);
    return (
        <div className="min-h-full bg-ds-parchment px-4 pb-32 pt-12 md:px-8 md:pb-16">
            <div className="mx-auto max-w-xl rounded-2xl border border-ds-border bg-white p-8 text-center shadow-ds-1">
                <IconMedallion icon="calendar-panchang" size="md" className="mx-auto" />
                <h1 className="mt-4 font-cormorant text-3xl font-semibold text-ds-text">This date could not be read</h1>
                <p className="mt-3 text-ds-text-muted">
                    &ldquo;{raw}&rdquo; is not a date we can show. Panchang pages use the form /panchang/YYYY-MM-DD,
                    for example /panchang/2026-12-10, for dates from 1900 to 2100.
                </p>
                <a href="/panchang" onClick={dayLinkHandler(null)} className="btn-primary mt-6">Open today&rsquo;s panchang</a>
            </div>
        </div>
    );
};

const PanchangDay = ({ date, todayKey, onTodayRoute }: { date: Date; todayKey: string; onTodayRoute: boolean }) => {
    const key = toDateKey(date);
    const isToday = key === todayKey;
    const day = useMemo(() => calculateDayDetails(date), [key]); // eslint-disable-line react-hooks/exhaustive-deps
    const extras = useMemo(() => calculatePanchangExtras(date), [key]); // eslint-disable-line react-hooks/exhaustive-deps
    const prev = addDays(date, -1);
    const next = addDays(date, 1);
    const weekStart = addDays(date, -date.getDay());
    const week = useMemo(
        () => Array.from({ length: 7 }, (_, i) => {
            const d = addDays(weekStart, i);
            const info: DaySignificance = calculateDayDetails(d);
            return { key: toDateKey(d), date: d, info };
        }),
        [toDateKey(weekStart)], // eslint-disable-line react-hooks/exhaustive-deps
    );

    const [festivals, setFestivals] = useState<FestivalEntry[]>([]);
    useEffect(() => {
        let cancelled = false;
        loadFestivals().then(all => {
            if (cancelled) return;
            setFestivals(all.filter(f => {
                const parsed = new Date(f.date);
                return !isNaN(parsed.getTime()) && toDateKey(parsed) === key;
            }));
        });
        return () => { cancelled = true; };
    }, [key]);

    const summary = panchangSummary(day, extras);
    // The app shell sets the generic head tags first; this runs after it.
    useEffect(() => {
        const timer = window.setTimeout(() => {
            document.title = panchangTitle(date);
            document.head.querySelector('meta[name="description"]')?.setAttribute('content', summary);
            document.head.querySelector('meta[property="og:description"]')?.setAttribute('content', summary);
        }, 0);
        return () => window.clearTimeout(timer);
    }, [key, summary]); // eslint-disable-line react-hooks/exhaustive-deps

    const [copied, setCopied] = useState(false);
    const copyLink = () => {
        const url = `${window.location.origin}/panchang/${key}`;
        navigator.clipboard?.writeText(url).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2500);
        }).catch(() => { /* clipboard unavailable */ });
    };

    const tithi = tithiLabel(day);
    const pakshaShort = day.tithiNumber <= 15 ? 'Shukla' : 'Krishna';
    const mantra = splitMantra(day.recommendedSadhana.mantra);
    const isWednesday = date.getDay() === 3;

    const angas: { hi: string; en: string; icon: SacredIconName; value: string; detail: string; sub?: string }[] = [
        { hi: 'तिथि', en: 'Tithi', icon: MOON_ICON[day.moonPhase], value: tithi, detail: `Until ${day.tithiEndsAt}`, sub: `${pakshaShort} paksha · lunar day ${((day.tithiNumber - 1) % 15) + 1} of 15` },
        { hi: 'वार', en: 'Vara', icon: day.sacredIcon, value: day.weekdayName, detail: day.rulingDeity, sub: day.weekdaySanskrit },
        { hi: 'नक्षत्र', en: 'Nakshatra', icon: 'navagraha', value: day.nakshatra, detail: `Until ${day.nakshatraEndsAt}` },
        { hi: 'योग', en: 'Yoga', icon: 'sun', value: extras.yoga, detail: `Until ${extras.yogaEndsAt}` },
        { hi: 'करण', en: 'Karana', icon: 'hourglass-muhurat', value: extras.karana, detail: `Until ${extras.karanaEndsAt}` },
    ];

    const windows: MuhurtaWindow[] = [
        { key: 'brahma', name: 'Brahma muhurta', start: 0, end: 0, label: day.muhurats.brahmaMuhurta, swatch: 'bg-ds-gold/40', favourable: true, note: 'Before dawn, for meditation and study', onBar: false },
        { key: 'abhijit', name: 'Abhijit muhurta', ...extras.abhijit, label: day.muhurats.abhijitMuhurat, swatch: 'bg-ds-gold', favourable: !isWednesday, note: isWednesday ? 'Around midday; traditionally not used on Wednesdays' : 'Around midday, for beginning important work', onBar: true },
        { key: 'godhuli', name: 'Godhuli', start: 0, end: 0, label: day.muhurats.godhuliVela, swatch: 'bg-ds-gold/40', favourable: true, note: 'Around sunset, for evening prayer', onBar: false },
        { key: 'rahu', name: 'Rahu kaal', ...extras.rahuKaal, label: day.muhurats.rahuKaal, swatch: 'bg-ds-darkpink', favourable: false, note: 'Traditionally avoided for new work', onBar: true },
        { key: 'yamaganda', name: 'Yamaganda', ...extras.yamaganda, swatch: 'bg-ds-mocha', favourable: false, note: 'Traditionally avoided for travel and new work', onBar: true },
        { key: 'gulika', name: 'Gulika kaal', ...extras.gulika, swatch: 'bg-ds-mocha/45', favourable: false, note: 'Traditionally avoided for auspicious beginnings', onBar: true },
    ];

    const wheelLabel = `Moon at sunrise: ${tithi}, tithi ${day.tithiNumber} of 30, ${day.tithiNumber <= 15 ? 'waxing' : 'waning'}.`;
    const observances = [
        ...(day.isSpecialVrata && day.vrataName ? [{ name: day.vrataName, kind: 'Vrata' }] : []),
        ...festivals.map(f => ({ name: f.name, kind: 'Festival' })),
    ];

    return (
        <div className="min-h-full bg-ds-parchment pb-32 text-ds-text lining-nums md:pb-16">
            {/* Hero: the date, its month and paksha, and the Moon at sunrise */}
            <section id="today" aria-labelledby="panchang-day-title" className="scroll-mt-6 bg-ds-darkpink text-ds-ivory">
                <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-8 pt-10 sm:px-6 md:grid-cols-[1fr_auto] md:gap-12 md:px-8 md:pb-10 md:pt-14">
                    <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-ds-gold sm:text-xs">
                            <span>Panchang · New Delhi (IST)</span>
                            {isToday ? <span className="rounded-full border border-ds-gold/50 px-2.5 py-0.5 tracking-[0.18em]">Today</span> : null}
                        </p>
                        <h1 id="panchang-day-title" className="mt-4 font-cormorant font-semibold leading-[1.05] text-ds-ivory">
                            <span className="block text-2xl text-[#EADFCB] sm:text-3xl">{day.weekdayName}</span>
                            <span className="block text-[2.6rem] sm:text-6xl">{date.getDate()} {formatLongDate(date).split(' ').slice(2).join(' ')}</span>
                        </h1>
                        <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-lg text-[#EADFCB]">
                            <span lang="hi" style={DEVANAGARI} className="text-ds-gold">{day.weekdaySanskrit}</span>
                            <span aria-hidden="true" className="text-ds-gold/60">·</span>
                            <span>{extras.amantaMonth}, {pakshaShort} paksha</span>
                        </p>
                        <p className="mt-1 text-sm text-[#EADFCB]/85">
                            {extras.purnimantaMonth && extras.purnimantaMonth !== extras.amantaMonth
                                ? <>Amanta month {extras.amantaMonth}; purnimanta (north Indian) month {extras.purnimantaMonth}. </>
                                : <>Lunar month {extras.amantaMonth} in both amanta and purnimanta reckoning. </>}
                            Day of {day.rulingDeity}.
                        </p>
                        {observances.length ? (
                            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Observances">
                                {observances.map(o => (
                                    <li key={o.name} className="inline-flex items-center gap-2 rounded-full bg-ds-gold px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-ds-darkpink">
                                        <SacredIcon name={o.kind === 'Vrata' ? MOON_ICON[day.moonPhase] : 'diya'} size={14} />
                                        {o.name}
                                    </li>
                                ))}
                            </ul>
                        ) : null}
                    </div>
                    <figure className="flex flex-col items-center gap-3 justify-self-center">
                        <TithiWheel tithi={day.tithiNumber} elongationDeg={extras.elongationAtSunrise} label={wheelLabel} />
                        <figcaption className="text-center">
                            <span className="block font-cormorant text-2xl font-semibold text-ds-ivory">{tithi}</span>
                            <span className="block text-xs uppercase tracking-[0.2em] text-[#EADFCB]/80">Moon at sunrise · tithi {day.tithiNumber} of 30</span>
                        </figcaption>
                    </figure>
                </div>

                {/* Day navigation */}
                <nav aria-label="Choose a day" className="border-t border-ds-gold/20">
                    <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-4 sm:px-6 md:px-8">
                        <a href={dayHref(toDateKey(prev))} onClick={dayLinkHandler(toDateKey(prev))} className="btn-ghost-dark btn-sm" rel="prev">
                            <span aria-hidden="true">&larr;</span> <span className="sr-only">Previous day, </span>{shortDate(prev)}
                        </a>
                        <a href={dayHref(toDateKey(next))} onClick={dayLinkHandler(toDateKey(next))} className="btn-ghost-dark btn-sm order-2 sm:order-none" rel="next">
                            <span className="sr-only">Next day, </span>{shortDate(next)} <span aria-hidden="true">&rarr;</span>
                        </a>
                        <div className="order-3 flex w-full items-center gap-3 sm:order-none sm:ml-auto sm:w-auto">
                            <label htmlFor="panchang-date" className="text-xs font-semibold uppercase tracking-[0.18em] text-ds-gold">Go to date</label>
                            <input
                                id="panchang-date"
                                type="date"
                                min="1900-01-01"
                                max="2100-12-31"
                                value={key}
                                onChange={e => { if (parseDateKey(e.target.value)) navigate('panchang', e.target.value); }}
                                className="h-9 min-w-0 flex-1 rounded-full border border-ds-gold/50 bg-white/10 px-4 text-sm text-ds-ivory [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold sm:flex-none"
                            />
                            <a
                                href="/panchang"
                                onClick={dayLinkHandler(null)}
                                className="btn-on-dark btn-sm"
                                aria-current={onTodayRoute ? 'page' : undefined}
                            >
                                Today
                            </a>
                        </div>
                    </div>
                </nav>
            </section>

            <div className="mx-auto max-w-6xl space-y-14 px-4 pt-8 sm:px-6 md:px-8 md:pt-10">
                {/* This week */}
                <nav id="week" aria-label="This week" className="scroll-mt-6">
                    <ul className="grid grid-cols-7 gap-1.5 sm:gap-3">
                        {week.map(w => {
                            const active = w.key === key;
                            const isTodayCell = w.key === todayKey;
                            return (
                                <li key={w.key}>
                                    <a
                                        href={dayHref(w.key)}
                                        onClick={dayLinkHandler(w.key)}
                                        aria-current={active ? 'date' : undefined}
                                        aria-label={`${formatLongDate(w.date)}: ${tithiLabel(w.info)}${isTodayCell ? ' (today)' : ''}`}
                                        className={`flex h-full flex-col items-center gap-1 rounded-xl border px-1 py-2.5 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2 sm:py-3 ${
                                            active
                                                ? 'border-ds-maroon bg-ds-maroon text-ds-ivory'
                                                : 'border-ds-border bg-white text-ds-text hover:border-ds-gold-ink/40 hover:bg-ds-ivory'
                                        }`}
                                    >
                                        <span className={`text-[10px] font-semibold uppercase tracking-[0.14em] sm:text-[11px] ${active ? 'text-ds-gold' : 'text-ds-gold-ink'}`}>
                                            {SHORT_WEEKDAYS[w.date.getDay()]}
                                        </span>
                                        <span className="font-cormorant text-2xl font-semibold leading-none sm:text-3xl">{w.date.getDate()}</span>
                                        <SacredIcon name={MOON_ICON[w.info.moonPhase]} size={14} className={active ? 'text-ds-gold' : 'text-ds-gold-ink'} />
                                        <span className={`hidden text-[11px] leading-tight sm:block ${active ? 'text-[#EADFCB]' : 'text-ds-text-muted'}`}>{w.info.tithiNameEn}</span>
                                        {isTodayCell ? <span className={`h-1 w-1 rounded-full ${active ? 'bg-ds-gold' : 'bg-ds-maroon'}`} aria-hidden="true" /> : null}
                                    </a>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {/* The five limbs */}
                <section id="five-limbs" aria-labelledby="pancha-anga" className="scroll-mt-6">
                    <SectionHeading
                        id="pancha-anga"
                        eyebrow="Pancha anga"
                        title="The five limbs of the day"
                        subtitle="Each is taken at sunrise in New Delhi, with the time it gives way to the next."
                        align="left"
                    />
                    <dl className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                        {angas.map(a => (
                            <div key={a.en} className="flex flex-col rounded-2xl border border-ds-border bg-white p-5 shadow-ds-1">
                                <div className="flex items-center justify-between gap-2">
                                    <dt className={EYEBROW}>
                                        {a.en} <span lang="hi" style={DEVANAGARI} className="ml-1 text-xs normal-case tracking-normal">{a.hi}</span>
                                    </dt>
                                    <SacredIcon name={a.icon} size={20} className="shrink-0 text-ds-gold-ink" />
                                </div>
                                <dd className="mt-3 font-cormorant text-[1.65rem] font-semibold leading-tight text-ds-text">{a.value}</dd>
                                <dd className="mt-1 text-sm font-medium tabular-nums text-ds-maroon">{a.detail}</dd>
                                {a.sub ? <dd lang={a.en === 'Vara' ? 'hi' : undefined} style={a.en === 'Vara' ? DEVANAGARI : undefined} className="mt-auto pt-3 text-xs text-ds-text-muted">{a.sub}</dd> : null}
                            </div>
                        ))}
                    </dl>
                </section>

                {/* Sun and muhurtas */}
                <section id="muhurtas" aria-labelledby="panchang-muhurta" className="scroll-mt-6 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
                    <div>
                        <SectionHeading id="panchang-muhurta" eyebrow="Surya" title="Sun and muhurtas" align="left" />
                        <dl className="mt-8 grid grid-cols-3 gap-3">
                            {[
                                { label: 'Sunrise', icon: 'sunrise' as SacredIconName, value: day.muhurats.sunrise },
                                { label: 'Sunset', icon: 'sun' as SacredIconName, value: day.muhurats.sunset },
                                { label: 'Daylight', icon: 'hourglass-muhurat' as SacredIconName, value: extras.dayLength },
                            ].map(s => (
                                <div key={s.label} className="rounded-2xl border border-ds-border bg-white p-4">
                                    <SacredIcon name={s.icon} size={20} className="text-ds-gold-ink" />
                                    <dt className={`${EYEBROW} mt-2`}>{s.label}</dt>
                                    <dd className="mt-1 font-cormorant text-xl font-semibold tabular-nums text-ds-text sm:text-2xl">{s.value}</dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-4 text-sm leading-relaxed text-ds-text-muted">
                            The daytime is divided into eight equal parts. Rahu kaal, Yamaganda and Gulika each fall in one part,
                            set by the weekday; Abhijit is the eighth of fifteen muhurtas, around local noon.
                        </p>
                    </div>

                    <div className="lg:pt-2">
                        <p className={EYEBROW}>Sunrise to sunset</p>
                        <div className="mt-3">
                            <DayBar sunrise={extras.sunriseMs} sunset={extras.sunsetMs} windows={windows} nowMs={isToday ? Date.now() : null} />
                            <div className="mt-2 flex justify-between text-xs tabular-nums text-ds-text-muted">
                                <span>{day.muhurats.sunrise}</span>
                                {isToday ? <span className="flex items-center gap-1.5"><span className="h-3 w-[3px] bg-ds-maroon" aria-hidden="true" />Now</span> : null}
                                <span>{day.muhurats.sunset}</span>
                            </div>
                        </div>
                        <ul className="mt-6 divide-y divide-ds-border rounded-2xl border border-ds-border bg-white">
                            {windows.map(w => (
                                <li key={w.key} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5">
                                    <span className={`h-3.5 w-3.5 shrink-0 rounded-sm ${w.swatch}`} aria-hidden="true" />
                                    <div className="min-w-0 flex-1">
                                        <p className="font-semibold text-ds-text">{w.name}</p>
                                        <p className="text-xs text-ds-text-muted">{w.note}</p>
                                    </div>
                                    <div className="flex w-full items-center justify-between gap-3 pl-[1.875rem] sm:w-auto sm:pl-0">
                                        <span className="text-sm tabular-nums text-ds-text">{w.label}</span>
                                        <Badge tone={w.favourable ? 'gold' : 'darkpink'}>{w.favourable ? 'Favourable' : 'Avoid'}</Badge>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>

                {/* Observances and the day's deity */}
                <section id="observance" aria-labelledby="panchang-observance" className="scroll-mt-6 rounded-2xl border border-ds-border bg-white p-6 shadow-ds-1 sm:p-8">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                        <IconMedallion icon={day.sacredIcon} size="md" />
                        <div className="min-w-0">
                            <p className={EYEBROW}>{observances.length ? 'Observance of the day' : 'Deity of the day'}</p>
                            <h2 id="panchang-observance" className="mt-1 font-cormorant text-3xl font-semibold leading-tight text-ds-text">
                                {observances.length ? observances.map(o => o.name).join(' · ') : day.rulingDeity}
                            </h2>
                            <p className="mt-1 text-sm text-ds-text-muted">{day.rulingDeity}: {day.rulingDeityTitle}</p>
                        </div>
                    </div>
                    <OrnamentDivider width={160} className="my-6 -ml-1" />
                    <div className="grid gap-8 lg:grid-cols-2">
                        <div className="space-y-3">
                            <p className="leading-relaxed text-ds-text">{day.whySpecial}</p>
                            <p lang="hi" style={DEVANAGARI} className="leading-relaxed text-ds-text-muted">{day.spiritualSignificanceHindi}</p>
                            {festivals.map(f => f.description ? (
                                <p key={f.name} className="leading-relaxed text-ds-text"><strong className="font-semibold">{f.name}.</strong> {f.description}</p>
                            ) : null)}
                        </div>
                        <div className="rounded-xl bg-ds-parchment p-5">
                            <p className={EYEBROW}>Mantra for the day</p>
                            <p lang="sa" style={DEVANAGARI} className="mt-2 text-xl font-semibold text-ds-maroon">{mantra.script}</p>
                            {mantra.roman ? <p className="text-sm text-ds-text">{mantra.roman}</p> : null}
                            <p className="mt-1 text-sm text-ds-text-muted">{day.recommendedSadhana.mantraMeaning}</p>
                            <dl className="mt-4 grid gap-4 border-t border-ds-border pt-4 sm:grid-cols-2">
                                <div>
                                    <dt className={EYEBROW}>Offering</dt>
                                    <dd className="mt-1 text-sm leading-relaxed text-ds-text">{day.recommendedSadhana.sacredOffering}</dd>
                                </div>
                                <div>
                                    <dt className={EYEBROW}>Practice</dt>
                                    <dd className="mt-1 text-sm leading-relaxed text-ds-text">{day.recommendedSadhana.spiritualPractice}</dd>
                                </div>
                            </dl>
                        </div>
                    </div>
                </section>

                {/* Questions (same Q&As as the FAQPage structured data on /panchang) */}
                <FaqSection faqs={PAGE_FAQS.panchang} subtitle="The five limbs of the Panchang, and how these values are calculated." />

                {/* Method note and sharing */}
                <footer className="flex flex-col gap-4 border-t border-ds-border pt-6 sm:flex-row sm:items-start sm:justify-between">
                    <div className="max-w-2xl text-sm leading-relaxed text-ds-text-muted">
                        <p className="font-semibold text-ds-text">Calculated for New Delhi (IST). Times are approximate.</p>
                        <p className="mt-1">
                            Tithi, nakshatra, yoga and karana come from the positions of the Sun and Moon with the Lahiri ayanamsha.
                            Sunrise and muhurta times change by a few minutes to over an hour elsewhere in India. For vratas and
                            ceremonies, follow your local panchang or priest.
                        </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                        <button type="button" onClick={copyLink} className="btn-secondary btn-sm">
                            <SacredIcon name="scroll" size={16} /> Copy link to this day
                        </button>
                        <span role="status" className="text-xs text-ds-text-muted">{copied ? 'Link copied' : ''}</span>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default PanchangPage;

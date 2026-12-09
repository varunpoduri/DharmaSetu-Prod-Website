import React, { useRef, useEffect, useState, useMemo } from 'react';
import { I18nContent, Language } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { getDailySloka } from '../services/aiService';
import { calculateDayDetails, type MoonPhase } from '../utils/vedicCalendar';
import { SacredIcon, IconMedallion, Badge, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';
import { oldDayCopy } from '../utils/vedicCalendarOldCopy';
import { navigate, toDateKey } from '../routes';

interface PanchangModalProps {
    onClose: () => void;
    t: I18nContent;
    language: Language;
}

interface DailySloka {
    sloka_devanagari: string;
    sloka_transliteration: string;
    meaning: string;
}

const DEVANAGARI: React.CSSProperties = { fontFamily: "'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', serif" };
const EYEBROW = 'text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink';

const MOON_ICON: Record<MoonPhase, SacredIconName> = {
    new: 'new-moon',
    full: 'full-moon',
    waxing: 'crescent-moon',
    waning: 'crescent-moon',
};

/** Splits "ॐ नमः शिवाय (Om Namah Shivaya)" into script and transliteration. */
const splitMantra = (text: string) => {
    const match = text.match(/^(.*?)\s*\((.*)\)\s*$/);
    return match ? { script: match[1], roman: match[2] } : { script: text, roman: '' };
};

export const PanchangModal = ({ onClose, language }: PanchangModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    const [sloka, setSloka] = useState<DailySloka | null>(null);
    const [loadingSloka, setLoadingSloka] = useState(true);

    const { isOld } = useContentVersion();
    const today = useMemo(() => calculateDayDetails(new Date()), []);
    // Old / New comparison: the original descriptive copy, built on the same (corrected) tithi and nakshatra
    const old = useMemo(() => oldDayCopy(today), [today]);
    const mantra = splitMantra(isOld ? old.mantra : today.recommendedSadhana.mantra);
    const dateLabel = today.date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const pakshaShort = today.tithiNumber <= 15 ? 'Shukla' : 'Krishna';

    useEffect(() => {
        let cancelled = false;
        getDailySloka(language)
            .then(data => { if (!cancelled) setSloka(data as DailySloka); })
            .catch(() => { /* the verse is optional */ })
            .finally(() => { if (!cancelled) setLoadingSloka(false); });
        return () => { cancelled = true; };
    }, [language]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const oldFacts: { label: string; icon: SacredIconName; value: string; detail: string }[] = [
        { label: 'Tithi & Paksha', icon: MOON_ICON[today.moonPhase], value: today.tithiName, detail: today.paksha },
        { label: 'Nakshatra', icon: 'navagraha', value: today.nakshatra, detail: 'Cosmic Constellation' },
        { label: 'Brahma & Abhijit', icon: 'sunrise', value: `Abhijit: ${today.muhurats.abhijitMuhurat}`, detail: `Brahma: ${today.muhurats.brahmaMuhurta}` },
        { label: 'Rahu Kaalam (अशुभ)', icon: 'hourglass-muhurat', value: today.muhurats.rahuKaal, detail: 'Avoid starting key tasks' },
    ];

    const facts: { label: string; icon: SacredIconName; value: string; detail: string }[] = [
        { label: 'Tithi', icon: MOON_ICON[today.moonPhase], value: `${pakshaShort} ${today.tithiNameEn}`, detail: `Until ${today.tithiEndsAt}` },
        { label: 'Nakshatra', icon: 'navagraha', value: today.nakshatra, detail: `Until ${today.nakshatraEndsAt}` },
        { label: 'Vara', icon: today.sacredIcon, value: today.weekdayName, detail: today.rulingDeity },
        { label: 'Sunrise', icon: 'sunrise', value: today.muhurats.sunrise, detail: `Sunset ${today.muhurats.sunset}` },
    ];

    const muhurtas: { label: string; time: string; favourable: boolean; note: string }[] = [
        { label: 'Brahma muhurta', time: today.muhurats.brahmaMuhurta, favourable: true, note: 'Before dawn, for meditation and study' },
        today.weekdayName === 'Wednesday'
            ? { label: 'Abhijit muhurta', time: today.muhurats.abhijitMuhurat, favourable: false, note: 'Around midday; traditionally not used on Wednesdays' }
            : { label: 'Abhijit muhurta', time: today.muhurats.abhijitMuhurat, favourable: true, note: 'Around midday' },
        { label: 'Godhuli', time: today.muhurats.godhuliVela, favourable: true, note: 'Around sunset, for evening prayer' },
        { label: 'Rahu kaal', time: today.muhurats.rahuKaal, favourable: false, note: 'Traditionally avoided for new work' },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#2A1810]/60 p-4 sm:items-center animate-fade-in" onClick={onClose}>
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="panchang-modal-title"
                className="relative my-6 w-full max-w-2xl rounded-2xl border border-ds-border bg-ds-ivory shadow-[0_24px_60px_-24px_rgba(66,43,28,0.45)]"
                onClick={e => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full text-ds-text-muted hover:bg-ds-parchment hover:text-ds-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon"
                >
                    <Icon name="x" className="h-5 w-5" />
                </button>

                {/* Header */}
                <header className="flex flex-col items-center gap-3 border-b border-ds-border px-6 pb-6 pt-8 text-center sm:px-10">
                    <IconMedallion icon="calendar-panchang" size="md" />
                    {isOld ? (
                        <p className={EYEBROW}>
                            <span lang="hi" style={DEVANAGARI} className="text-sm normal-case tracking-normal">{old.weekdaySanskrit} <span aria-hidden="true">·</span> दैनिक पञ्चाङ्ग</span>
                        </p>
                    ) : (
                        <p className={EYEBROW}>
                            Panchang <span aria-hidden="true">·</span>{' '}
                            <span lang="hi" style={DEVANAGARI} className="text-sm normal-case tracking-normal">{today.weekdaySanskrit}</span>
                        </p>
                    )}
                    <h2 id="panchang-modal-title" className="font-cormorant text-3xl font-semibold leading-tight text-ds-text sm:text-4xl">
                        {isOld ? 'Daily Vedic Panchang & Auspicious Times' : <>Today&rsquo;s panchang</>}
                    </h2>
                    <p className="text-sm text-ds-text-muted">{dateLabel}</p>
                    {isOld ? (
                        old.isSpecialVrata ? (
                            <Badge tone="gold" size="md" icon={MOON_ICON[today.moonPhase]}>{old.vrataBadge || 'Special Vrata'}</Badge>
                        ) : null
                    ) : today.isSpecialVrata && today.vrataName ? (
                        <Badge tone="gold" size="md" icon={MOON_ICON[today.moonPhase]}>{today.vrataName}</Badge>
                    ) : null}
                </header>

                <div className="space-y-8 px-6 py-7 sm:px-10">
                    {/* Core facts */}
                    <section aria-labelledby="panchang-facts">
                        <h3 id="panchang-facts" className="sr-only">Tithi, nakshatra, vara and sun times</h3>
                        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            {(isOld ? oldFacts : facts).map(f => (
                                <div key={f.label} className="flex items-start gap-3 rounded-xl border border-ds-border bg-white p-4">
                                    <SacredIcon name={f.icon} size={24} className="mt-0.5 shrink-0 text-ds-gold-ink" />
                                    <div className="min-w-0">
                                        <dt className={EYEBROW}>{f.label}</dt>
                                        <dd className="mt-1 font-cormorant text-xl font-semibold leading-tight text-ds-text">{f.value}</dd>
                                        <dd className="text-sm text-ds-text-muted">{f.detail}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                        <p className="mt-3 text-xs leading-relaxed text-ds-text-muted">
                            Approximate, calculated for {today.referenceLocation} (IST) from the positions of the Sun and Moon with the Lahiri ayanamsha.
                            Times differ by location. For vratas and ceremonies, follow your local panchang or priest.
                        </p>
                    </section>

                    {/* Muhurtas */}
                    <section aria-labelledby="panchang-muhurta">
                        <h3 id="panchang-muhurta" className="mb-3 flex items-center gap-2 font-cormorant text-2xl font-semibold text-ds-text">
                            <SacredIcon name="hourglass-muhurat" size={20} className="text-ds-gold-ink" /> Muhurtas
                        </h3>
                        <ul className="divide-y divide-ds-border rounded-xl border border-ds-border bg-white">
                            {muhurtas.map(mu => (
                                <li key={mu.label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-3">
                                    <div className="min-w-0">
                                        <p className="font-semibold text-ds-text">{mu.label}</p>
                                        <p className="text-xs text-ds-text-muted">{mu.note}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm tabular-nums text-ds-text">{mu.time}</span>
                                        <Badge tone={mu.favourable ? 'gold' : 'darkpink'}>{mu.favourable ? 'Favourable' : 'Avoid'}</Badge>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Significance */}
                    <section aria-labelledby="panchang-today" className="rounded-xl border border-ds-border bg-ds-parchment p-5">
                        {isOld ? (
                            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                                <p className={`${EYEBROW} flex items-center gap-2`}>
                                    <SacredIcon name="diya" size={16} /> Why Today is Special <span lang="hi" style={DEVANAGARI} className="normal-case tracking-normal">(आज का विशेष महत्व)</span>
                                </p>
                                {old.isSpecialVrata ? <span className="rounded-full bg-ds-maroon px-2.5 py-0.5 text-xs font-semibold text-ds-ivory">{old.vrataName}</span> : null}
                            </div>
                        ) : null}
                        <div className="flex items-center gap-4">
                            <IconMedallion icon={today.sacredIcon} size="sm" />
                            <div className="min-w-0">
                                {isOld ? <p className={EYEBROW}>Ruling Divine Energy</p> : null}
                                <h3 id="panchang-today" className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{isOld ? old.rulingDeity : today.rulingDeity}</h3>
                                <p className="text-sm text-ds-text-muted">{isOld ? old.rulingDeityTitle : today.rulingDeityTitle}</p>
                            </div>
                        </div>
                        <p className="mt-4 leading-relaxed text-ds-text">{isOld ? old.whySpecial : today.whySpecial}</p>
                        <p lang="hi" style={DEVANAGARI} className={`mt-2 leading-relaxed text-ds-text-muted ${isOld ? 'italic' : ''}`}>{isOld ? old.spiritualSignificanceHindi : today.spiritualSignificanceHindi}</p>

                        <div className="mt-5 border-t border-ds-border pt-4">
                            <p className={EYEBROW}>{isOld ? 'Prescribed Mantra of the Day' : 'Mantra for the day'}</p>
                            <p lang="sa" style={DEVANAGARI} className="mt-2 text-xl font-semibold text-ds-maroon">{mantra.script}</p>
                            {mantra.roman ? <p className="text-sm text-ds-text">{mantra.roman}</p> : null}
                            <p className="mt-1 text-sm text-ds-text-muted">{isOld ? <>&ldquo;{old.mantraMeaning}&rdquo;</> : today.recommendedSadhana.mantraMeaning}</p>
                        </div>
                        <dl className="mt-4 grid grid-cols-1 gap-4 border-t border-ds-border pt-4 sm:grid-cols-2">
                            <div>
                                <dt className={EYEBROW}>Offering</dt>
                                <dd className="mt-1 text-sm leading-relaxed text-ds-text">{isOld ? old.sacredOffering : today.recommendedSadhana.sacredOffering}</dd>
                            </div>
                            <div>
                                <dt className={EYEBROW}>Practice</dt>
                                <dd className="mt-1 text-sm leading-relaxed text-ds-text">{isOld ? old.spiritualPractice : today.recommendedSadhana.spiritualPractice}</dd>
                            </div>
                        </dl>
                    </section>

                    {/* Verse of the day */}
                    <section aria-labelledby="panchang-verse">
                        <h3 id="panchang-verse" className="mb-3 flex items-center gap-2 font-cormorant text-2xl font-semibold text-ds-text">
                            <SacredIcon name="scroll" size={20} className="text-ds-gold-ink" /> {isOld ? 'Daily Sloka of Wisdom' : 'Verse of the day'}
                        </h3>
                        <div className="rounded-xl border border-ds-border bg-white p-5 text-center">
                            {loadingSloka ? (
                                <p className="text-sm text-ds-text-muted" role="status">Loading today&rsquo;s verse</p>
                            ) : sloka ? (
                                <div className="space-y-2">
                                    <p lang="sa" style={DEVANAGARI} className="whitespace-pre-line text-lg leading-relaxed text-ds-text">{sloka.sloka_devanagari}</p>
                                    {sloka.sloka_transliteration ? <p className="text-sm italic text-ds-text-muted">{sloka.sloka_transliteration}</p> : null}
                                    <div className="mx-auto my-2 h-px w-24 bg-ds-gold/60" aria-hidden="true" />
                                    <p className="text-sm leading-relaxed text-ds-text">{sloka.meaning}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-ds-text-muted">{isOld ? 'Daily scripture contemplation.' : <>Today&rsquo;s verse is not available right now.</>}</p>
                            )}
                        </div>
                    </section>
                </div>

                <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-ds-border px-6 py-4 sm:px-10">
                    {/* The full day page, with every limb, the muhurta timeline and the days around it. */}
                    <a
                        href={`/panchang/${toDateKey(today.date)}`}
                        onClick={e => {
                            if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                            e.preventDefault();
                            onClose();
                            navigate('panchang', toDateKey(today.date));
                        }}
                        className="btn-tertiary"
                    >
                        Open full Panchang
                    </a>
                    <button
                        type="button"
                        onClick={onClose}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-ds-maroon px-6 py-2.5 text-sm font-semibold text-ds-ivory hover:bg-[#801C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2"
                    >
                        {isOld ? <span className="inline-flex items-center gap-2">Understood <span aria-hidden="true">·</span> Pranam <SacredIcon name="pranam" size={16} /></span> : 'Close'}
                    </button>
                </footer>
            </div>
        </div>
    );
};

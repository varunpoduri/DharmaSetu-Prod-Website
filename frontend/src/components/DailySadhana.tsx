import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { I18nContent, Language, ModalType, View } from '../types';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { SacredIcon, IconMedallion, type SacredIconName } from './sacred';
import { pluralize } from '../utils/pluralize';
import { useNotifications } from '../contexts/NotificationContext';
import { useContentVersion } from '../contexts/ContentVersion';

interface DailySadhanaProps {
    t: I18nContent;
    language: Language;
    onNavigate: (view: View, props?: any) => void;
    openModal: (type: ModalType, props?: any) => void;
}

// House style (matches the Chanting Zone)
const FOCUS_RING = 'ignore-theme-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-ds-ivory';
const CARD = 'bg-white border border-ds-border rounded-2xl shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]';
const EYEBROW = 'text-xs uppercase tracking-[0.2em] font-semibold text-ds-gold-ink';
const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-ds-maroon hover:bg-[#801C1C] text-ds-ivory text-sm font-semibold transition-colors cursor-pointer ${FOCUS_RING}`;
const BTN_SECONDARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-ds-parchment text-ds-maroon border border-ds-border text-sm font-semibold transition-colors cursor-pointer ${FOCUS_RING}`;
const BTN_DONE = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-ds-parchment text-ds-maroon border border-ds-border text-sm font-semibold ${FOCUS_RING}`;

type PracticeId = 'diya' | 'japa' | 'verse' | 'dhyana';

const LOG_KEY = 'dharmasetu_sadhana_log';

/** Local calendar date as YYYY-MM-DD. */
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const readLog = (): Record<string, PracticeId[]> => {
    try {
        const raw = localStorage.getItem(LOG_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
};

/** Today's completions recorded by other pages (Chanting Zone, Meditation Zone) and older keys. */
const readExternalCompletions = (today: string): PracticeId[] => {
    const done: PracticeId[] = [];
    try {
        if (localStorage.getItem('dharmasetu_diya_lit') === today) done.push('diya');
        if (localStorage.getItem('dharmasetu_shloka_recited') === today) done.push('verse');
        if (localStorage.getItem('dharmasetu_japa_done') === today) done.push('japa');
        const history = JSON.parse(localStorage.getItem('dharma-meditation-history') || '[]') as { date: string }[];
        if (Array.isArray(history) && history.some(h => h.date === today)) done.push('dhyana');
    } catch { /* storage unavailable */ }
    return done;
};

/** Consecutive days with at least one practice, ending today (or yesterday, if today is not started yet). */
const streakFrom = (log: Record<string, PracticeId[]>): number => {
    const day = new Date();
    if (!(log[localDate(day)]?.length)) day.setDate(day.getDate() - 1);
    let count = 0;
    while (log[localDate(day)]?.length) {
        count += 1;
        day.setDate(day.getDate() - 1);
    }
    return count;
};

const longestStreak = (log: Record<string, PracticeId[]>): number => {
    const dates = Object.keys(log).filter(k => log[k]?.length).sort();
    let best = 0;
    let run = 0;
    let prev: Date | null = null;
    for (const key of dates) {
        const cur = new Date(`${key}T12:00:00`);
        run = prev && Math.round((cur.getTime() - prev.getTime()) / 86400000) === 1 ? run + 1 : 1;
        best = Math.max(best, run);
        prev = cur;
    }
    return best;
};

/** A small brass diya. Lit lamps carry a gold flame; unlit ones show only the wick. */
const Diya = ({ lit, label }: { lit: boolean; label: string }) => (
    <svg viewBox="0 0 40 44" className="w-9 h-10 sm:w-11 sm:h-12" role="img" aria-label={label}>
        {lit ? (
            <g className="sadhana-flame">
                <path d="M20 4c3.6 4.6 5.4 8.4 5.4 11.6a5.4 5.4 0 0 1-10.8 0C14.6 12.4 16.4 8.6 20 4z" fill="#E7C056" />
                <path d="M20 10c1.7 2.3 2.6 4.1 2.6 5.8a2.6 2.6 0 0 1-5.2 0c0-1.7.9-3.5 2.6-5.8z" fill="#FFF4D6" />
            </g>
        ) : (
            <path d="M20 16v4" stroke="#8C7A66" strokeWidth="1.6" strokeLinecap="round" />
        )}
        <path d="M3 24h34c-1.6 8.2-8.4 13-17 13S4.6 32.2 3 24z" fill={lit ? '#6B1717' : '#EFE6D4'} stroke={lit ? '#6B1717' : '#B9A88A'} strokeWidth="1.4" />
        <path d="M14 37h12l-2 4h-8z" fill={lit ? '#7A5C17' : '#E2D6BE'} />
    </svg>
);

/**
 * Daily Sadhana. "New" is the redesigned page; "Old" (content comparison switch) is the original
 * gamified page (XP, Dharma coins, Sadhaka levels, badges, five tasks) restored in the new visual style.
 */
export const DailySadhana = (props: DailySadhanaProps) => {
    const { isOld } = useContentVersion();
    return isOld ? <DailySadhanaOld {...props} /> : <DailySadhanaNew {...props} />;
};

// ---------------------------------------------------------------------------
// Old content (restored from 957575a): gamified Sadhaka XP, levels, coins, badges.
// ---------------------------------------------------------------------------

const LEVEL_TITLES = [
    { max: 2, title: 'Novice Seeker (आरम्भक)' },
    { max: 5, title: 'Dedicated Sadhaka (साधक)' },
    { max: 10, title: 'Dharma Guardian (धर्मपाल)' },
    { max: 20, title: 'Spiritual Guide (मार्गदर्शक)' },
    { max: 50, title: 'Enlightened Master (आत्मज्ञानी)' }
];

const DailySadhanaOld = ({ onNavigate, t }: DailySadhanaProps) => {
    const { currentUser: user } = useAuth();
    const { addToast } = useToast();
    const { addNotification } = useNotifications();
    const reduceMotion = useReducedMotion();
    const today = localDate();

    const [diyaLit, setDiyaLit] = useState(() => { try { return localStorage.getItem('dharmasetu_diya_lit') === today; } catch { return false; } });
    const [shlokaRecited, setShlokaRecited] = useState(() => { try { return localStorage.getItem('dharmasetu_shloka_recited') === today; } catch { return false; } });
    // NOTE (owner decision): these fallbacks seed a new visitor with 240 XP, a 3-day streak and 120 coins, as the original page did.
    const [localXp, setLocalXp] = useState<number>(user?.xp || 240);
    const [localStreak] = useState<number>(user?.currentStreak || 3);

    const level = Math.floor(localXp / 500) + 1;
    const xpInCurrentLevel = localXp % 500;
    const progressPercent = (xpInCurrentLevel / 500) * 100;
    const currentTitle = LEVEL_TITLES.find(l => level <= l.max)?.title || 'Enlightened Master';

    const handleLightDiya = () => {
        if (diyaLit) {
            addToast('Your virtual diya is already burning brightly for today!', 'info');
            return;
        }
        setDiyaLit(true);
        setLocalXp(prev => prev + 50);
        try { localStorage.setItem('dharmasetu_diya_lit', today); } catch { /* storage unavailable */ }
        addToast('You lit the Sacred Diya! +50 Sadhaka XP earned.', 'success');
        addNotification({
            title: 'Sacred Diya Lit',
            message: 'Your sacred lamp is illuminating your inner sanctuary today. +50 XP',
            type: 'achievement',
            icon: 'flame'
        });
    };

    const handleReciteShloka = () => {
        if (shlokaRecited) {
            addToast('You have already contemplated today’s Shloka!', 'info');
            return;
        }
        setShlokaRecited(true);
        setLocalXp(prev => prev + 50);
        try { localStorage.setItem('dharmasetu_shloka_recited', today); } catch { /* storage unavailable */ }
        addToast('Verse recitation complete! +50 Sadhaka XP earned.', 'success');
        addNotification({
            title: 'Shloka Recited',
            message: 'Vedic resonance active in your consciousness. +50 XP',
            type: 'achievement',
            icon: 'book-open'
        });
    };

    const tasks: { id: string; title: string; desc: string; xp: number; icon: SacredIconName; completed: boolean; actionLabel: string; action: () => void }[] = [
        {
            id: 'diya',
            title: 'Light Daily Virtual Diya',
            desc: 'Offer an auspicious ghee lamp for clarity, peace, and auspicious energy.',
            xp: 50,
            icon: 'diya',
            completed: diyaLit,
            actionLabel: diyaLit ? 'Lamp glowing' : 'Light diya',
            action: handleLightDiya
        },
        {
            id: 'japa',
            title: '108 Japa Mantra Recitation',
            desc: 'Rotate the sacred beads for Gayatri, Mahamrityunjaya, or Om Namah Shivaya in the Chanting Zone.',
            xp: 100,
            icon: 'mala',
            completed: (user?.totalJapaCount || 0) > 0,
            actionLabel: 'Open Chanting Zone',
            action: () => onNavigate('chantingZone')
        },
        {
            id: 'shloka',
            title: 'Contemplate Verse of the Day',
            desc: 'Recite Sanskrit shloka with meaning and philosophical reflection.',
            xp: 50,
            icon: 'scroll',
            completed: shlokaRecited,
            actionLabel: shlokaRecited ? 'Verse recited' : 'Recite verse',
            action: handleReciteShloka
        },
        {
            id: 'darshan',
            title: 'Divine Temple Darshan',
            desc: 'View live morning Aarti or 360° virtual tour at sacred Jyotirlingas.',
            xp: 75,
            icon: 'temple',
            completed: false,
            actionLabel: 'Explore temples',
            action: () => onNavigate('temples')
        },
        {
            id: 'seva',
            title: 'Proof-of-Sankalpa Remote Seva',
            desc: 'Sponsor a rural temple abhishek or annadanam for ancestors and family.',
            xp: 150,
            icon: 'donation-hands',
            completed: false,
            actionLabel: 'Book remote seva',
            action: () => onNavigate('divyaMarga')
        }
    ];

    // NOTE (owner decision): four of these badges are marked earned for every visitor, as on the original page.
    const badges: { title: string; desc: string; icon: SacredIconName; earned: boolean }[] = [
        { title: 'Brahma Muhurta', desc: 'Awakened before sunrise for meditation', icon: 'sunrise', earned: true },
        { title: '7-Day Sadhaka', desc: 'Maintained spiritual discipline for 7 days', icon: 'diya', earned: localStreak >= 7 },
        { title: 'Teertha Pilgrim', desc: 'Explored 10+ sacred ancient shrines', icon: 'gopuram', earned: true },
        { title: 'Vedic Jnani', desc: 'Read sacred scriptures & upanishads', icon: 'palm-leaf-manuscript', earned: true },
        { title: 'Karmic Guardian', desc: 'Supported rural temple restoration', icon: 'donation-hands', earned: true }
    ];

    const doneCount = tasks.filter(task => task.completed).length;
    const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <div className="min-h-full bg-ds-parchment text-ds-text lining-nums px-4 pt-8 pb-32 md:px-8 md:py-12">
            <style>{`
                @media (prefers-reduced-motion: no-preference) {
                    .sadhana-flame { transform-origin: 20px 18px; animation: sadhana-flicker 2.8s ease-in-out infinite; }
                    @keyframes sadhana-flicker {
                        0%, 100% { transform: scale(1) rotate(0deg); }
                        40% { transform: scale(1.04, 0.97) rotate(-1.5deg); }
                        70% { transform: scale(0.98, 1.03) rotate(1deg); }
                    }
                }
            `}</style>

            <div className="max-w-6xl mx-auto">
                <header className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                    <div>
                        <p className={`${EYEBROW} flex items-center gap-2`}>
                            <SacredIcon name="sunrise" size={16} /> {dateLabel}
                        </p>
                        <h1 className="font-cormorant text-4xl md:text-5xl font-semibold text-ds-text mt-1">{t.dailySadhana || 'Daily Sadhana'}</h1>
                        <p className="text-ds-text-muted mt-2 max-w-xl">
                            Five short practices for today. Do them in any order; each one you finish lights a lamp.
                        </p>
                    </div>

                    <section aria-labelledby="sadhana-today-heading" className={`${CARD} px-5 py-4 sm:px-6`}>
                        <h2 id="sadhana-today-heading" className="sr-only">Today’s progress</h2>
                        <div className="flex items-end justify-between gap-1 sm:gap-2 border-b border-ds-gold/60 pb-2">
                            {tasks.map(task => (
                                <Diya key={task.id} lit={task.completed} label={`${task.title}: ${task.completed ? 'done' : 'not done yet'}`} />
                            ))}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
                            <p className="text-ds-text" aria-live="polite">
                                <strong className="font-cormorant text-2xl font-semibold tabular-nums">{doneCount}</strong>
                                <span className="text-ds-text-muted"> of {tasks.length} practices done</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-ds-maroon font-semibold">
                                <SacredIcon name="diya" size={16} /> {localStreak}-day streak
                            </p>
                        </div>
                    </section>
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                    <section aria-labelledby="sadhana-practice-heading" className={`${CARD} p-5 sm:p-7`}>
                        <p className={EYEBROW}>Checklist</p>
                        <h2 id="sadhana-practice-heading" className="font-cormorant text-2xl sm:text-3xl font-semibold text-ds-text mt-1">Today’s practice</h2>
                        <p className="text-sm text-ds-text-muted mt-1">Each practice counts once a day and earns Sadhaka XP.</p>

                        <ul className="mt-5 divide-y divide-ds-border">
                            {tasks.map(task => (
                                <li key={task.id} className="py-5 first:pt-2 last:pb-0 flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <IconMedallion icon={task.icon} size="sm" tone={task.completed ? 'darkpink' : 'gold'} />
                                        <div className="min-w-0">
                                            <h3 className="font-cormorant text-xl font-semibold text-ds-text leading-snug">
                                                {task.title}
                                                <span className="sr-only">{task.completed ? ' (done)' : ' (not done yet)'}</span>
                                            </h3>
                                            <p className="text-sm text-ds-text-muted leading-relaxed mt-0.5">{task.desc}</p>
                                            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-ds-gold-ink mt-1.5">+{task.xp} XP</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={task.action}
                                        disabled={task.completed && task.id === 'diya'}
                                        className={`${task.completed ? BTN_DONE : BTN_PRIMARY} w-full sm:w-auto sm:min-w-[11rem] shrink-0 disabled:cursor-default`}
                                    >
                                        {task.completed && <Icon name="check-circle" className="w-4 h-4" />}
                                        <span>{task.actionLabel}</span>
                                        {!task.completed && <Icon name="arrow-right" className="w-4 h-4" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section aria-labelledby="sadhana-level-heading" className={`${CARD} p-5 sm:p-6 lg:sticky lg:top-24`}>
                        <p className={EYEBROW}>Sadhaka level</p>
                        <h2 id="sadhana-level-heading" className="font-cormorant text-3xl font-semibold text-ds-text mt-1">Level {level}</h2>
                        <p className="text-ds-maroon font-semibold mt-0.5">{currentTitle}</p>

                        <div className="mt-5">
                            <div className="flex justify-between items-baseline text-sm mb-2">
                                <span className="text-ds-text-muted">Progress to level {level + 1}</span>
                                <span className="font-semibold text-ds-text tabular-nums">{xpInCurrentLevel} / 500 XP</span>
                            </div>
                            <div
                                className="h-3 w-full rounded-full bg-ds-parchment border border-ds-border overflow-hidden"
                                role="progressbar"
                                aria-label={`Progress to level ${level + 1}`}
                                aria-valuemin={0}
                                aria-valuemax={500}
                                aria-valuenow={xpInCurrentLevel}
                            >
                                <motion.div
                                    initial={reduceMotion ? false : { width: 0 }}
                                    animate={{ width: `${progressPercent}%` }}
                                    transition={reduceMotion ? { duration: 0 } : { duration: 0.8, ease: 'easeOut' }}
                                    className="h-full rounded-full bg-ds-maroon"
                                />
                            </div>
                        </div>

                        <dl className="mt-5 grid grid-cols-2 gap-3 text-center">
                            <div className="rounded-xl bg-ds-parchment border border-ds-border px-3 py-2.5">
                                <dt className="text-xs uppercase tracking-[0.15em] text-ds-gold-ink font-semibold">Total XP</dt>
                                <dd className="font-cormorant text-3xl font-semibold text-ds-text tabular-nums">{localXp}</dd>
                            </div>
                            <div className="rounded-xl bg-ds-parchment border border-ds-border px-3 py-2.5">
                                <dt className="text-xs uppercase tracking-[0.15em] text-ds-gold-ink font-semibold">Dharma coins</dt>
                                <dd className="font-cormorant text-3xl font-semibold text-ds-text tabular-nums">{user?.dharmaCoins || 120}</dd>
                            </div>
                        </dl>

                        <ul className="mt-5 space-y-1.5 text-sm text-ds-text-muted">
                            {LEVEL_TITLES.map((l, i) => {
                                const from = i === 0 ? 1 : LEVEL_TITLES[i - 1].max + 1;
                                const current = l.title === currentTitle;
                                return (
                                    <li key={l.title} className={`flex justify-between gap-3 ${current ? 'text-ds-maroon font-semibold' : ''}`}>
                                        <span>{l.title.split(' (')[0]}</span>
                                        <span className="tabular-nums shrink-0">Lv {from}–{l.max}{current && <span className="sr-only"> (your rank)</span>}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </div>

                <section aria-labelledby="sadhana-badges-heading" className={`${CARD} mt-6 p-5 sm:p-7`}>
                    <p className={EYEBROW}>Milestones</p>
                    <h2 id="sadhana-badges-heading" className="font-cormorant text-2xl sm:text-3xl font-semibold text-ds-text mt-1">Sacred badges</h2>
                    <p className="text-sm text-ds-text-muted mt-1">Earned through steady practice.</p>

                    <ul className="mt-5 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {badges.map(badge => (
                            <li
                                key={badge.title}
                                className={`flex flex-col items-center rounded-xl p-4 border text-center ${badge.earned ? 'bg-ds-parchment border-ds-gold/70' : 'bg-white border-dashed border-ds-border'}`}
                            >
                                <span className={badge.earned ? '' : 'opacity-50'}>
                                    <IconMedallion icon={badge.icon} size="sm" tone={badge.earned ? 'gold' : 'mocha'} />
                                </span>
                                <h3 className="mt-2 font-cormorant text-lg font-semibold text-ds-text leading-tight">{badge.title}</h3>
                                <p className="text-xs text-ds-text-muted mt-1 leading-relaxed">{badge.desc}</p>
                                <p className={`mt-auto pt-2 text-xs font-semibold ${badge.earned ? 'text-ds-maroon' : 'text-ds-text-muted'}`}>
                                    {badge.earned ? 'Earned' : 'Not earned yet'}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
};

// ---------------------------------------------------------------------------
// New content (redesign): today's practice checklist, an honest record of days practised, and milestones.
// ---------------------------------------------------------------------------
const DailySadhanaNew = ({ onNavigate, openModal, t }: DailySadhanaProps) => {
    const { currentUser: user } = useAuth();
    const { addToast } = useToast();
    const today = localDate();

    const [log, setLog] = useState<Record<string, PracticeId[]>>(() => {
        const base = readLog();
        const merged = Array.from(new Set([...(base[today] || []), ...readExternalCompletions(today)]));
        return merged.length ? { ...base, [today]: merged } : base;
    });

    useEffect(() => {
        try { localStorage.setItem(LOG_KEY, JSON.stringify(log)); } catch { /* storage unavailable */ }
    }, [log]);

    const doneToday = log[today] || [];
    const isDone = (id: PracticeId) => doneToday.includes(id);

    const markDone = (id: PracticeId) => {
        setLog(prev => {
            const current = prev[today] || [];
            return current.includes(id) ? prev : { ...prev, [today]: [...current, id] };
        });
    };

    const handleLightDiya = () => {
        if (isDone('diya')) return;
        markDone('diya');
        try { localStorage.setItem('dharmasetu_diya_lit', today); } catch { /* storage unavailable */ }
        addToast('Your diya is lit for today.', 'success');
    };

    const handleReadVerse = () => {
        if (!isDone('verse')) {
            markDone('verse');
            try { localStorage.setItem('dharmasetu_shloka_recited', today); } catch { /* storage unavailable */ }
        }
        openModal('panchang');
    };

    const tasks: { id: PracticeId; title: string; desc: string; icon: SacredIconName; actionLabel: string; doneLabel: string; action: () => void }[] = [
        {
            id: 'diya',
            title: 'Light the diya',
            desc: 'Begin the day by lighting a lamp, here or at your home shrine, and sitting quietly for a moment.',
            icon: 'diya',
            actionLabel: 'Light diya',
            doneLabel: 'Diya lit',
            action: handleLightDiya,
        },
        {
            id: 'japa',
            title: 'One round of japa',
            desc: 'Count 108 repetitions of a mantra of your choice on the mala in the Chanting Zone.',
            icon: 'mala',
            actionLabel: 'Open Chanting Zone',
            doneLabel: 'Mala complete',
            action: () => onNavigate('chantingZone'),
        },
        {
            id: 'verse',
            title: 'Read the verse of the day',
            desc: 'Read today’s verse and its meaning in the panchang, and reflect on it for a few minutes.',
            icon: 'scroll',
            actionLabel: 'Read verse',
            doneLabel: 'Read again',
            action: handleReadVerse,
        },
        {
            id: 'dhyana',
            title: 'Sit in meditation',
            desc: 'Sit for ten minutes with the meditation timer, in silence or with a soft drone.',
            icon: 'meditation',
            actionLabel: 'Open Meditation Zone',
            doneLabel: 'Meditated today',
            action: () => onNavigate('meditationZone'),
        },
    ];

    const doneCount = tasks.filter(task => isDone(task.id)).length;
    const streak = Math.max(streakFrom(log), user?.currentStreak ?? 0);
    const daysPractised = useMemo(() => Object.values(log).filter(v => v?.length).length, [log]);
    const best = Math.max(longestStreak(log), streak);
    const everDone = (id: PracticeId) => Object.values(log).some(v => v?.includes(id));
    const isNewDevotee = daysPractised === 0;

    const milestones: { title: string; desc: string; icon: SacredIconName; earned: boolean }[] = [
        { title: 'First lamp', desc: 'Light the diya for the first time', icon: 'diya', earned: everDone('diya') },
        { title: 'First mala', desc: 'Complete one round of 108', icon: 'mala', earned: everDone('japa') },
        { title: 'First sitting', desc: 'Meditate for a minute or more', icon: 'meditation', earned: everDone('dhyana') },
        { title: 'Seven days', desc: 'Practise seven days in a row', icon: 'calendar-panchang', earned: best >= 7 },
        { title: 'A mandala of days', desc: 'Practise on 48 days', icon: 'mandala', earned: daysPractised >= 48 },
    ];
    const earnedCount = milestones.filter(m => m.earned).length;

    const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <div className="min-h-full bg-ds-parchment text-ds-text lining-nums px-4 pt-8 pb-32 md:px-8 md:py-12">
            <style>{`
                @media (prefers-reduced-motion: no-preference) {
                    .sadhana-flame { transform-origin: 20px 18px; animation: sadhana-flicker 2.8s ease-in-out infinite; }
                    @keyframes sadhana-flicker {
                        0%, 100% { transform: scale(1) rotate(0deg); }
                        40% { transform: scale(1.04, 0.97) rotate(-1.5deg); }
                        70% { transform: scale(0.98, 1.03) rotate(1deg); }
                    }
                }
            `}</style>

            <div className="max-w-6xl mx-auto">
                {/* Header + the day's lamps */}
                <header className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                    <div>
                        <p className={`${EYEBROW} flex items-center gap-2`}>
                            <SacredIcon name="sunrise" size={16} /> {dateLabel}
                        </p>
                        <h1 className="font-cormorant text-4xl md:text-5xl font-semibold text-ds-text mt-1">{t.dailySadhana || 'Daily Sadhana'}</h1>
                        <p className="text-ds-text-muted mt-2 max-w-xl">
                            Four short practices for today. Do them in any order; each one you finish lights a lamp.
                        </p>
                    </div>

                    <section aria-labelledby="sadhana-today-heading" className={`${CARD} px-5 py-4 sm:px-6`}>
                        <h2 id="sadhana-today-heading" className="sr-only">Today’s progress</h2>
                        <div className="flex items-end justify-between gap-3 sm:gap-5 border-b border-ds-gold/60 pb-2">
                            {tasks.map(task => (
                                <Diya key={task.id} lit={isDone(task.id)} label={`${task.title}: ${isDone(task.id) ? 'done' : 'not done yet'}`} />
                            ))}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
                            <p className="text-ds-text" aria-live="polite">
                                <strong className="font-cormorant text-2xl font-semibold tabular-nums">{doneCount}</strong>
                                <span className="text-ds-text-muted"> of {tasks.length} practices done</span>
                            </p>
                            {streak > 0 ? (
                                <p className="flex items-center gap-1.5 text-ds-maroon font-semibold">
                                    <SacredIcon name="diya" size={16} /> {pluralize(streak, 'day')} in a row
                                </p>
                            ) : null}
                        </div>
                    </section>
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                    {/* Today's practice checklist */}
                    <section aria-labelledby="sadhana-practice-heading" className={`${CARD} p-5 sm:p-7`}>
                        <p className={EYEBROW}>Checklist</p>
                        <h2 id="sadhana-practice-heading" className="font-cormorant text-2xl sm:text-3xl font-semibold text-ds-text mt-1">Today’s practice</h2>
                        <p className="text-sm text-ds-text-muted mt-1">Each practice counts once a day. Your record is kept on this device.</p>

                        <ul className="mt-5 divide-y divide-ds-border">
                            {tasks.map(task => {
                                const done = isDone(task.id);
                                return (
                                    <li key={task.id} className="py-5 first:pt-2 last:pb-0 flex flex-col gap-4 sm:flex-row sm:items-center">
                                        <div className="flex items-start gap-4 flex-1 min-w-0">
                                            <IconMedallion icon={task.icon} size="sm" tone={done ? 'darkpink' : 'gold'} />
                                            <div className="min-w-0">
                                                <h3 className="font-cormorant text-xl font-semibold text-ds-text leading-snug">
                                                    {task.title}
                                                    <span className="sr-only">{done ? ' (done)' : ' (not done yet)'}</span>
                                                </h3>
                                                <p className="text-sm text-ds-text-muted leading-relaxed mt-0.5">{task.desc}</p>
                                            </div>
                                        </div>
                                        {done && task.id === 'diya' ? (
                                            <span className={`${BTN_DONE} w-full sm:w-auto sm:min-w-[12rem] shrink-0`}>
                                                <Icon name="check-circle" className="w-4 h-4" /> {task.doneLabel}
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={task.action}
                                                className={`${done ? BTN_DONE : BTN_PRIMARY} w-full sm:w-auto sm:min-w-[12rem] shrink-0`}
                                            >
                                                {done ? <Icon name="check-circle" className="w-4 h-4" /> : null}
                                                <span>{done ? task.doneLabel : task.actionLabel}</span>
                                                {!done ? <Icon name="arrow-right" className="w-4 h-4" /> : null}
                                            </button>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    {/* Record */}
                    <section aria-labelledby="sadhana-record-heading" className={`${CARD} p-5 sm:p-6 lg:sticky lg:top-24`}>
                        <p className={EYEBROW}>Your record</p>
                        <h2 id="sadhana-record-heading" className="font-cormorant text-3xl font-semibold text-ds-text mt-1">
                            {isNewDevotee ? 'Welcome' : `${pluralize(daysPractised, 'day')} of practice`}
                        </h2>

                        {isNewDevotee ? (
                            <div className="mt-4 rounded-xl border border-dashed border-ds-border bg-ds-parchment p-5 text-center">
                                <IconMedallion icon="diya" size="md" className="mx-auto" />
                                <p className="mt-3 text-ds-text">Your record starts today.</p>
                                <p className="mt-1 text-sm text-ds-text-muted">Light the diya to begin. Each day you practise is noted here.</p>
                                <button type="button" onClick={handleLightDiya} className={`${BTN_PRIMARY} mt-4`}>
                                    Light the diya
                                </button>
                            </div>
                        ) : (
                            <dl className="mt-5 grid grid-cols-2 gap-3 text-center">
                                <div className="rounded-xl bg-ds-parchment border border-ds-border px-3 py-3">
                                    <dt className="text-xs uppercase tracking-[0.15em] text-ds-gold-ink font-semibold">Days in a row</dt>
                                    <dd className="font-cormorant text-3xl font-semibold text-ds-text tabular-nums">{streak}</dd>
                                </div>
                                <div className="rounded-xl bg-ds-parchment border border-ds-border px-3 py-3">
                                    <dt className="text-xs uppercase tracking-[0.15em] text-ds-gold-ink font-semibold">Longest run</dt>
                                    <dd className="font-cormorant text-3xl font-semibold text-ds-text tabular-nums">{best}</dd>
                                </div>
                            </dl>
                        )}

                        <div className="mt-6 border-t border-ds-border pt-5">
                            <p className="text-sm text-ds-text-muted">Want to offer a seva at a temple?</p>
                            <button type="button" onClick={() => onNavigate('divyaMarga')} className={`${BTN_SECONDARY} mt-3 w-full`}>
                                <SacredIcon name="donation-hands" size={18} /> Paroksha Seva
                            </button>
                        </div>
                    </section>
                </div>

                {/* Milestones */}
                <section aria-labelledby="sadhana-badges-heading" className={`${CARD} mt-6 p-5 sm:p-7`}>
                    <div className="flex flex-wrap items-end justify-between gap-2">
                        <div>
                            <p className={EYEBROW}>Milestones</p>
                            <h2 id="sadhana-badges-heading" className="font-cormorant text-2xl sm:text-3xl font-semibold text-ds-text mt-1">Along the way</h2>
                        </div>
                        <p className="text-sm text-ds-text-muted">{earnedCount} of {milestones.length} reached</p>
                    </div>

                    <ul className="mt-5 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {milestones.map(m => (
                            <li
                                key={m.title}
                                className={`flex flex-col items-center rounded-xl p-4 border text-center ${m.earned ? 'bg-ds-parchment border-ds-gold/70' : 'bg-white border-dashed border-ds-border'}`}
                            >
                                <span className={m.earned ? '' : 'opacity-50'}>
                                    <IconMedallion icon={m.icon} size="sm" tone={m.earned ? 'gold' : 'mocha'} />
                                </span>
                                <h3 className="mt-2 font-cormorant text-lg font-semibold text-ds-text leading-tight">{m.title}</h3>
                                <p className="text-xs text-ds-text-muted mt-1 leading-relaxed">{m.desc}</p>
                                <p className={`mt-auto pt-2 text-xs font-semibold ${m.earned ? 'text-ds-maroon' : 'text-ds-text-muted'}`}>
                                    {m.earned ? 'Reached' : 'Not yet'}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </div>
    );
};

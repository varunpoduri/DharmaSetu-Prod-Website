import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { I18nContent, Language, ModalType, View } from '../types';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNotifications } from '../contexts/NotificationContext';

interface DailySadhanaProps {
    t: I18nContent;
    language: Language;
    onNavigate: (view: View, props?: any) => void;
    openModal: (type: ModalType, props?: any) => void;
}

// House style (matches the Chanting Zone and Coming Soon pages)
const FOCUS_RING = 'ignore-theme-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9]';
const CARD = 'bg-[#FFFDF9] border border-[#E8DFC9] rounded-3xl shadow-[0_1px_2px_rgba(59,15,15,0.04),0_12px_32px_-18px_rgba(107,23,23,0.18)]';
const EYEBROW = 'text-xs uppercase tracking-[0.2em] font-semibold text-[#7A5A1E]';
const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#6B1717] hover:bg-[#801C1C] text-[#FFFDF9] text-sm font-serif font-semibold transition-colors ${FOCUS_RING}`;
const BTN_DONE = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#F7EFE0] text-[#6B1717] border border-[#D9C9A3] text-sm font-serif font-semibold transition-colors disabled:cursor-default ${FOCUS_RING}`;

const today = () => new Date().toISOString().split('T')[0];

const LEVEL_TITLES = [
    { max: 2, title: 'Novice Seeker (आरम्भक)' },
    { max: 5, title: 'Dedicated Sadhaka (साधक)' },
    { max: 10, title: 'Dharma Guardian (धर्मपाल)' },
    { max: 20, title: 'Spiritual Guide (मार्गदर्शक)' },
    { max: 50, title: 'Enlightened Master (आत्मज्ञानी)' }
];

/** A small brass diya. Lit lamps carry a gold flame; unlit ones show only the wick. */
const Diya = ({ lit, label }: { lit: boolean; label: string }) => (
    <svg viewBox="0 0 40 44" className="w-9 h-10 sm:w-11 sm:h-12" role="img" aria-label={label}>
        {lit ? (
            <g className="sadhana-flame">
                <path d="M20 4c3.6 4.6 5.4 8.4 5.4 11.6a5.4 5.4 0 0 1-10.8 0C14.6 12.4 16.4 8.6 20 4z" fill="#D4AF37" />
                <path d="M20 10c1.7 2.3 2.6 4.1 2.6 5.8a2.6 2.6 0 0 1-5.2 0c0-1.7.9-3.5 2.6-5.8z" fill="#FFF4D6" />
            </g>
        ) : (
            <path d="M20 16v4" stroke="#8C7A66" strokeWidth="1.6" strokeLinecap="round" />
        )}
        <path d="M3 24h34c-1.6 8.2-8.4 13-17 13S4.6 32.2 3 24z" fill={lit ? '#6B1717' : '#EFE6D4'} stroke={lit ? '#6B1717' : '#B9A88A'} strokeWidth="1.4" />
        <path d="M14 37h12l-2 4h-8z" fill={lit ? '#8C6D35' : '#E2D6BE'} />
    </svg>
);

/** Daily Sadhana: today's practice checklist, streak and Sadhaka level. */
export const DailySadhana = ({ onNavigate, t }: DailySadhanaProps) => {
    const { currentUser: user } = useAuth();
    const { addToast } = useToast();
    const { addNotification } = useNotifications();
    const reduceMotion = useReducedMotion();

    const [diyaLit, setDiyaLit] = useState(() => localStorage.getItem('dharmasetu_diya_lit') === today());
    const [shlokaRecited, setShlokaRecited] = useState(() => localStorage.getItem('dharmasetu_shloka_recited') === today());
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
        localStorage.setItem('dharmasetu_diya_lit', today());
        addToast('🪔 You lit the Sacred Diya! +50 Sadhaka XP earned.', 'success');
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
        localStorage.setItem('dharmasetu_shloka_recited', today());
        addToast('📜 Verse recitation complete! +50 Sadhaka XP earned.', 'success');
        addNotification({
            title: 'Shloka Recited',
            message: 'Vedic resonance active in your consciousness. +50 XP',
            type: 'achievement',
            icon: 'book-open'
        });
    };

    const tasks = [
        {
            id: 'diya',
            title: 'Light Daily Virtual Diya',
            desc: 'Offer an auspicious ghee lamp for clarity, peace, and auspicious energy.',
            xp: 50,
            icon: 'flame',
            completed: diyaLit,
            actionLabel: diyaLit ? 'Lamp glowing' : 'Light diya',
            action: handleLightDiya
        },
        {
            id: 'japa',
            title: '108 Japa Mantra Recitation',
            desc: 'Rotate the sacred beads for Gayatri, Mahamrityunjaya, or Om Namah Shivaya in the Chanting Zone.',
            xp: 100,
            icon: 'om',
            completed: (user?.totalJapaCount || 0) > 0,
            actionLabel: 'Open Chanting Zone',
            action: () => onNavigate('chantingZone')
        },
        {
            id: 'shloka',
            title: 'Contemplate Verse of the Day',
            desc: 'Recite Sanskrit shloka with meaning and philosophical reflection.',
            xp: 50,
            icon: 'book-open',
            completed: shlokaRecited,
            actionLabel: shlokaRecited ? 'Verse recited' : 'Recite verse',
            action: handleReciteShloka
        },
        {
            id: 'darshan',
            title: 'Divine Temple Darshan',
            desc: 'View live morning Aarti or 360° virtual tour at sacred Jyotirlingas.',
            xp: 75,
            icon: 'eye',
            completed: false,
            actionLabel: 'Explore temples',
            action: () => onNavigate('temples')
        },
        {
            id: 'seva',
            title: 'Proof-of-Sankalpa Remote Seva',
            desc: 'Sponsor a rural temple abhishek or annadanam for ancestors and family.',
            xp: 150,
            icon: 'shield-check',
            completed: false,
            actionLabel: 'Book remote seva',
            action: () => onNavigate('divyaMarga')
        }
    ];

    const badges = [
        { title: 'Brahma Muhurta', desc: 'Awakened before sunrise for meditation', icon: 'sun', earned: true },
        { title: '7-Day Sadhaka', desc: 'Maintained spiritual discipline for 7 days', icon: 'flame', earned: localStreak >= 7 },
        { title: 'Teertha Pilgrim', desc: 'Explored 10+ sacred ancient shrines', icon: 'map-pin', earned: true },
        { title: 'Vedic Jnani', desc: 'Read sacred scriptures & upanishads', icon: 'book-open', earned: true },
        { title: 'Karmic Guardian', desc: 'Supported rural temple restoration', icon: 'heart-hand', earned: true }
    ];

    const doneCount = tasks.filter(task => task.completed).length;
    const dateLabel = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

    return (
        <div className="min-h-full bg-[#FAF5ED] text-[#3B0F0F] font-serif lining-nums px-4 pt-8 pb-32 md:px-8 md:py-12">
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
                            <Icon name="sun" className="w-4 h-4 text-[#6B1717]" /> {dateLabel}
                        </p>
                        <h1 className="font-cormorant text-4xl md:text-5xl font-bold text-[#3B0F0F] mt-1">{t.dailySadhana || 'Daily Sadhana'}</h1>
                        <p className="text-[#5C4A3A] mt-2 max-w-xl">
                            Five short practices for today. Do them in any order; each one you finish lights a lamp.
                        </p>
                    </div>

                    <section aria-labelledby="sadhana-today-heading" className={`${CARD} px-5 py-4 sm:px-6`}>
                        <h2 id="sadhana-today-heading" className="sr-only">Today’s progress</h2>
                        <div className="flex items-end justify-between gap-1 sm:gap-2 border-b border-[#D4AF37]/60 pb-2">
                            {tasks.map(task => (
                                <Diya key={task.id} lit={task.completed} label={`${task.title}: ${task.completed ? 'done' : 'not done yet'}`} />
                            ))}
                        </div>
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-sm">
                            <p className="text-[#3B0F0F]" aria-live="polite">
                                <strong className="font-cormorant text-2xl font-bold tabular-nums">{doneCount}</strong>
                                <span className="text-[#5C4A3A]"> of {tasks.length} practices done</span>
                            </p>
                            <p className="flex items-center gap-1.5 text-[#6B1717] font-semibold">
                                <Icon name="flame" className="w-4 h-4" /> {localStreak}-day streak
                            </p>
                        </div>
                    </section>
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                    {/* Today's practice checklist */}
                    <section aria-labelledby="sadhana-practice-heading" className={`${CARD} p-5 sm:p-7`}>
                        <p className={EYEBROW}>Checklist</p>
                        <h2 id="sadhana-practice-heading" className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F] mt-1">Today’s practice</h2>
                        <p className="text-sm text-[#5C4A3A] mt-1">Each practice counts once a day and earns Sadhaka XP.</p>

                        <ul className="mt-5 divide-y divide-[#E8DFC9]">
                            {tasks.map(task => (
                                <li key={task.id} className="py-5 first:pt-2 last:pb-0 flex flex-col gap-4 sm:flex-row sm:items-center">
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <span
                                            className={`mt-0.5 shrink-0 w-10 h-10 rounded-full flex items-center justify-center border ${task.completed
                                                ? 'bg-[#6B1717] border-[#6B1717] text-[#FFFDF9]'
                                                : 'bg-[#FAF5ED] border-[#D9C9A3] text-[#6B1717]'}`}
                                            aria-hidden="true"
                                        >
                                            <Icon name={(task.completed ? 'check' : task.icon) as any} className="w-5 h-5" />
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F] leading-snug">
                                                {task.title}
                                                <span className="sr-only">{task.completed ? ' (done)' : ' (not done yet)'}</span>
                                            </h3>
                                            <p className="text-sm text-[#5C4A3A] leading-relaxed mt-0.5">{task.desc}</p>
                                            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#7A5A1E] mt-1.5">+{task.xp} XP</p>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={task.action}
                                        disabled={task.completed && task.id === 'diya'}
                                        className={`${task.completed ? BTN_DONE : BTN_PRIMARY} w-full sm:w-auto sm:min-w-[11rem] shrink-0`}
                                    >
                                        {task.completed && <Icon name="check-circle" className="w-4 h-4" />}
                                        <span>{task.actionLabel}</span>
                                        {!task.completed && <Icon name="arrow-right" className="w-4 h-4" />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Level & XP */}
                    <section aria-labelledby="sadhana-level-heading" className={`${CARD} p-5 sm:p-6 lg:sticky lg:top-24`}>
                        <p className={EYEBROW}>Sadhaka level</p>
                        <h2 id="sadhana-level-heading" className="font-cormorant text-3xl font-bold text-[#3B0F0F] mt-1">Level {level}</h2>
                        <p className="text-[#6B1717] font-semibold mt-0.5">{currentTitle}</p>

                        <div className="mt-5">
                            <div className="flex justify-between items-baseline text-sm mb-2">
                                <span className="text-[#5C4A3A]">Progress to level {level + 1}</span>
                                <span className="font-semibold text-[#3B0F0F] tabular-nums">{xpInCurrentLevel} / 500 XP</span>
                            </div>
                            <div
                                className="h-3 w-full rounded-full bg-[#F3EAD8] border border-[#E8DFC9] overflow-hidden"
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
                                    className="h-full rounded-full bg-gradient-to-r from-[#6B1717] to-[#B8860B]"
                                />
                            </div>
                        </div>

                        <dl className="mt-5 grid grid-cols-2 gap-3 text-center">
                            <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] px-3 py-2.5">
                                <dt className="text-xs uppercase tracking-[0.15em] text-[#7A5A1E] font-semibold">Total XP</dt>
                                <dd className="font-cormorant text-3xl font-bold text-[#3B0F0F] tabular-nums">{localXp}</dd>
                            </div>
                            <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] px-3 py-2.5">
                                <dt className="text-xs uppercase tracking-[0.15em] text-[#7A5A1E] font-semibold">Dharma coins</dt>
                                <dd className="font-cormorant text-3xl font-bold text-[#3B0F0F] tabular-nums">{user?.dharmaCoins || 120}</dd>
                            </div>
                        </dl>

                        <ul className="mt-5 space-y-1.5 text-sm text-[#5C4A3A]">
                            {LEVEL_TITLES.map((l, i) => {
                                const from = i === 0 ? 1 : LEVEL_TITLES[i - 1].max + 1;
                                const current = l.title === currentTitle;
                                return (
                                    <li key={l.title} className={`flex justify-between gap-3 ${current ? 'text-[#6B1717] font-semibold' : ''}`}>
                                        <span>{l.title.split(' (')[0]}</span>
                                        <span className="tabular-nums shrink-0">Lv {from}–{l.max}{current && <span className="sr-only"> (your rank)</span>}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                </div>

                {/* Badges & milestones */}
                <section aria-labelledby="sadhana-badges-heading" className={`${CARD} mt-6 p-5 sm:p-7`}>
                    <p className={EYEBROW}>Milestones</p>
                    <h2 id="sadhana-badges-heading" className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F] mt-1">Sacred badges</h2>
                    <p className="text-sm text-[#5C4A3A] mt-1">Earned through steady practice.</p>

                    <ul className="mt-5 grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                        {badges.map(badge => (
                            <li
                                key={badge.title}
                                className={`rounded-2xl p-4 border text-center ${badge.earned
                                    ? 'bg-[#FAF5ED] border-[#D4AF37]/70'
                                    : 'bg-[#FFFDF9] border-dashed border-[#D9C9A3]'}`}
                            >
                                <span
                                    className={`mx-auto mb-2 w-10 h-10 rounded-full flex items-center justify-center ${badge.earned ? 'bg-[#6B1717] text-[#F3D98B]' : 'bg-[#F3EAD8] text-[#8C7A66]'}`}
                                    aria-hidden="true"
                                >
                                    <Icon name={badge.icon as any} className="w-5 h-5" />
                                </span>
                                <h3 className="font-cormorant text-lg font-bold text-[#3B0F0F] leading-tight">{badge.title}</h3>
                                <p className="text-xs text-[#5C4A3A] mt-1 leading-relaxed">{badge.desc}</p>
                                <p className={`text-xs font-semibold mt-2 ${badge.earned ? 'text-[#6B1717]' : 'text-[#5C4A3A]'}`}>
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

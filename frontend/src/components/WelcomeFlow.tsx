import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { I18nContent, Language, View } from '../types';
import { IconMedallion, SacredIcon, OrnamentDivider, type SacredIconName } from './sacred';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useContentVersion } from '../contexts/ContentVersion';

interface WelcomeFlowProps {
    t: I18nContent;
    onComplete: () => void;
    onNavigate: (view: View) => void;
    currentLang?: Language;
    setLang?: (lang: Language) => void;
}

export const ONBOARDED_KEY = 'dharmasetu_onboarded';

/** The four live sections, described plainly. */
const PILLARS: { icon: SacredIconName; name: string; line: string; view: View }[] = [
    { icon: 'diya', name: 'Paroksha Seva', line: 'Book a pooja at a temple in India, offered with the sankalpa in your name.', view: 'divyaMarga' as View },
    { icon: 'cart-thali', name: 'Dharma Mart', line: 'Order pooja essentials and devotional items.', view: 'mart' as View },
    { icon: 'palm-leaf-manuscript', name: 'Dharma Gurukul', line: 'Read and learn from the scriptures at your own pace.', view: 'knowledge' as View },
    { icon: 'meditation', name: 'Meditation Zone', line: 'Guided meditation and mantra chanting for a daily practice.', view: 'meditationZone' as View },
];

interface Step {
    icon: SacredIconName;
    title: string;
    /** Short gold line under the title (restored original tour only). */
    subtitle?: string;
    body: string;
    content?: 'pillars' | 'language';
}

const STEPS: Step[] = [
    {
        icon: 'om',
        title: 'Welcome to Dharma Setu',
        body: 'Seva, study and sadhana, wherever you are. Here is a short look at what you can do today.',
    },
    {
        icon: 'kamal',
        title: 'Four ways to begin',
        body: 'Each section is open now. You can reach all of them from the menu at any time.',
        content: 'pillars',
    },
    {
        icon: 'scroll',
        title: 'Choose your language',
        body: 'Dharma Setu is available in English, Hindi and Telugu. You can change this later from the menu.',
        content: 'language',
    },
];

/**
 * The original five-step tour (before the redesign), restored for Content: Old.
 * Copy is unchanged; the gradient headers became the brand band and medallion.
 * The language step is kept at the end so the language choice still works.
 */
const OLD_STEPS: Step[] = [
    {
        icon: 'om',
        title: 'Welcome to Dharma Setu',
        subtitle: 'The distance between you and the Divine is now zero',
        body: 'Explore ancient temples, book poojas, join yatras, and grow spiritually — all from one place.',
    },
    {
        icon: 'temple',
        title: 'Discover Temples',
        subtitle: '150+ sacred temples across India',
        body: 'Browse temples by state, check live crowd levels, book darshan, and view 360° virtual tours.',
    },
    {
        icon: 'diya',
        title: 'Book Poojas & Sevas',
        subtitle: 'Remote poojas at rural temples',
        body: 'Book poojas performed by verified pandits. Receive geotagged video proof and prasad delivered home.',
    },
    {
        icon: 'compass-mandala',
        title: 'Plan Sacred Yatras',
        subtitle: 'AI-powered pilgrimage planner',
        body: 'Build custom pilgrimage itineraries with route planning, accommodation, and group bookings.',
    },
    {
        icon: 'book-open-ornate',
        title: 'Sacred Knowledge',
        subtitle: '190+ spiritual texts & scriptures',
        body: 'Read the Vedas, Upanishads, Bhagavad Gita, and more in your language. Chant mantras with AI guidance.',
    },
    STEPS[2],
];

/**
 * First-visit tour, shown once. Parchment card, dark pink band with a gold
 * medallion, plain copy about what is live today. Skip is always available.
 */
export const WelcomeFlow: React.FC<WelcomeFlowProps> = ({ onComplete, onNavigate, currentLang, setLang }) => {
    const [step, setStep] = useState(0);
    const { isOld } = useContentVersion();
    const steps = isOld ? OLD_STEPS : STEPS;
    const dialogRef = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    useFocusTrap(dialogRef, true, { initialFocus: '[data-autofocus]' });

    const finish = () => {
        try { localStorage.setItem(ONBOARDED_KEY, 'true'); } catch { /* storage unavailable */ }
        onComplete();
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const stepIndex = Math.min(step, steps.length - 1);
    const isLast = stepIndex === steps.length - 1;
    const current = steps[stepIndex];
    const next = () => (isLast ? finish() : setStep(s => s + 1));

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#2A0816]/55 p-4">
            <div
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="welcome-title"
                aria-describedby="welcome-body"
                className="flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-ds-border bg-ds-parchment shadow-ds-2"
            >
                {/* Band */}
                <div className="relative flex shrink-0 flex-col items-center bg-ds-darkpink px-6 pb-5 pt-6 text-center">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                            key={current.icon}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: reduceMotion ? 0 : 0.2 }}
                        >
                            <IconMedallion icon={current.icon} size="md" tone="darkpink" />
                        </motion.div>
                    </AnimatePresence>
                    <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold">
                        Step {stepIndex + 1} of {steps.length}
                    </p>
                </div>
                <div className="min-h-0 flex-1 overflow-y-auto">
                <div className="flex justify-center pt-4">
                    <OrnamentDivider width={160} />
                </div>

                {/* Content */}
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={`${isOld ? 'old' : 'new'}-${stepIndex}`}
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.22, ease: 'easeOut' }}
                        className="px-6 pb-2 pt-3 text-center sm:px-8"
                    >
                        <h2 id="welcome-title" className="font-cormorant text-[1.85rem] font-semibold leading-tight text-ds-text">
                            {current.title}
                        </h2>
                        {current.subtitle && (
                            <p className="mt-1 text-sm font-semibold text-ds-gold-ink">{current.subtitle}</p>
                        )}
                        <p id="welcome-body" className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ds-text-muted">
                            {current.body}
                        </p>

                        {current.content === 'pillars' && (
                            <ul className="mt-5 space-y-2 text-left">
                                {PILLARS.map(p => (
                                    <li key={p.name}>
                                        <button
                                            type="button"
                                            onClick={() => { finish(); onNavigate(p.view); }}
                                            className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-ds-border bg-white px-3.5 py-3 text-left transition-colors hover:border-ds-gold"
                                        >
                                            <SacredIcon name={p.icon} size={22} className="mt-0.5 shrink-0 text-ds-gold-ink" />
                                            <span>
                                                <span className="block text-sm font-semibold text-ds-text">{p.name}</span>
                                                <span className="block text-[13px] leading-snug text-ds-text-muted">{p.line}</span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}

                        {current.content === 'language' && currentLang && setLang && (
                            <div className="mt-5 flex justify-center">
                                <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* Progress */}
                <div className="mt-4 flex justify-center gap-2" aria-label="Tour progress">
                    {steps.map((s, i) => (
                        <button
                            key={s.title}
                            type="button"
                            onClick={() => setStep(i)}
                            aria-label={`Step ${i + 1}: ${s.title}`}
                            aria-current={i === stepIndex ? 'step' : undefined}
                            className="flex h-6 cursor-pointer items-center px-0.5"
                        >
                            <span
                                className={`block h-2 rounded-full transition-all duration-200 ${
                                    i === stepIndex ? 'w-6 bg-ds-darkpink' : 'w-2 bg-ds-gold/70 hover:bg-ds-gold'
                                }`}
                            />
                        </button>
                    ))}
                </div>

                </div>

                {/* Actions */}
                <div className="flex shrink-0 items-center justify-between gap-3 px-6 pb-6 pt-4 sm:px-8">
                    {isLast && !isOld ? (
                        <button type="button" onClick={() => setStep(s => s - 1)} className="btn-tertiary">
                            Back
                        </button>
                    ) : (
                        <button type="button" onClick={finish} className="btn-tertiary">
                            Skip
                        </button>
                    )}
                    <button type="button" data-autofocus onClick={next} className="btn-primary min-w-[8.5rem]">
                        {isLast ? (isOld ? 'Get Started' : 'Start exploring') : 'Next'}
                    </button>
                </div>
            </div>
        </div>
    );
};

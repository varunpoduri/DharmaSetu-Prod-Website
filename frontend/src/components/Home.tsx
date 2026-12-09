import React from 'react';
import { I18nContent, Temple, Language, RemoteSeva } from '../types';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { useHomePageData } from '../hooks/useHomePageData';
import { Badge, IconMedallion, SacredCard, SacredIcon, SectionHeading, type SacredIconName } from './sacred';
import { BTN_TERTIARY, CONTAINER, SECTION_PAD, Section, SectionError, linkTo } from './Section';
import { TempleHero } from './TempleHero';
import { SlokaOfTheDay } from './SlokaOfTheDay';
import { HowItWorks } from './HowItWorks';
import { Footer } from './Footer';

/*
 * Home is a landing page for the live MVP. It only links to live views
 * (routes.ts MVP_LIVE_VIEWS); modules that are not open yet are named once,
 * in the "Coming soon" note, with no call to action.
 *
 *   1. Hero                 book a seva / visit Dharma Mart
 *   2. What you can do      the four modules, then three daily-practice tools
 *   3. Sevas open for booking   live Paroksha Seva catalogue (loading / error / empty states)
 *   4. How a seva reaches the temple   the four booking steps
 *   5. Sloka of the day
 *   6. Coming soon
 *   (The footer that follows carries the closing verse, dharmo rakshati rakshitah.)
 */

interface Offering {
    view: string;
    title: string;
    description: string;
    action: string;
    icon: SacredIconName;
}

const MODULES: Offering[] = [
    {
        view: 'divyaMarga',
        title: 'Paroksha Seva',
        description: 'Book a pooja, abhishekam or homa at a temple in India, with your name and gotra in the sankalpa.',
        action: 'Book a seva',
        icon: 'diya',
    },
    {
        view: 'mart',
        title: 'Dharma Mart',
        description: 'Pooja samagri and devotional essentials from Indian artisans, delivered to your home.',
        action: 'Visit Dharma Mart',
        icon: 'cart-thali',
    },
    {
        view: 'knowledge',
        title: 'Dharma Gurukul',
        description: 'Courses, stories and texts on Sanatana Dharma, from the Vedas and Itihasas to daily practice.',
        action: 'Start learning',
        icon: 'guru',
    },
    {
        view: 'meditationZone',
        title: 'Meditation Zone',
        description: 'Guided dhyana, pranayama and mantra meditation sessions rooted in the yogic tradition.',
        action: 'Begin a session',
        icon: 'meditation',
    },
];

const PRACTICE: Offering[] = [
    {
        view: 'chantingZone',
        title: 'Chanting Zone',
        description: 'Learn mantras and slokas with their meanings, and keep count with a 108-bead japa counter.',
        action: 'Start chanting',
        icon: 'mala',
    },
    {
        view: 'dailySadhana',
        title: 'Daily Sadhana',
        description: 'A short practice for each day: light a diya, chant japa and reflect on a verse.',
        action: "Open today's sadhana",
        icon: 'sunrise',
    },
    {
        view: 'library',
        title: 'Vedic Scriptures',
        description: 'Overviews of the four Vedas: how they are arranged, their principal suktas, rishis and deities.',
        action: 'Read about the Vedas',
        icon: 'palm-leaf-manuscript',
    },
];

const COMING_SOON: { label: string; icon: SacredIconName }[] = [
    { label: 'Temple histories', icon: 'gopuram' },
    { label: 'Pilgrimage yatras', icon: 'mountain' },
    { label: 'Live darshan', icon: 'temple-bell-arch' },
    { label: 'Satsang community', icon: 'sangha' },
    { label: 'Temple restoration', icon: 'kalash' },
];

/** One card per destination: medallion, title, one sentence, and the action it leads to. */
const OfferingCard: React.FC<{ item: Offering }> = ({ item }) => (
    <SacredCard {...linkTo(item.view)} className="h-full">
        <div className="flex h-full flex-col items-center text-center">
            <IconMedallion icon={item.icon} size="md" />
            <h3 className="mt-5 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{item.title}</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-ds-text-muted">{item.description}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold text-ds-maroon">
                {item.action}
                <span aria-hidden="true">&rarr;</span>
            </span>
        </div>
    </SacredCard>
);

const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** Pick up to three sevas of different kinds so the preview shows the range on offer. */
const previewSevas = (sevas: RemoteSeva[]) => {
    const seen = new Set<string>();
    const picked: RemoteSeva[] = [];
    // Sevas with a temple photo first, catalogue order otherwise.
    const ordered = [...sevas].sort((a, b) => Number(!a.imageUrl) - Number(!b.imageUrl));
    for (const s of ordered) {
        if (seen.has(s.category)) continue;
        seen.add(s.category);
        picked.push(s);
        if (picked.length === 3) break;
    }
    return picked;
};

/** Temple photo, or a quiet emblem panel when the seva has no usable photo. */
const SevaImage: React.FC<{ seva: RemoteSeva }> = ({ seva }) => {
    const [failed, setFailed] = React.useState(false);
    return (
        <div className="aspect-[4/3] w-full overflow-hidden bg-ds-parchment">
            {seva.imageUrl && !failed ? (
                <img
                    src={seva.imageUrl}
                    alt={seva.templeName}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                    onError={() => setFailed(true)}
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center border-b border-ds-border">
                    <IconMedallion icon="gopuram" size="lg" title={seva.templeName} />
                </div>
            )}
        </div>
    );
};

const SevaCard: React.FC<{ seva: RemoteSeva }> = ({ seva }) => (
    <SacredCard {...linkTo('divyaMarga')} className="h-full overflow-hidden p-0! sm:p-0!">
        <div className="flex h-full flex-col">
            <SevaImage seva={seva} />
            <div className="flex flex-1 flex-col p-6">
                <div>
                    <Badge tone="gold">{seva.category}</Badge>
                </div>
                <h3 className="mt-3 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{seva.name}</h3>
                <p className="mt-2 flex items-start gap-2 text-sm text-ds-text-muted">
                    <SacredIcon name="temple" size={18} className="mt-px shrink-0 text-ds-gold-ink" />
                    <span>
                        {seva.templeName}, {seva.templeLocation}
                    </span>
                </p>
                <div className="mt-auto pt-6">
                    <div className="flex items-end justify-between gap-3 border-t border-ds-border pt-4">
                        <p className="text-sm text-ds-text-muted">
                            <span className="block font-cormorant text-2xl font-semibold leading-none text-ds-text">{rupees(seva.cost)}</span>
                            <span className="mt-1 block">{seva.duration}</span>
                        </p>
                        <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ds-maroon">
                            Book this seva <span aria-hidden="true">&rarr;</span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </SacredCard>
);

const SevaSkeleton = () => (
    <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-ds-border bg-white">
        <div className="aspect-[4/3] bg-ds-border/50 motion-safe:animate-pulse" />
        <div className="space-y-3 p-6">
            <div className="h-6 w-24 rounded-full bg-ds-border/60" />
            <div className="h-7 w-3/4 rounded bg-ds-border/60" />
            <div className="h-4 w-2/3 rounded bg-ds-border/50" />
            <div className="mt-6 h-10 w-full rounded bg-ds-border/40" />
        </div>
    </div>
);

export interface HomeProps {
    t: I18nContent;
    language: Language;
    setLanguage?: (lang: Language) => void;
    /* The props below are passed by App for older Home sections; kept so the call site still type-checks. */
    onDarshanClick?: (temple: Temple) => void;
    yatraPlan?: Temple[];
    isInYatraPlan?: (templeId: number) => boolean;
    onToggleYatraPlan?: (temple: Temple) => void;
    onMenuClick?: () => void;
}

export const Home = ({ t, language, setLanguage, onMenuClick }: HomeProps) => {
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const { data, isLoading, errors, retry } = useHomePageData(language);
    const sevas = previewSevas(data.sevas);

    const setLang =
        setLanguage ||
        ((lang: Language) => {
            localStorage.setItem('dharma_lang', lang);
            window.location.reload();
        });

    return (
        <div className="w-full overflow-x-hidden bg-ds-parchment text-ds-text">
            <TempleHero
                t={t}
                currentLang={language}
                setLang={setLang}
                currentUser={currentUser}
                onLoginClick={() => openModal('login')}
                onMenuClick={onMenuClick}
            />

            {/* 2. What you can do */}
            <section id="what-you-can-do" aria-labelledby="what-you-can-do-title" className={SECTION_PAD}>
                <div className={CONTAINER}>
                    <SectionHeading
                        id="what-you-can-do-title"
                        eyebrow="What you can do on Dharma Setu"
                        title="Four ways to begin"
                        subtitle="Offer a seva at a temple, bring home what your puja needs, learn the tradition, or sit quietly for a while."
                    />
                    <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {MODULES.map(item => (
                            <li key={item.view}>
                                <OfferingCard item={item} />
                            </li>
                        ))}
                    </ul>

                    <div className="mt-16 flex items-center gap-4" role="presentation">
                        <span className="h-px flex-1 bg-ds-border" />
                        <h3 className="text-xs font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">For your daily practice</h3>
                        <span className="h-px flex-1 bg-ds-border" />
                    </div>
                    <ul className="mt-8 grid gap-6 md:grid-cols-3">
                        {PRACTICE.map(item => (
                            <li key={item.view}>
                                <OfferingCard item={item} />
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            {/* 3. Sevas open for booking (live catalogue) */}
            <Section
                id="sevas"
                eyebrow="Paroksha Seva"
                title="Sevas open for booking"
                subtitle="A selection of the temple sevas you can book today, with the sankalpa made in your name."
                viewAll={{ view: 'divyaMarga', label: 'See all sevas' }}
                className="border-y border-ds-border bg-ds-ivory"
            >
                {errors.sevas && data.sevas.length === 0 ? (
                    <SectionError message="The seva list could not be loaded. Check your connection and try again." onRetry={retry} />
                ) : isLoading.sevas ? (
                    <div role="status" aria-label="Loading sevas" className="grid gap-6 md:grid-cols-3">
                        {[0, 1, 2].map(i => <SevaSkeleton key={i} />)}
                    </div>
                ) : sevas.length === 0 ? (
                    <div className="flex flex-col items-center rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
                        <IconMedallion icon="kalash" size="md" />
                        <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ds-text-muted">
                            No sevas are open for booking at the moment. New sevas are added as temples join Paroksha Seva.
                        </p>
                        <a {...linkTo('divyaMarga')} className={`${BTN_TERTIARY} mt-3`}>
                            Visit Paroksha Seva <span aria-hidden="true">&rarr;</span>
                        </a>
                    </div>
                ) : (
                    <ul className="grid gap-6 md:grid-cols-3">
                        {sevas.map(seva => (
                            <li key={seva.id}>
                                <SevaCard seva={seva} />
                            </li>
                        ))}
                    </ul>
                )}
            </Section>

            {/* 4. How a seva reaches the temple */}
            <HowItWorks />

            {/* 5. Sloka of the day */}
            <section id="sloka-of-the-day" aria-labelledby="sloka-title" className={SECTION_PAD}>
                <div className={CONTAINER}>
                    <SectionHeading
                        id="sloka-title"
                        eyebrow={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                        title="Sloka of the day"
                        className="mb-12"
                    />
                    <SlokaOfTheDay />
                </div>
            </section>

            {/* 6. Coming soon: named once, no calls to action */}
            <section aria-labelledby="coming-soon-title" className="pb-16 md:pb-24">
                <div className={CONTAINER}>
                    <div className="rounded-2xl border border-ds-border bg-ds-ivory px-6 py-8 sm:px-10">
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                                <h2 id="coming-soon-title" className="font-cormorant text-2xl font-semibold text-ds-text">
                                    Coming soon
                                </h2>
                                <p className="text-sm leading-relaxed text-ds-text-muted">
                                    These sections are being prepared and will open here when they are ready.
                                </p>
                            </div>
                            <ul className="grid grid-cols-1 gap-x-6 gap-y-4 border-t border-ds-border pt-6 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
                                {COMING_SOON.map(item => (
                                    <li key={item.label} className="flex items-center gap-2.5 text-[15px] text-ds-text-muted">
                                        <SacredIcon name={item.icon} size={22} className="shrink-0 text-ds-gold-ink" />
                                        {item.label}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            </section>

            <Footer t={t} />
        </div>
    );
};

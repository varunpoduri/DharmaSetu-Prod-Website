import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { I18nContent, Temple, Pooja, Yatra, Book, Sloka, Testimonial, MajorEvent, Language, RemoteSeva } from '../types';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { SLOKA_DATA } from '../constants';
import { useHomePageData } from '../hooks/useHomePageData';
import { Icon } from './Icon';
import { SacredIcon, IconMedallion, Badge, SacredCard } from './sacred';
import { linkTo } from './Section';
import './homeAnimations.css';
import { FEATURES } from '../features';

// Core Layout & Devotional Components
import { Section } from './Section';
import { SlokaOfTheDay } from './SlokaOfTheDay';
import { TempleCard } from './TempleCard';
import { PoojaCard } from './PoojaCard';
import { YatraCard } from './YatraCard';
import { EventCard } from './EventCard';
import { VRDarshan } from './VRDarshan';
import { FestivalCalendar } from './FestivalCalendar';
import { TestimonialCard } from './TestimonialCard';
import { Footer } from './Footer';
import { CardAnimator } from './CardAnimator';
import { useInView } from '../hooks/useInView';
import { LiveDarshanCard } from './LiveDarshanCard';
import { DonationCard } from './DonationCard';
import { FeaturedYatra } from './FeaturedYatra';
import { PersonalizedFeed } from './PersonalizedFeed';
import { CustomYatraCard } from './CustomYatraCard';
import { PanditCard } from './PanditCard';
import { CarouselSlider } from './CarouselSlider';
import { getDailySloka } from '../services/aiService';

// Authentic Temple Experience Components matching reference design
import { TempleHero } from './TempleHero';
import { WhatWeOffer } from './WhatWeOffer';
import { HowItWorks } from './HowItWorks';
import { TriPillarShowcase } from './TriPillarShowcase';
import { SacredShlokaBanner } from './SacredShlokaBanner';
import { FaqSection } from '../seo/FaqSection';
import { PAGE_FAQS } from '../seo/faqs';

// Skeletons
import { TempleCardSkeleton } from './TempleCardSkeleton';
import { PoojaCardSkeleton } from './PoojaCardSkeleton';
import { YatraCardSkeleton } from './YatraCardSkeleton';
import { EventCardSkeleton } from './EventCardSkeleton';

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

/** Small inline notice shown when a single home section fails to load. */
const SectionLoadError = ({ onRetry }: { onRetry: () => void }) => (
    <div role="alert" className="flex items-center justify-center gap-3 py-6 px-4 rounded-2xl border border-dashed border-[#E8DFC9] bg-white/70 text-sm text-[#6D4C41]">
        <Icon name="alert-triangle" className="w-4 h-4 text-[#6B1717]" />
        <span>Couldn't load this section.</span>
        <button
            type="button"
            onClick={onRetry}
            className="font-serif font-bold text-[#6B1717] underline underline-offset-2 hover:text-[#801C1C] cursor-pointer"
        >
            Retry
        </button>
    </div>
);

export interface HomeProps {
    t: I18nContent;
    language: Language;
    setLanguage?: (lang: Language) => void;
    onDarshanClick: (temple: Temple) => void;
    yatraPlan: Temple[];
    isInYatraPlan: (templeId: number) => boolean;
    onToggleYatraPlan: (temple: Temple) => void;
    onMenuClick?: () => void;
}

export const Home = ({ 
    t, 
    language, 
    setLanguage, 
    onDarshanClick, 
    yatraPlan, 
    isInYatraPlan, 
    onToggleYatraPlan, 
    onMenuClick 
}: HomeProps) => {
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { data, isLoading, errors, retry } = useHomePageData(language);
    // A section only shows the error notice when it failed and has nothing cached to show.
    const failed = (key: keyof typeof errors) => errors[key] && data[key].length === 0;
    const sevas = previewSevas(data.sevas);

    const [dailySloka, setDailySloka] = useState<Sloka | null>(SLOKA_DATA[language][0]);

    useEffect(() => {
        let isCancelled = false;
        getDailySloka(language).then(data => {
            if (!isCancelled) {
                setDailySloka(data);
            }
        }).catch(err => {
            console.error("Failed to fetch daily sloka, using fallback.", err);
        });
        return () => { isCancelled = true; };
    }, [language]);

    const handleLoginOrAction = (action: () => void) => {
        if (!currentUser) {
            openModal('login');
        } else {
            action();
        }
    };

    const handlePoojaBooking = (pooja: Pooja) => {
        handleLoginOrAction(() => {
            openModal('poojaBooking', { pooja });
        });
    };

    const handleAskGuruAboutPooja = (pooja: Pooja) => {
        openModal('aiGuruChat', { pooja });
    };

    const navigateTo = (path: string) => {
        window.location.hash = path;
    };

    const forgottenTempleRef = useRef<HTMLElement>(null);
    const forgottenTempleVisible = useInView(forgottenTempleRef as React.RefObject<Element>, { once: true, threshold: 0.15 });
    const balViharRef = useRef<HTMLDivElement>(null);
    const balViharVisible = useInView(balViharRef as React.RefObject<Element>, { once: true, threshold: 0.2 });

    return (
        // --anchor-offset: room left above a section when the header menu jumps to it. The sticky
        // site header (about 65px) shows on mobile; on desktop Home has no sticky header.
        <div className="w-full overflow-x-hidden [--anchor-offset:5rem] md:[--anchor-offset:1rem]">
            {/* 1. Authentic Temple Hero Vista */}
            <TempleHero
                t={t}
                currentLang={language}
                setLang={setLanguage || ((lang: Language) => {
                    localStorage.setItem('dharma_lang', lang);
                    window.location.reload();
                })}
                currentUser={currentUser}
                onNavigate={navigateTo}
                openModal={openModal}
                onLoginClick={() => openModal('login')}
                onMenuClick={onMenuClick}
            />

            <div className="bg-[#FAF5ED] relative text-[#3B0F0F]">
                {/* 2. Daily Sloka & Daily Dharma Quest (Immediate Sacred Touchpoint) */}
                <div className="container mx-auto px-4 sm:px-6 pt-8 pb-4">
                    {dailySloka && (
                        <div id="verse-of-the-day" className="mb-8 scroll-mt-[var(--anchor-offset,5rem)]">
                            <SlokaOfTheDay sloka={dailySloka} t={t} currentLanguage={language} />
                        </div>
                    )}

                    {/* Daily Dharma Quest (when logged in) */}
                    {currentUser && (
                        <div className="mb-10 animate-fade-in-up">
                            <div className="bg-white/95 border border-[#E8DFC9] rounded-3xl p-5 sm:p-7 flex flex-col md:flex-row items-center justify-between gap-5 overflow-hidden relative group shadow-[0_8px_30px_rgba(140,109,53,0.06)] hover:border-[#D4AF37]/50 transition-all">
                                <div className="absolute -right-10 -top-10 w-48 h-48 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors duration-700 pointer-events-none" />

                                <div className="flex items-center gap-4 sm:gap-6 z-10 w-full md:w-auto">
                                    <div className="relative w-14 h-14 sm:w-18 sm:h-18 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/60 shadow-xs">
                                        <div className="absolute inset-0 rounded-2xl border-2 border-dashed border-amber-400/40 animate-slow-spin pointer-events-none" />
                                        <Icon name="lotus" className="w-7 h-7 sm:w-9 sm:h-9 text-amber-700 drop-shadow-[0_0_8px_rgba(245,158,11,0.4)]" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#3B0F0F]">Daily Dharma Quest</h3>
                                            <span className="px-2.5 py-0.5 bg-[#FBF3DC] text-ds-gold-ink text-xs uppercase tracking-widest font-bold rounded-full border border-[#E7C056]/60">Day {currentUser.currentStreak || 1}</span>
                                        </div>
                                        <p className="text-[#6D4C41] text-xs sm:text-sm">Maintain your daily spiritual streak with sacred japa and deepam.</p>
                                    </div>
                                </div>

                                <div className="flex w-full md:w-auto gap-3 z-10">
                                    <button
                                        type="button"
                                        onClick={() => navigateTo('/chakraSanctuary')}
                                        className="flex-1 md:flex-none px-5 py-2.5 bg-amber-50/80 text-[#8C6D35] border border-amber-300/50 hover:bg-amber-100 font-serif font-bold text-xs sm:text-sm rounded-full shadow-xs hover:shadow transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Icon name="flame" className="w-4 h-4 text-amber-600" />
                                        <span>Light Diya</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => navigateTo('/chantingZone')}
                                        className="flex-1 md:flex-none px-5 py-2.5 bg-[#6B1717] hover:bg-[#801C1C] text-white font-serif font-bold text-xs sm:text-sm rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <span>Start Japa</span>
                                        <Icon name="chevron-right" className="w-3.5 h-3.5 text-amber-300" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 3. WHAT WE OFFER: 5 Circular Medallions */}
                <div id="spiritual-journey" className="scroll-mt-[var(--anchor-offset,5rem)]">
                    <WhatWeOffer
                        onNavigate={navigateTo}
                        /* With the AI Guru held back, "Personal Guidance" opens Daily Sadhana instead. */
                        onOpenGuru={FEATURES.aiGuru ? () => openModal('aiGuruChat') : undefined}
                    />
                </div>

                {/* 4. THE THREE PRIMARY PILLARS: Paroksha Seva, Dharma Mart, Knowledge */}
                <TriPillarShowcase onNavigate={navigateTo} />

                {/* 5. Personalized Recommendations Feed (if available) */}
                <PersonalizedFeed t={t} language={language} />

                {/* 6. Featured Sacred Temples (Powered by smooth CarouselSlider) */}
                <Section 
                    id="featured-temples" 
                    title={t.featuredTemples} 
                    icon={<Icon name="temple" className="w-8 h-8" />} 
                    onViewAll={() => navigateTo('/temples')} 
                    viewAllText={t.exploreAll}
                >
                    {failed('temples') ? <SectionLoadError onRetry={retry} /> : isLoading.temples ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[350px] shrink-0">
                                    <TempleCardSkeleton />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Featured Temples Carousel" 
                            itemClassName="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[350px] shrink-0 snap-start"
                        >
                            {data.temples.slice(0, 8).map(temple => (
                                <CardAnimator key={temple.id}>
                                    <TempleCard
                                        temple={temple}
                                        t={t}
                                        onSelectTemple={() => navigateTo(`/templeDetail/${temple.id}`)}
                                        onBookDarshan={() => onDarshanClick(temple)}
                                        primaryAction="history"
                                        onVirtualDarshan={() => openModal('vrDarshan')}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: temple.imageUrl, altText: temple.name })}
                                        onAskGuru={() => openModal('aiGuruChat', { temple })}
                                        isInYatraPlan={isInYatraPlan(temple.id)}
                                        onToggleYatraPlan={onToggleYatraPlan}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 7. Explore Sacred Poojas & Rituals (Smooth CarouselSlider) */}
                <Section 
                    id="poojas" 
                    title={t.explorePoojas} 
                    icon={<Icon name="bell" className="w-8 h-8" />} 
                    onViewAll={() => navigateTo('/poojas')} 
                    viewAllText={t.exploreAll}
                >
                    {failed('poojas') ? <SectionLoadError onRetry={retry} /> : isLoading.poojas ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="w-[78vw] max-w-[300px] sm:w-[280px] lg:w-[300px] shrink-0">
                                    <PoojaCardSkeleton />
                                </div>
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Sacred Poojas Carousel" 
                            itemClassName="w-[78vw] max-w-[300px] sm:w-[280px] lg:w-[300px] shrink-0 snap-start"
                        >
                            {data.poojas.slice(0, 8).map(pooja => (
                                <CardAnimator key={pooja.id}>
                                    <PoojaCard
                                        pooja={pooja}
                                        t={t}
                                        onBook={handlePoojaBooking}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: pooja.imageUrl, altText: pooja.name })}
                                        onAskGuru={handleAskGuruAboutPooja}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 8. Unified Sacred Yatras & Pilgrimages Hub */}
                <div id="yatras" className="scroll-mt-[var(--anchor-offset,5rem)] py-12 border-t border-[#E8DFC9]/70 bg-gradient-to-b from-[#FAF5ED] to-[#F5ECE0]/50">
                    <div className="container mx-auto px-4 sm:px-6">
                        {/* Section Subheading */}
                        <div className="text-center max-w-3xl mx-auto mb-10">
                            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 text-[#8C6D35] text-xs font-bold font-serif tracking-[0.2em] uppercase border border-amber-300/40 mb-3 shadow-xs">
                                <SacredIcon name="mountain" size={14} />
                                <span>TEERTHA YATRA PORTAL</span>
                            </div>
                            <h2 className="text-3xl sm:text-5xl font-cormorant font-bold text-[#3B0F0F] mb-3">Sacred Pilgrimages & Yatras</h2>
                            <p className="text-[#6D4C41] text-sm sm:text-base font-light">Explore guided spiritual expeditions, holy kshetras, and tailor your personal yatra itinerary.</p>
                        </div>

                        {/* Pilgrimage of the Month Spotlight */}
                        <div className="mb-12">
                            <FeaturedYatra t={t} onExplore={() => navigateTo('/yatras')} />
                        </div>

                        {/* Popular Yatra Packages Slider */}
                        <div className="mb-10">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-2xl sm:text-3xl font-cormorant font-bold text-[#3B0F0F]">Curated Yatra Packages</h3>
                                    <p className="text-[#795548] text-xs sm:text-sm">Complete travel, accommodation, puja sankalpa, and darshan pass packages.</p>
                                </div>
                                <button
                                    onClick={() => navigateTo('/yatras')}
                                    className="hidden sm:flex items-center gap-1.5 text-xs font-serif font-bold text-[#6B1717] hover:text-[#801C1C] uppercase tracking-wider cursor-pointer"
                                >
                                    <span>{t.viewAll}</span>
                                    <span>&rarr;</span>
                                </button>
                            </div>

                            {failed('yatras') ? <SectionLoadError onRetry={retry} /> : isLoading.yatras ? (
                                <div className="flex gap-4 overflow-hidden py-2 px-1">
                                    {[...Array(4)].map((_, i) => (
                                        <div key={i} className="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[340px] shrink-0">
                                            <YatraCardSkeleton />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <CarouselSlider 
                                    ariaLabel="Yatra Packages Slider" 
                                    itemClassName="w-[82vw] max-w-[320px] sm:w-[320px] lg:w-[340px] shrink-0 snap-start"
                                >
                                    {data.yatras.slice(0, 8).map(yatra => (
                                        <CardAnimator key={yatra.id}>
                                            <YatraCard
                                                yatra={yatra}
                                                t={t}
                                                onViewItinerary={() => openModal('yatraDetail', { yatra })}
                                                onViewImage={() => openModal('imageDetail', { imageUrl: yatra.imageUrl, altText: yatra.name })}
                                            />
                                        </CardAnimator>
                                    ))}
                                </CarouselSlider>
                            )}
                        </div>

                        {/* Custom Yatra Planner Card */}
                        <div>
                            <CustomYatraCard onPlanYatra={() => navigateTo('/yatraPlanner')} />
                        </div>
                    </div>
                </div>

                {/* 9. Featured Vedic Pandits & Purohits */}
                <Section 
                    id="pandits" 
                    title="Featured Vedic Pandits" 
                    icon={<Icon name="users" className="w-8 h-8" />}
                    onViewAll={() => navigateTo('/divyaMarga')}
                    viewAllText="Explore Paroksha Seva"
                >
                    {failed('pandits') ? <SectionLoadError onRetry={retry} /> : isLoading.pandits ? (
                        <div className="flex gap-4 overflow-hidden py-2 px-1">
                            {[...Array(4)].map((_, i) => (
                                <div key={i} className="h-64 w-[78vw] max-w-[290px] sm:w-[270px] lg:w-[290px] bg-stone-200 animate-pulse rounded-2xl shrink-0" />
                            ))}
                        </div>
                    ) : (
                        <CarouselSlider 
                            ariaLabel="Featured Vedic Pandits" 
                            itemClassName="w-[78vw] max-w-[290px] sm:w-[270px] lg:w-[290px] shrink-0 snap-start"
                        >
                            {data.pandits.slice(0, 8).map(pandit => (
                                <CardAnimator key={pandit.id}>
                                    <PanditCard
                                        pandit={pandit}
                                        t={t}
                                        onBook={(p) => handleLoginOrAction(() => openModal('panditBooking', { pandit: p, event: null }))}
                                    />
                                </CardAnimator>
                            ))}
                        </CarouselSlider>
                    )}
                </Section>

                {/* 10. Bal-Vihar: Chanting Zone for Kids & Youth */}
                <div id="bal-vihar" ref={balViharRef} className={`scroll-mt-[var(--anchor-offset,5rem)] container mx-auto px-4 sm:px-6 my-10 transition-all duration-700 ${balViharVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="relative rounded-3xl p-6 sm:p-10 overflow-hidden flex flex-col justify-center bg-white/95 border border-[#E8DFC9] hover:border-[#D4AF37]/60 shadow-[0_8px_30px_rgba(140,109,53,0.08)] transition-all duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="relative z-10 md:flex md:items-center md:gap-8 text-center md:text-left">
                            <div className="relative mx-auto md:mx-0 mb-4 md:mb-0 w-32 h-32 sm:w-36 sm:h-36 flex-shrink-0 flex items-center justify-center bg-amber-50 rounded-2xl border border-amber-200/80 shadow-xs">
                                <img 
                                    src="/images/deities/deity_ganesh.png" 
                                    alt="Smiling Ganesha" 
                                    className="w-24 h-24 sm:w-28 sm:h-28 object-contain drop-shadow-[0_4px_12px_rgba(180,83,9,0.2)]" 
                                />
                            </div>
                            <div>
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-[#8C6D35] text-xs font-bold tracking-widest uppercase mb-3 border border-amber-300/50 shadow-xs">
                                    <Icon name="om" className="w-3 h-3 text-amber-600" />
                                    <span>Bal-Vihar Interactive Portal</span>
                                </div>
                                <h3 className="text-2xl sm:text-3xl font-cormorant font-bold mb-2 text-[#3B0F0F]">{t.chantingZoneForKids}</h3>
                                <p className="mb-6 text-[#6D4C41] text-xs sm:text-sm leading-relaxed max-w-xl font-light">{t.chantingZoneSubtitle}</p>
                                <button
                                    onClick={() => navigateTo('/chantingZone')}
                                    className="bg-[#6B1717] hover:bg-[#801C1C] text-white py-3 px-7 text-xs font-serif font-bold uppercase tracking-widest rounded-full shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
                                >
                                    {t.chantNow}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 11. Immersive Sacred Experiences & Major Events */}
                <div className="container mx-auto px-4 sm:px-6 py-10">
                    {/* Live darshan; the VR 360 card beside it is held back for a later release (FEATURES.vrDarshan).
                        Without it the live darshan card spans the row as a banner. */}
                    <div id="live-darshan" className={`scroll-mt-[var(--anchor-offset,5rem)] grid grid-cols-1 gap-6 sm:gap-8 mb-12 ${FEATURES.vrDarshan ? 'md:grid-cols-2' : ''}`}>
                        <LiveDarshanCard 
                            title={t.liveDarshanTitle} 
                            description="From Ganga Aarti in Varanasi to your screen." 
                            buttonText={t.liveDarshanButton} 
                            onClick={() => openModal('liveDarshan')} 
                            wide={!FEATURES.vrDarshan}
                        />
                        {FEATURES.vrDarshan && (
                            <VRDarshan 
                                t={t} 
                                onClick={() => openModal('vrDarshan')} 
                            />
                        )}
                    </div>

                    {/* Major Events */}
                    <Section 
                        id="events" 
                        title={t.majorEvents} 
                        icon={<Icon name="users-group" className="w-8 h-8" />} 
                        onViewAll={() => navigateTo('/events')} 
                        viewAllText={t.viewAll}
                    >
                        {failed('events') ? <SectionLoadError onRetry={retry} /> : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
                            {isLoading.events ? [...Array(2)].map((_, i) => <EventCardSkeleton key={i} />) : data.events.slice(0, 2).map(event => (
                                <CardAnimator key={event.id}>
                                    <EventCard
                                        event={event}
                                        t={t}
                                        onSelectEvent={() => navigateTo(`/eventDetail/${event.id}`)}
                                        onViewImage={() => openModal('imageDetail', { imageUrl: event.imageUrl, altText: event.name })}
                                    />
                                </CardAnimator>
                            ))}
                        </div>
                        )}
                    </Section>
                </div>

                {/* 12. Forgotten Temple (Jeernodharana Sacred Revival) */}
                <section id="temple-restoration" ref={forgottenTempleRef} className={`scroll-mt-[var(--anchor-offset,5rem)] relative bg-gradient-to-br from-[#3E1216] via-[#320B0F] to-[#25080A] text-[#FFF8E7] py-16 sm:py-20 overflow-hidden border-y border-[#D4AF37]/30 transition-all duration-1000 ${forgottenTempleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
                    <div className="container mx-auto px-4 sm:px-6 relative z-10">
                        <div className="grid md:grid-cols-2 gap-10 sm:gap-12 items-center">
                            <div className="text-center md:text-left">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-amber-200 text-xs font-bold tracking-widest uppercase mb-3 border border-amber-300/30">
                                    <Icon name="heart-hand" className="w-3 h-3 text-amber-300" />
                                    <span>Jeernodharana • Sacred Revival</span>
                                </div>
                                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-cormorant mb-4 text-amber-100">{t.forgottenTempleTitle}</h2>
                                <p className="text-sm sm:text-base text-[#E8DFC9] mb-8 max-w-lg font-light leading-relaxed">{t.forgottenTempleDesc}</p>
                                <button
                                    onClick={() => handleLoginOrAction(() => openModal('uploadTemple'))}
                                    className="bg-[#FAF5ED] text-[#6B1717] hover:bg-white font-serif font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center gap-2 mx-auto md:mx-0 text-xs uppercase tracking-widest cursor-pointer"
                                >
                                    <Icon name="upload" className="w-4 h-4 text-[#8C6D35]" />
                                    <span>{t.uploadTemple}</span>
                                </button>
                            </div>
                            <div className="relative flex items-center justify-center">
                                <div className="flex gap-4 p-3 bg-black/30 rounded-3xl backdrop-blur-md border border-amber-400/30 shadow-2xl">
                                    {/* Ruined Temple */}
                                    <div 
                                        className="w-36 sm:w-44 h-36 sm:h-44 bg-cover bg-center rounded-2xl border border-stone-600 relative overflow-hidden shadow-md" 
                                        style={{ backgroundImage: `url('/images/temples/home__temple-restoration__before-ruined-shrine__1x1.webp')` }}
                                    >
                                        <div className="absolute inset-0 bg-black/40" />
                                        <span className="absolute bottom-2 left-2 text-white font-serif font-bold text-xs bg-black/70 px-2.5 py-0.5 rounded-full border border-white/20">Before</span>
                                    </div>
                                    {/* Restored Temple */}
                                    <div 
                                        className="w-36 sm:w-44 h-36 sm:h-44 bg-cover bg-center rounded-2xl border-2 border-amber-400 relative overflow-hidden shadow-md" 
                                        style={{ backgroundImage: `url('/images/temples/home__temple-restoration__after-restored-temple__1x1.webp')` }}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                                        <span className="absolute bottom-2 left-2 text-amber-200 font-serif font-bold text-xs bg-[#3E1212]/90 px-2.5 py-0.5 rounded-full border border-amber-400/50">Restored</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* 13. HOW IT WORKS: 4-Step Devotee Journey */}
                <div>
                    <HowItWorks
                        onNavigate={navigateTo}
                        onOpenAuth={() => openModal('login')}
                    />
                </div>

                {/* 14. Seva Section & Temple Renovation */}
                <Section id="seva" title={t.sevaTitle} icon={<Icon name="heart-hand" className="w-8 h-8" />}>
                    <DonationCard t={t} onDonate={() => handleLoginOrAction(() => openModal('donation'))} />
                </Section>

                {/* 15. Sacred Festivals Calendar */}
                <Section id="festivals" title={t.festivalsTitle} icon={<Icon name="calendar" className="w-8 h-8" />}>
                    <FestivalCalendar t={t} />
                </Section>

                {/* 16. Words from Devotees (Testimonials - Only rendered when genuine testimonials exist) */}
                {data.testimonials && data.testimonials.length > 0 && (
                    <Section id="testimonials" title="Words from Devotees" icon={<Icon name="users-group" className="w-8 h-8" />}>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
                            {data.testimonials.map(testimonial => (
                                <CardAnimator key={testimonial.id}>
                                    <TestimonialCard testimonial={testimonial} />
                                </CardAnimator>
                            ))}
                        </div>
                    </Section>
                )}

                {/* 17. Sevas open for booking (live Paroksha Seva catalogue; added after the restored sections) */}
                <Section
                    id="sevas-open"
                    title="Sevas open for booking"
                    icon={<SacredIcon name="diya" size={28} />}
                    subtitle="A selection of the temple sevas you can book today, with the sankalpa made in your name."
                    viewAll={{ view: 'divyaMarga', label: 'See all sevas' }}
                >
                    {failed('sevas') ? <SectionLoadError onRetry={retry} /> : isLoading.sevas ? (
                        <div role="status" aria-label="Loading sevas" className="grid gap-6 md:grid-cols-3">
                            {[0, 1, 2].map(i => <SevaSkeleton key={i} />)}
                        </div>
                    ) : sevas.length === 0 ? (
                        <div className="flex flex-col items-center rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
                            <IconMedallion icon="kalash" size="md" />
                            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-ds-text-muted">
                                No sevas are open for booking at the moment. New sevas are added as temples join Paroksha Seva.
                            </p>
                            <a {...linkTo('divyaMarga')} className="btn-tertiary mt-3">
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

                {/* 18. Sacred Maha Shloka Finale: "धर्मो रक्षति रक्षितः" */}
                <SacredShlokaBanner onNavigate={navigateTo} />

                {/* 18b. Questions (same Q&As as the page's FAQPage structured data, seo/faqs.ts) */}
                <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
                    <FaqSection faqs={PAGE_FAQS.home} subtitle="Short answers about Dharma Setu and how its sections work." />
                </div>
            </div>

            {/* 19. Sacred Footer */}
            <Footer t={t} currentLang={language} setLang={setLanguage} />
        </div>
    );
};

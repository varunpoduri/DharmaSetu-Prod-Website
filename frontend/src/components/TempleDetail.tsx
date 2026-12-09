import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { Temple, I18nContent, Pooja, Language, Pandit, RemoteSeva } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { TempleMap } from './TempleMap';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useImageWithFallback } from '../hooks/useImageWithFallback';
import { PoojaCard } from './PoojaCard';
import { Icon } from './Icon';
import { calculateDistance } from '../utils/geolocation';
import { TempleCard, humaniseTempleTag } from './TempleCard';
import { VerifiedBadge } from './VerifiedBadge';
import { templeAudio } from '../utils/templeAudio';
import { useYatraPlanner } from '../contexts/YatraPlannerContext';
import { SectionHeading, IconMedallion, SacredIcon, Badge, OrnamentDivider, deityToSacredIcon, type SacredIconName } from './sacred';
import { formatINR } from './SevaModalFrame';
import { useContentVersion } from '../contexts/ContentVersion';

interface TempleDetailProps {
    templeId: string;
    t: I18nContent;
    language: Language;
    onDarshanClick: (temple: Temple) => void;
}

const goTo = (route: string) => { window.location.hash = `#/${route}`; };

/** One row of the facts panel. */
const Fact = ({ icon, label, children }: { icon: SacredIconName; label: string; children: React.ReactNode }) => (
    <div className="flex gap-3 py-3.5">
        <SacredIcon name={icon} size={22} className="mt-0.5 shrink-0 text-ds-gold-ink" />
        <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-ds-text-muted">{label}</dt>
            <dd className="mt-0.5 text-[15px] leading-snug text-ds-text">{children}</dd>
        </div>
    </div>
);

type Offering = 'bell' | 'diya' | 'pushpa';
const OFFERINGS: { key: Offering; icon: SacredIconName; label: string; done: string }[] = [
    { key: 'bell', icon: 'bell', label: 'Ring the bell', done: 'The bell has been rung.' },
    { key: 'diya', icon: 'diya', label: 'Light a diya', done: 'A diya has been offered.' },
    { key: 'pushpa', icon: 'pushpa', label: 'Offer flowers', done: 'Flowers have been offered.' },
];

/** Pre-redesign (Old) Sanskrit button labels for the offerings. */
const OFFERING_LABEL_OLD: Record<Offering, string> = {
    bell: 'घण्टा वादनम्',
    diya: 'दीपदानम्',
    pushpa: 'पुष्प समर्पणम्',
};

/** A single falling flower petal (line-art, brand gold) for the Old offering effect. */
const FallingPetal = ({ left, size, delay }: { left: number; size: number; delay: number }) => (
    <span
        aria-hidden="true"
        className="pointer-events-none absolute z-30 select-none animate-fall text-ds-gold-ink"
        style={{ left: `${left}%`, top: '-24px', animationDuration: '2.5s', animationDelay: `${delay}s` }}
    >
        <SacredIcon name="pushpa" size={size} />
    </span>
);

export const TempleDetail = ({ templeId, t, language, onDarshanClick }: TempleDetailProps) => {
    const { isOld } = useContentVersion();
    const { isInYatraPlan, toggleInYatraPlan: onToggleYatraPlan } = useYatraPlanner();
    const [temple, setTemple] = useState<Temple | null>(null);
    const [poojas, setPoojas] = useState<Pooja[]>([]);
    const [allPandits, setAllPandits] = useState<Pandit[]>([]);
    const [sevas, setSevas] = useState<RemoteSeva[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [nearbyTemples, setNearbyTemples] = useState<Temple[]>([]);
    const [isNearbyLoading, setIsNearbyLoading] = useState(true);
    const [lastOffering, setLastOffering] = useState<Offering | null>(null);
    // Old content version: diya counter, bell/diya highlight and the falling-flower shower.
    const [diyaCount, setDiyaCount] = useState(1);
    const [activeOffering, setActiveOffering] = useState<Offering | null>(null);
    const [petals, setPetals] = useState<Array<{ id: number; left: number; size: number; delay: number }>>([]);

    const { currentUser } = useAuth();
    const isAdmin = currentUser?.role === 'admin';
    const { openModal, closeModal } = useModal();
    const { addToast } = useToast();

    const { imgSrc, onError: handleImageError } = useImageWithFallback(temple?.imageUrl || '', PLACEHOLDER_IMAGE_URL, temple?.name || 'Temple', 'temple');

    useEffect(() => {
        let isCancelled = false;
        const numericId = parseInt(templeId, 10);

        const fetchTempleData = async () => {
            if (isCancelled || isNaN(numericId)) return;
            setIsLoading(true);
            setError(null);
            try {
                const [templeData, poojasData, panditsData] = await Promise.all([
                    api.getTempleById(numericId, language),
                    api.getPoojasByTempleId(numericId, language),
                    api.getPandits(language),
                ]);

                if (isCancelled) return;

                if (templeData) {
                    setTemple(templeData);
                    setPoojas(poojasData);
                    setAllPandits(panditsData);
                } else {
                    setError('We could not find this temple.');
                }
            } catch (err) {
                if (isCancelled) return;
                const message = err instanceof Error ? err.message : 'The temple could not be loaded.';
                setError(message);
                addToast(message, 'error');
            } finally {
                if (!isCancelled) setIsLoading(false);
            }
        };

        if (!isNaN(numericId)) {
            fetchTempleData();
        } else {
            setError('This temple address is not valid.');
            setIsLoading(false);
        }

        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            const relevantKeys = ['temples', 'poojas', 'pandits'];
            if (relevantKeys.includes(customEvent.detail?.key)) {
                fetchTempleData();
            }
        };

        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);

        return () => {
            isCancelled = true;
            window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        };
    }, [templeId, addToast, language]);

    // Keep the temple's name in the page title once it loads (App sets a generic one first).
    useEffect(() => {
        if (!temple?.name) return;
        document.title = `${temple.name} — history and sthala puranam | Dharma Setu`;
    }, [temple?.name]);

    // Paroksha Sevas offered at this temple (the live booking path).
    useEffect(() => {
        const numericId = parseInt(templeId, 10);
        if (isNaN(numericId)) return;
        let isCancelled = false;
        api.getRemoteSevas(language)
            .then(all => { if (!isCancelled) setSevas(all.filter(s => s.templeId === numericId)); })
            .catch(() => { /* optional panel; the page works without it */ });
        return () => { isCancelled = true; };
    }, [templeId, language]);

    useEffect(() => {
        if (!temple) return;

        let isCancelled = false;
        const fetchNearby = async () => {
            setIsNearbyLoading(true);
            try {
                const allTemples = await api.getTemples(language);
                if (isCancelled) return;

                const nearby = allTemples
                    .filter(tp => tp.id !== temple.id && Number.isFinite(tp.lat) && Number.isFinite(tp.lng))
                    .map(tp => ({
                        ...tp,
                        distance: calculateDistance(temple.lat, temple.lng, tp.lat, tp.lng)
                    }))
                    .sort((a, b) => a.distance - b.distance)
                    .slice(0, 6);

                if (!isCancelled) setNearbyTemples(nearby);
            } catch (err) {
                console.warn('Nearby temples could not be loaded', err);
            } finally {
                if (!isCancelled) setIsNearbyLoading(false);
            }
        };

        fetchNearby();
        return () => { isCancelled = true; };
    }, [temple, language]);

    const handleUpdateTemple = async (templeData: Partial<Temple>) => {
        if (!currentUser?.token || !temple) return;
        try {
            const result = await api.updateTemple(temple.id, templeData, currentUser.token);
            addToast(result.message, 'success');
            closeModal();
        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
        }
    };

    const handlePoojaBooking = (pooja: Pooja) => {
        if (!temple) return;
        if (!currentUser) {
            openModal('login');
        } else {
            openModal('poojaBooking', { pooja, temple });
        }
    };

    const handleAskGuruAboutPooja = (pooja: Pooja) => {
        openModal('aiGuruChat', { pooja });
    };

    const handlePoojaSubmit = async (poojaData: Partial<Pooja>) => {
        if (!currentUser?.token) return;
        try {
            const result = await api.addPooja(poojaData, currentUser.token);
            addToast(result.message, 'success');
            closeModal();
        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
        }
    };

    const onAddNewPooja = () => {
        if (!temple) return;
        openModal('poojaAdmin', {
            onSubmit: handlePoojaSubmit,
            preselectedTempleId: temple.id,
            t
        });
    };

    const onDonate = () => {
        if (!temple) return;
        if (!currentUser) {
            openModal('login');
            return;
        }
        openModal('donation', { temple });
    };

    const onEdit = () => {
        if (!temple) return;
        openModal('uploadTemple', {
            initialData: temple,
            onSubmit: handleUpdateTemple,
            title: t.editTemple,
            buttonText: t.saveChanges,
        });
    };

    const onChangePhoto = () => {
        if (!temple) return;
        openModal('changeTempleImage', {
            temple,
            onSuccess: (updated: Temple) => setTemple(updated)
        });
    };

    const handleOffering = (key: Offering) => {
        if (key === 'bell') templeAudio.playTempleBell();
        else templeAudio.playDiyaLight();
        setLastOffering(key);
        if (!isOld) return;
        // Old content version: confirmation toasts and the falling-flower shower.
        setActiveOffering(key);
        setTimeout(() => setActiveOffering(null), 1400);
        if (key === 'bell') {
            addToast(`मङ्गल घण्टानाद: Auspicious Ashtadhatu bell offered at ${temple?.name || 'the sacred sanctum'}!`, 'success');
        } else if (key === 'diya') {
            const next = diyaCount + 1;
            setDiyaCount(next);
            addToast(`दीपदानम्: Auspicious Diya #${next} offered! "दीपो ज्योतिः परं ब्रह्म दीपो ज्योतिर्जनार्दनः"`, 'success');
        } else {
            addToast(`पुष्प समर्पणम्: Sacred flowers offered at the lotus feet of the deity at ${temple?.name || 'the temple'}!`, 'success');
            setPetals(Array.from({ length: 18 }).map((_, i) => ({
                id: Date.now() + i,
                left: Math.random() * 95,
                size: Math.round(Math.random() * 14 + 18),
                delay: Math.random() * 0.4,
            })));
            setTimeout(() => setPetals([]), 2800);
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-ds-parchment" role="status">
                <IconMedallion icon="temple" size="lg" />
                <p className="text-sm text-ds-text-muted">Loading temple…</p>
            </div>
        );
    }

    if (error || !temple) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-ds-parchment px-4">
                <div className="flex max-w-md flex-col items-center text-center">
                    <IconMedallion icon="gopuram" size="lg" />
                    <h1 className="mt-5 font-cormorant text-3xl font-semibold text-ds-text">{error || 'We could not find this temple.'}</h1>
                    <p className="mt-2 text-sm text-ds-text-muted">The link may be out of date. You can find temple sevas on the Paroksha Seva page.</p>
                    <button type="button" onClick={() => goTo('divyaMarga')} className="btn-primary mt-6">Go to Paroksha Seva</button>
                </div>
            </div>
        );
    }

    const historyText = isOld ? temple.history_old ?? temple.history : temple.history;
    const isTempleInPlan = isInYatraPlan(temple.id);
    const cleanHistory = DOMPurify.sanitize(historyText.replace(/\n/g, '<br />'));
    const deityIcon = deityToSacredIcon(temple.deity?.split(/[(,&]/)[0]) ?? 'temple';
    const tags = Array.from(new Set((temple.tags || []).map(humaniseTempleTag).filter((x): x is string => Boolean(x))));
    const bestTime = (temple as Temple & { bestTimeToVisit?: string }).bestTimeToVisit;
    const lastOfferingText = OFFERINGS.find(o => o.key === lastOffering)?.done || '';

    return (
        <div className="bg-ds-parchment text-ds-text">
            {/* Hero: the temple in full colour, a dark-pink scrim only where text sits */}
            <section className="relative isolate flex min-h-[340px] items-end overflow-hidden bg-ds-mocha sm:min-h-[440px]" aria-labelledby="temple-title">
                <img src={imgSrc} alt={temple.name} onError={handleImageError} className="absolute inset-0 -z-10 h-full w-full object-cover" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#440523]/90 via-[#440523]/35 to-transparent" />

                {isAdmin && (
                    <div className="absolute right-4 top-4 flex gap-2">
                        <button type="button" onClick={onChangePhoto} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#1E0711]/70 px-4 py-2 text-xs font-semibold text-ds-ivory hover:bg-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold">
                            <Icon name="camera" className="h-4 w-4" /> Change photo
                        </button>
                        <button type="button" onClick={onEdit} className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#1E0711]/70 px-4 py-2 text-xs font-semibold text-ds-ivory hover:bg-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold">
                            <Icon name="edit" className="h-4 w-4" /> {t.editTemple || 'Edit temple'}
                        </button>
                    </div>
                )}

                <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-24 sm:px-6 lg:px-8">
                    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[#EADFCB]">
                        <button type="button" onClick={() => goTo(isOld ? 'temples' : 'divyaMarga')} className="inline-flex items-center gap-1 rounded-md hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold">
                            <Icon name="chevron-left" className="h-4 w-4" /> {isOld ? (t.backToTemples || 'Back to Temples') : 'Paroksha Seva'}
                        </button>
                    </nav>
                    {temple.deity && (
                        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-ds-gold">
                            <SacredIcon name={deityIcon} size={16} /> {temple.deity}
                        </p>
                    )}
                    <h1 id="temple-title" className="mt-2 max-w-4xl font-cormorant text-4xl font-semibold leading-[1.05] text-ds-ivory text-balance sm:text-5xl md:text-[3.5rem]">
                        {temple.name}
                    </h1>
                    <p className="mt-3 flex items-center gap-2 text-[15px] text-[#EADFCB]">
                        <Icon name="map-pin" className="h-4 w-4 text-ds-gold" /> {temple.location}
                    </p>
                    <button
                        type="button"
                        onClick={() => openModal('imageDetail', { imageUrl: temple.imageUrl, altText: temple.name })}
                        className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/30 px-4 py-2 text-xs font-semibold text-ds-ivory hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold"
                    >
                        <Icon name="zoom-in" className="h-4 w-4" /> View photograph
                    </button>
                </div>
                <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
            </section>

            <div className="mx-auto grid max-w-6xl gap-12 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[minmax(0,1fr)_20rem] lg:px-8">
                {/* Reading column */}
                <article className="min-w-0">
                    {temple.verificationStatus && (
                        <div className="mb-8 flex flex-wrap items-center gap-3">
                            <VerifiedBadge status={temple.verificationStatus} />
                            {temple.verificationStatus !== 'verified' && (
                                <p className="text-sm text-ds-text-muted">
                                    {temple.verificationStatus === 'community'
                                        ? 'Added by the community. These details have not yet been checked with the temple.'
                                        : 'We are checking these details with the temple.'}
                                </p>
                            )}
                        </div>
                    )}

                    {/* Old content version: partner details and Add to Yatra (removed in the redesign) */}
                    {isOld && temple.verificationStatus === 'verified' && (
                        <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-ds-border bg-white p-4 md:flex-row md:items-center">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-block h-2.5 w-2.5 rounded-full bg-ds-success" aria-hidden="true" />
                                    <span className="text-sm font-semibold text-ds-text">Official Temple Partner</span>
                                </div>
                                <p className="mt-1 text-xs text-ds-text-muted">
                                    Authorized by <span className="font-medium text-ds-text">{temple.authorizingBody || 'Temple Trust'}</span>.
                                    {temple.certificateRef && <> Certificate Ref: <span className="rounded bg-ds-parchment px-1 font-mono text-ds-text">{temple.certificateRef}</span></>}
                                </p>
                            </div>
                            {temple.totalVerifiedBookings && (
                                <div className="flex items-center gap-1.5 self-start rounded-lg border border-ds-border bg-ds-parchment px-3 py-1.5 text-xs font-medium text-ds-text-muted md:self-auto">
                                    <SacredIcon name="pranam" size={14} className="text-ds-gold-ink" />
                                    <span className="font-semibold text-ds-success">{temple.totalVerifiedBookings.toLocaleString('en-IN')}</span> bookings completed securely
                                </div>
                            )}
                        </div>
                    )}
                    {isOld && (
                        <div className="mb-8">
                            <button
                                type="button"
                                onClick={() => onToggleYatraPlan(temple)}
                                aria-pressed={isTempleInPlan}
                                className={isTempleInPlan ? 'btn-secondary inline-flex items-center gap-2' : 'btn-primary inline-flex items-center gap-2'}
                            >
                                <Icon name={isTempleInPlan ? 'check-circle' : 'plus'} className="h-4 w-4" />
                                {isTempleInPlan ? 'Added to Yatra' : 'Add to Yatra'}
                            </button>
                        </div>
                    )}

                    <h2 className="font-cormorant text-3xl font-semibold text-ds-text sm:text-4xl">History</h2>
                    <OrnamentDivider width={140} className="-ml-1 mt-2" />
                    <div
                        className="mt-6 max-w-[70ch] text-[17px] leading-[1.75] text-ds-text-muted first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-cormorant first-letter:text-[4.25rem] first-letter:font-semibold first-letter:leading-[0.8] first-letter:text-ds-maroon"
                        dangerouslySetInnerHTML={{ __html: cleanHistory }}
                    />

                    {temple.sthalaPurana && (
                        <section className="mt-14" aria-labelledby="sthala-purana">
                            <h2 id="sthala-purana" className="font-cormorant text-3xl font-semibold text-ds-text sm:text-4xl">{isOld ? 'Sthala Purana (Divine Legend)' : 'Sthala puranam'}</h2>
                            <p className="mt-1 text-sm text-ds-text-muted">The legend of this sacred place</p>
                            <OrnamentDivider width={140} className="-ml-1 mt-2" />
                            <blockquote className="mt-6 max-w-[70ch] border-l-2 border-ds-gold pl-6 font-cormorant text-[1.35rem] leading-relaxed text-ds-text">
                                {temple.sthalaPurana}
                            </blockquote>
                        </section>
                    )}

                    {temple.historicalAttacks && temple.historicalAttacks.length > 0 && (
                        <section className="mt-14" aria-labelledby="through-centuries">
                            <h2 id="through-centuries" className="font-cormorant text-3xl font-semibold text-ds-text sm:text-4xl">{isOld ? 'Historical Resilience' : 'Through the centuries'}</h2>
                            <OrnamentDivider width={140} className="-ml-1 mt-2" />
                            <ol className="mt-6 max-w-[70ch] space-y-5 border-l border-ds-border pl-6">
                                {temple.historicalAttacks.map((entry, index) => (
                                    <li key={index} className="relative text-[16px] leading-relaxed text-ds-text-muted">
                                        <span aria-hidden="true" className="absolute -left-[1.85rem] top-2 h-2 w-2 rotate-45 bg-ds-gold" />
                                        {entry}
                                    </li>
                                ))}
                            </ol>
                        </section>
                    )}

                    {/* A quiet personal offering; sound only, no pop-ups */}
                    <section className={`mt-14 rounded-2xl border border-ds-border bg-white p-6${isOld ? ' relative overflow-hidden' : ''}`} aria-labelledby="offer-heading">
                        {isOld && petals.map(p => <FallingPetal key={p.id} left={p.left} size={p.size} delay={p.delay} />)}
                        {isOld && (
                            <div className="mb-1 flex flex-wrap items-center gap-2">
                                <span className="font-cormorant text-sm font-semibold tracking-wide text-ds-gold-ink">॥ प्रत्यक्ष सेवा ॥</span>
                                <Badge>Garbhagriha Ritual</Badge>
                            </div>
                        )}
                        <h2 id="offer-heading" className="font-cormorant text-2xl font-semibold text-ds-text">{isOld ? `Offer Sacred Upacharas to ${temple.name}` : 'Offer a prayer from here'}</h2>
                        <p className="mt-1 text-sm text-ds-text-muted">{isOld ? 'Ring the sacred Ashtadhatu bell, offer holy deepam, and shower blessed flowers at the sanctum sanctorum.' : 'A moment of remembrance before you read on or book a seva.'}</p>
                        <div className="mt-5 flex flex-wrap gap-3">
                            {OFFERINGS.map(o => (
                                <button
                                    key={o.key}
                                    type="button"
                                    onClick={() => handleOffering(o.key)}
                                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ds-border bg-white px-4 text-sm font-semibold text-ds-maroon transition-colors hover:border-[#CDBB8E] hover:bg-ds-parchment focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40${isOld && activeOffering === o.key ? ' ring-2 ring-ds-gold' : ''}`}
                                >
                                    <SacredIcon name={o.icon} size={18} className={`text-ds-gold-ink${isOld && activeOffering === o.key ? ' animate-pulse' : ''}`} />
                                    {isOld ? (o.key === 'diya' ? `${OFFERING_LABEL_OLD.diya} (${diyaCount})` : OFFERING_LABEL_OLD[o.key]) : o.label}
                                </button>
                            ))}
                        </div>
                        <p className="mt-3 min-h-[1.25rem] text-sm text-ds-text-muted" aria-live="polite">{lastOfferingText}</p>
                    </section>
                </article>

                {/* Facts panel */}
                <aside className="lg:sticky lg:top-24 lg:self-start" aria-label="Temple details">
                    <div className="rounded-2xl border border-ds-border bg-white px-5 py-2 shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]">
                        <dl className="divide-y divide-ds-border">
                            {temple.deity && <Fact icon={deityIcon} label="Deity">{temple.deity}</Fact>}
                            <Fact icon="gopuram" label="Location">{temple.location}</Fact>
                            {temple.darshanTimings && <Fact icon="hourglass-muhurat" label="Darshan timings">{temple.darshanTimings}</Fact>}
                            {bestTime && <Fact icon="calendar-panchang" label="Best time to visit">{bestTime}</Fact>}
                            {tags.length > 0 && (
                                <Fact icon="dhwaja" label="Tradition">
                                    <span className="mt-1 flex flex-wrap gap-1.5">{tags.map(tag => <Badge key={tag}>{tag}</Badge>)}</span>
                                </Fact>
                            )}
                        </dl>
                        <div className="border-t border-ds-border py-4">
                            <CrowdLevelIndicator level={temple.crowdLevel} size="large" />
                        </div>
                    </div>

                    {sevas.length > 0 && (
                        <div className="mt-5 rounded-2xl border border-ds-border bg-white p-5">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold-ink">Paroksha Seva</p>
                            <ul className="mt-2 divide-y divide-ds-border">
                                {sevas.map(s => (
                                    <li key={s.id} className="flex items-baseline justify-between gap-3 py-2.5">
                                        <span className="text-sm font-medium text-ds-text">{s.name}</span>
                                        <span className="shrink-0 text-sm text-ds-text-muted">{formatINR(s.cost)}</span>
                                    </li>
                                ))}
                            </ul>
                            <button type="button" onClick={() => goTo('divyaMarga')} className="btn-primary mt-3 w-full">Book a seva</button>
                        </div>
                    )}

                    <div className="mt-5 space-y-3">
                        <button type="button" onClick={onDonate} className="btn-secondary w-full">
                            {t.donateToTemple || 'Donate to the temple'}
                        </button>
                        <button
                            type="button"
                            onClick={() => openModal('aiGuruChat', { temple })}
                            className="btn-tertiary mx-auto flex items-center justify-center gap-1.5 rounded-md text-sm font-semibold text-ds-maroon hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40"
                        >
                            <SacredIcon name="guru" size={16} /> Ask the AI Guru about this temple
                        </button>
                    </div>
                </aside>
            </div>

            {(poojas.length > 0 || isAdmin || isOld) && (
                <section id="available-poojas" className="border-t border-ds-border bg-ds-ivory py-14 md:py-16">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                            <SectionHeading as="h2" align="left" eyebrow="Book at this temple" title={isOld ? (t.availablePoojas || 'Available Poojas') : 'Poojas at this temple'} />
                            {isAdmin && (
                                <div className="flex flex-wrap gap-2">
                                    <button type="button" onClick={() => openModal('manageTemplePoojas', { temple })} className="btn-secondary">
                                        {t.managePoojas || 'Manage poojas'}
                                    </button>
                                    <button type="button" onClick={onAddNewPooja} className="btn-secondary">
                                        {t.addNewPooja || 'Add a pooja'}
                                    </button>
                                </div>
                            )}
                        </div>
                        {poojas.length > 0 ? (
                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {poojas.map(pooja => {
                                    const panditCount = allPandits.filter(p => p.specialties.some(s => s.toLowerCase() === pooja.name.toLowerCase())).length;
                                    return (
                                        <PoojaCard
                                            key={pooja.id}
                                            pooja={pooja}
                                            t={t}
                                            panditCount={panditCount}
                                            onBook={handlePoojaBooking}
                                            onViewImage={() => openModal('imageDetail', { imageUrl: pooja.imageUrl, altText: pooja.name })}
                                            onAskGuru={handleAskGuruAboutPooja}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-sm text-ds-text-muted">{t.noPoojasAvailable}</p>
                        )}
                    </div>
                </section>
            )}

            <section id="nearby-sites" className="border-t border-ds-border py-14 md:py-16" aria-labelledby="nearby-heading">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading as="h2" align="left" id="nearby-heading" eyebrow="Continue the yatra" title={isOld ? 'Nearby Sacred Sites' : 'Nearby temples'} />
                    <div className="mt-8">
                        {isNearbyLoading ? (
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-3" role="status" aria-label="Loading nearby temples">
                                {[0, 1, 2].map(i => <div key={i} className="h-80 rounded-2xl border border-ds-border bg-white" />)}
                            </div>
                        ) : nearbyTemples.length > 0 ? (
                            <div className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4">
                                {nearbyTemples.map(nearbyTemple => (
                                    <div key={nearbyTemple.id} className="w-[18.5rem] shrink-0 snap-start">
                                        <TempleCard
                                            temple={nearbyTemple}
                                            t={t}
                                            primaryAction={isOld ? 'darshan' : 'history'}
                                            distanceFrom={temple.name}
                                            onSelectTemple={() => goTo(`templeDetail/${nearbyTemple.id}`)}
                                            onBookDarshan={() => (isOld ? onDarshanClick(nearbyTemple) : goTo(`templeDetail/${nearbyTemple.id}`))}
                                            onVirtualDarshan={() => openModal('vrDarshan')}
                                            onViewImage={() => openModal('imageDetail', { imageUrl: nearbyTemple.imageUrl, altText: nearbyTemple.name })}
                                            onAskGuru={() => openModal('aiGuruChat', { temple: nearbyTemple })}
                                            isInYatraPlan={isInYatraPlan(nearbyTemple.id)}
                                            onToggleYatraPlan={onToggleYatraPlan}
                                        />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-ds-text-muted">{isOld ? 'No other major temples found nearby in our records.' : 'No other temples near here are listed yet.'}</p>
                        )}
                    </div>
                </div>
            </section>

            <section id="temple-map" className="border-t border-ds-border pb-20 pt-14" aria-labelledby="map-heading">
                <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                    <SectionHeading as="h2" align="left" id="map-heading" eyebrow="Location" title={t.templeMap || 'Temple on the map'} />
                    <div className="mt-8 h-[360px] w-full overflow-hidden rounded-2xl border border-ds-border bg-white">
                        <TempleMap temples={[temple]} />
                    </div>
                </div>
            </section>

            {/* Old content version: floating Ask Deva-GPT button (removed in the redesign) */}
            {isOld && (
                <button
                    type="button"
                    onClick={() => openModal('aiGuruChat', { temple })}
                    className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-ds-gold/60 bg-ds-maroon text-ds-gold shadow-lg hover:bg-ds-maroon-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold"
                    aria-label="Ask Deva-GPT about this temple"
                    title={`Ask Deva-GPT about ${temple.name}`}
                >
                    <SacredIcon name="guru" size={28} />
                </button>
            )}
        </div>
    );
};

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { I18nContent, Language, Temple, RemoteSeva, Pandit, Sankalpa, ModalType, View } from '../types';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useNotifications } from '../contexts/NotificationContext';
import { SectionHeading, IconMedallion, Badge, OrnamentDivider, SacredIcon, type SacredIconName, type BadgeTone } from './sacred';
import { SevaModalFrame, formatINR, formatDuration, FIELD_CLASS, LABEL_CLASS, HINT_CLASS } from './SevaModalFrame';
import { pluralize } from '../utils/pluralize';
import { SECTION_EVENT } from '../routes';
import { PAROKSHA_SECTIONS } from '../nav/paroksha';
import { FaqSection } from '../seo/FaqSection';
import { PAGE_FAQS } from '../seo/faqs';
import { useStructuredData, siteOrigin } from '../seo/useStructuredData';
import { graph, sevaListSchema } from '../seo/schemas';

interface DivyaMargaProps {
    t: I18nContent;
    language: Language;
    onNavigate: (view: View, props?: any) => void;
    openModal: (type: ModalType, props?: any) => void;
    initialTab?: 'explore' | 'bookings';
}

const GOTRA_LIST = [
    'Bharadwaj', 'Kashyap', 'Vasishtha', 'Vishwamitra', 'Gautam',
    'Jamadagni', 'Atri', 'Agastya', 'Angiras', 'Pulastya',
    'Pulaha', 'Kratu', 'Marichi', 'Daksha', 'Shandilya',
    'Paraashar', 'Garg', 'Maudgalya', 'Sandilya', 'Other',
];

const RASHI_LIST = [
    'Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)',
    'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)',
    'Dhanu (Sagittarius)', 'Makar (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)',
];

const NAKSHATRA_LIST = [
    'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
    'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
    'Moola', 'Purvashadha', 'Uttarashadha', 'Shravana', 'Dhanishtha', 'Shatabhisha',
    'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
];

const SEVA_CATEGORIES = ['All', 'Abhishekam', 'Homa', 'Graha Shanti', 'Dosh Nivaran', 'Katha', 'Shakti Pooja', 'Prasad Seva', 'Aarti & Darshan'];

/** Line-art icon for each kind of seva. */
const CATEGORY_ICON: Record<string, SacredIconName> = {
    Abhishekam: 'kalash',
    Homa: 'havan',
    'Graha Shanti': 'navagraha',
    'Dosh Nivaran': 'sankalpa',
    Katha: 'scroll',
    'Shakti Pooja': 'shakti',
    'Prasad Seva': 'prasad',
    'Aarti & Darshan': 'diya',
};
const categoryIcon = (category: string): SacredIconName => CATEGORY_ICON[category] ?? 'diya';

const STATUS_LABEL: Record<Sankalpa['status'], string> = {
    Pending: 'Requested',
    Accepted: 'Accepted',
    InProgress: 'Being performed',
    Completed: 'Performed',
    ProofUploaded: 'Record shared',
    PrasadShipped: 'Prasad sent',
    Delivered: 'Delivered',
};
const statusTone = (s: Sankalpa['status']): BadgeTone => (s === 'Delivered' ? 'success' : s === 'Pending' ? 'neutral' : 'gold');

/** Deliverables that the booking flow cannot vouch for are never shown. */
const visibleDeliverables = (list: string[] = []) => list.filter(d => !/video|geotag/i.test(d));

const sevaName = (s: RemoteSeva | undefined) => s?.name;
const sevaDescription = (s: RemoteSeva) => s.description;
const sevaDeliverables = (s: RemoteSeva | undefined): string[] =>
    !s ? [] : visibleDeliverables(s.deliverables);

const formatSevaDate = (iso: string) => {
    const d = new Date(`${iso}T00:00:00`);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });
};

// Sankalpas loaded from backend (localStorage as fallback)
const STORAGE_KEY = 'dharmasetu_sankalpas';
function loadLocalSankalpas(): Sankalpa[] {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

type TabKey = 'explore' | 'bookings' | 'pandit';

/** Hero photograph: a temple priest performing pooja at a garlanded Shiva linga. */
const HERO_IMAGE = '/images/temples/home__vr-darshan__vr-darshan-card__16x9.webp';

/** Section ids from the header dropdown, and the tab each one lives in. */
const SECTION_TAB: Record<string, TabKey> = { 'how-it-works': 'explore', sevas: 'explore', 'my-sankalpas': 'bookings' };
const SECTION_IDS = new Set(PAROKSHA_SECTIONS.map((sec) => sec.id));

export const DivyaMarga = ({ t, language, openModal, initialTab }: DivyaMargaProps) => {
    const [sevas, setSevas] = useState<RemoteSeva[]>([]);
    const [temples, setTemples] = useState<Temple[]>([]);
    const [pandits, setPandits] = useState<Pandit[]>([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<TabKey>(initialTab || 'explore');
    const [categoryFilter, setCategoryFilter] = useState('All');
    const [sankalpas, setSankalpas] = useState<Sankalpa[]>([]);

    useEffect(() => {
        if (initialTab) setTab(initialTab);
    }, [initialTab]);

    /** Section from the address (#my-sankalpas, #sevas…) waiting to be scrolled to once it renders. */
    const [pendingSection, setPendingSection] = useState<string | null>(null);

    // Header dropdown links such as /paroksha-seva#my-sankalpas: pick the right tab, then scroll.
    useEffect(() => {
        const apply = () => {
            const id = decodeURIComponent(window.location.hash.slice(1));
            if (!SECTION_IDS.has(id)) return;
            const target = SECTION_TAB[id];
            if (target) setTab(target);
            setPendingSection(id);
        };
        apply();
        window.addEventListener('hashchange', apply);
        window.addEventListener(SECTION_EVENT, apply);
        return () => {
            window.removeEventListener('hashchange', apply);
            window.removeEventListener(SECTION_EVENT, apply);
        };
    }, []);

    // Booking form state
    const [selectedSeva, setSelectedSeva] = useState<RemoteSeva | null>(null);
    const [bookingForm, setBookingForm] = useState({
        devoteeName: '', gotra: '', rashi: '', nakshatra: '',
        address: '', pincode: '', phone: '', selectedDate: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { addNotification } = useNotifications();
    // The temple-side dashboard is an operations tool; only admins see it until pandit accounts exist.
    const canManageSevas = currentUser?.role === 'admin';

    useEffect(() => {
        if (tab === 'pandit' && !canManageSevas) setTab('explore');
    }, [tab, canManageSevas]);

    useEffect(() => {
        const load = async () => {
            try {
                const [sevaData, templeData, panditData] = await Promise.all([
                    api.getRemoteSevas(language),
                    api.getTemples(language),
                    api.getPandits(language),
                ]);
                setSevas(sevaData);
                setTemples(templeData);
                setPandits(panditData.filter(p => p.status === 'verified'));

                // Load sankalpas from backend (fallback to localStorage)
                if (currentUser?.token) {
                    try {
                        const serverSankalpas = await api.getUserSankalpas(currentUser.token);
                        setSankalpas(serverSankalpas);
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(serverSankalpas));
                    } catch {
                        setSankalpas(loadLocalSankalpas());
                    }
                } else {
                    setSankalpas(loadLocalSankalpas());
                }
            } catch {
                addToast('Sevas could not be loaded. Please try again.', 'error');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [language, addToast, currentUser]);

    const templeMap = useMemo(() => new Map(temples.map(tp => [tp.id, tp])), [temples]);
    const panditMap = useMemo(() => new Map(pandits.map(p => [p.id, p])), [pandits]);

    const categories = useMemo(() => {
        const present = new Set(sevas.map(s => s.category));
        return SEVA_CATEGORIES.filter(c => c === 'All' || present.has(c));
    }, [sevas]);

    const filteredSevas = useMemo(() => {
        if (categoryFilter === 'All') return sevas;
        return sevas.filter(s => s.category === categoryFilter);
    }, [sevas, categoryFilter]);

    const handleBookSeva = (seva: RemoteSeva) => {
        if (!currentUser) {
            openModal('login');
            return;
        }
        setSelectedSeva(seva);
        setBookingForm({
            devoteeName: currentUser.name || '',
            gotra: '', rashi: '', nakshatra: '',
            address: '', pincode: '', phone: '',
            selectedDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
        });
    };

    const handleSubmitSankalpa = async () => {
        if (!selectedSeva || !currentUser) return;
        const { devoteeName, gotra, address, pincode, phone, selectedDate } = bookingForm;
        if (!devoteeName.trim() || !gotra || !address.trim() || !pincode.trim() || !phone.trim() || !selectedDate) {
            addToast('Please fill in every field marked as required.', 'error');
            return;
        }

        const sankalpaData = {
            sevaId: selectedSeva.id,
            devoteeName: devoteeName.trim(),
            gotra,
            rashi: bookingForm.rashi || undefined,
            nakshatra: bookingForm.nakshatra || undefined,
            address: address.trim(),
            pincode: pincode.trim(),
            phone: phone.trim(),
            date: selectedDate,
            panditId: selectedSeva.panditIds[0],
        };

        setIsSubmitting(true);
        try {
            if (currentUser.token) {
                const created = await api.createSankalpa(sankalpaData, currentUser.token);
                const updated = [created, ...sankalpas];
                setSankalpas(updated);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            } else {
                // Fallback: localStorage only
                const newSankalpa: Sankalpa = {
                    id: `sk-${Date.now()}`,
                    userId: currentUser.email,
                    status: 'Pending',
                    ...sankalpaData,
                };
                const updated = [newSankalpa, ...sankalpas];
                setSankalpas(updated);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            }
            setSelectedSeva(null);
            setTab('bookings');
            addToast(`Your sankalpa request for ${selectedSeva.name} has been sent to the temple.`, 'success');
            addNotification({
                title: 'Sankalpa requested',
                message: `${selectedSeva.name} at ${selectedSeva.templeName} is waiting for the pandit to accept.`,
                type: 'sankalpa',
                icon: 'flame',
            });
        } catch (err: any) {
            addToast(err.message || 'The sankalpa could not be saved. Please try again.', 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateSankalpaStatus = async (id: string, status: Sankalpa['status'], extras?: Partial<Sankalpa>) => {
        try {
            if (currentUser?.token) {
                await api.updateSankalpaStatus(id, status, currentUser.token, extras as any);
            }
            const updated = sankalpas.map(s =>
                s.id === id ? { ...s, status, ...extras } : s
            );
            setSankalpas(updated);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            addToast(`Status updated: ${STATUS_LABEL[status]}.`, 'success');
        } catch (err: any) {
            addToast(err.message || 'The status could not be updated.', 'error');
        }
    };

    const STATUS_STEPS: Sankalpa['status'][] = ['Pending', 'Accepted', 'InProgress', 'Completed', 'ProofUploaded', 'PrasadShipped', 'Delivered'];
    const getStatusIndex = (s: Sankalpa['status']) => STATUS_STEPS.indexOf(s);

    const getTempleImage = useCallback((templeId: number) => templeMap.get(templeId)?.imageUrl || '', [templeMap]);

    const tabs: { key: TabKey; label: string; count?: number }[] = [
        { key: 'explore', label: 'Sevas' },
        { key: 'bookings', label: 'My sankalpas', count: sankalpas.length },
        ...(canManageSevas ? [{ key: 'pandit' as TabKey, label: 'Temple dashboard' }] : []),
    ];

    useEffect(() => {
        if (!pendingSection || loading) return;
        const el = document.getElementById(pendingSection);
        if (!el) return;
        const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const frame = requestAnimationFrame(() => el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }));
        setPendingSection(null);
        return () => cancelAnimationFrame(frame);
    }, [pendingSection, loading, tab]);

    // Sevas as schema.org Services with INR offers (#ld-detail), for search and answer engines.
    const sevaStructuredData = useMemo(
        () => (sevas.length ? graph(sevaListSchema(siteOrigin(), sevas, '/paroksha-seva')) : null),
        [sevas],
    );
    useStructuredData(sevaStructuredData, 'ld-detail');

    /** A tab click clears a stale #section from the address, so the same dropdown link works again. */
    const selectTab = (key: TabKey) => {
        setTab(key);
        setSelectedSeva(null);
        if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    };

    if (loading) return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-ds-parchment" role="status">
            <IconMedallion icon="diya" size="lg" />
            <p className="text-sm text-ds-text-muted">Loading sevas…</p>
        </div>
    );

    return (
        <div className="min-h-0 bg-ds-parchment pb-20 text-ds-text">
            {/* Hero: the photograph covers the band; a dark-pink wash keeps the text readable. */}
            <section className="relative isolate overflow-hidden bg-ds-darkpink">
                <img
                    src={HERO_IMAGE}
                    alt="A temple priest offering flowers at a garlanded Shiva linga, lit by hanging brass lamps in a stone sanctum"
                    width={1376}
                    height={768}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 -z-20 h-full w-full object-cover object-[46%_40%] xl:left-auto xl:right-0 xl:w-[74%]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(68,5,35,0.8)_0%,rgba(68,5,35,0.84)_55%,rgba(68,5,35,0.92)_100%)] xl:bg-[linear-gradient(90deg,#440523_0%,#440523_30%,rgba(68,5,35,0.88)_46%,rgba(68,5,35,0.5)_60%,rgba(68,5,35,0.15)_100%)]"
                />
                <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 xl:py-28">
                    <SectionHeading
                        as="h1"
                        tone="dark"
                        align="left"
                        eyebrow="Sevas at temples across India"
                        title={t.divyaMargaTitle || 'Paroksha Seva'}
                        subtitle="Offer a pooja, abhishekam or homa at a temple from wherever you are. The sankalpa is taken in your name and gotra, and the prasad is posted to your home."
                        className="max-w-xl"
                    />
                </div>
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-ds-gold/40" />
            </section>

            <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-12 lg:px-8">
                {/* Tabs */}
                <div role="tablist" aria-label="Paroksha Seva sections" className="flex justify-center gap-1 border-b border-ds-border sm:gap-6">
                    {tabs.map(({ key, label, count }) => {
                        const active = tab === key;
                        return (
                            <button
                                key={key}
                                role="tab"
                                type="button"
                                id={`seva-tab-${key}`}
                                aria-selected={active}
                                aria-controls={`seva-panel-${key}`}
                                onClick={() => selectTab(key)}
                                className={`relative -mb-px flex items-center gap-2 px-3 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${active ? 'text-ds-maroon' : 'text-ds-text-muted hover:text-ds-text'}`}
                            >
                                {label}
                                {count ? <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ds-text-muted ring-1 ring-ds-border">{count}</span> : null}
                                <span aria-hidden="true" className={`absolute inset-x-2 bottom-0 h-[2px] rounded-full ${active ? 'bg-ds-gold' : 'bg-transparent'}`} />
                            </button>
                        );
                    })}
                </div>

                <div id={`seva-panel-${tab}`} role="tabpanel" aria-labelledby={`seva-tab-${tab}`} className="pt-10">
                    {tab === 'explore' && (
                        <div className="space-y-10">

                            <HowItWorks />

                            <div id="sevas" className="scroll-mt-6 space-y-10">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div role="group" aria-label="Filter by type of seva" className="flex flex-wrap gap-2">
                                        {categories.map(cat => {
                                            const active = categoryFilter === cat;
                                            return (
                                                <button
                                                    key={cat}
                                                    type="button"
                                                    aria-pressed={active}
                                                    onClick={() => setCategoryFilter(cat)}
                                                    className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${active ? 'border-ds-maroon bg-ds-maroon text-white' : 'border-ds-border bg-white text-ds-text hover:border-[#CDBB8E]'}`}
                                                >
                                                    {cat !== 'All' && <IconForChip name={categoryIcon(cat)} active={active} />}
                                                    {cat === 'All' ? 'All sevas' : cat}
                                                </button>
                                            );
                                        })}
                                    </div>
                                    <p className="shrink-0 text-sm text-ds-text-muted" aria-live="polite">{pluralize(filteredSevas.length, 'seva')}</p>
                                </div>

                                {filteredSevas.length > 0 ? (
                                    <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                                        {filteredSevas.map(seva => (
                                            <SevaCard key={seva.id} seva={seva} onBook={() => handleBookSeva(seva)} templeImage={getTempleImage(seva.templeId)} pandit={panditMap.get(seva.panditIds[0])} />
                                        ))}
                                    </div>
                                ) : (
                                    <EmptyState
                                        icon="kalash"
                                        title="No sevas of this kind yet"
                                        text="More temples are being added. Try another kind of seva."
                                        action={<button type="button" className="btn-secondary" onClick={() => setCategoryFilter('All')}>Show all sevas</button>}
                                    />
                                )}
                            </div>
                        </div>
                    )}

                    {tab === 'bookings' && (
                        <div id="my-sankalpas" className="scroll-mt-6">
                            <DevoteeSankalpaDashboard
                                sankalpas={sankalpas}
                                sevas={sevas}
                                panditMap={panditMap}
                                statusSteps={STATUS_STEPS}
                                getStatusIndex={getStatusIndex}
                                onBrowse={() => selectTab('explore')}
                            />
                        </div>
                    )}

                    {tab === 'pandit' && canManageSevas && (
                        <PanditDashboard
                            sankalpas={sankalpas}
                            sevas={sevas}
                            statusSteps={STATUS_STEPS}
                            getStatusIndex={getStatusIndex}
                            onUpdateStatus={updateSankalpaStatus}
                        />
                    )}
                </div>
            </div>

            {/* Questions, shown under every tab (same Q&As as the FAQPage structured data) */}
            <div className="mx-auto max-w-6xl px-4 pt-16 sm:px-6 lg:px-8">
                <FaqSection faqs={PAGE_FAQS.divyaMarga} subtitle="How booking, the sankalpa and the prasad work on Paroksha Seva." />
            </div>

            {selectedSeva && (
                <SankalpaBookingForm
                    seva={selectedSeva}
                    form={bookingForm}
                    setForm={setBookingForm}
                    onSubmit={handleSubmitSankalpa}
                    onCancel={() => setSelectedSeva(null)}
                    isSubmitting={isSubmitting}
                    templeImage={getTempleImage(selectedSeva.templeId)}
                    pandit={panditMap.get(selectedSeva.panditIds[0])}
                />
            )}
        </div>
    );
};

// ==================== SUB-COMPONENTS ====================

const IconForChip = ({ name, active }: { name: SacredIconName; active: boolean }) => (
    <SacredIcon name={name} size={16} className={active ? 'text-ds-gold' : 'text-ds-gold-ink'} />
);

/** The real sequence a Paroksha Seva follows in this app. */
const HowItWorks = () => {
    const steps: { icon: SacredIconName; title: string; text: string }[] = [
        { icon: 'sankalpa', title: 'Choose a seva', text: 'Share the name, gotra and date for the sankalpa, and the address for the prasad.' },
        { icon: 'pandit', title: 'The temple pandit accepts', text: 'The pandit confirms your request and performs the seva on the chosen date.' },
        { icon: 'prasad', title: 'Follow each stage', text: 'See every step under My sankalpas, from acceptance to the prasad being sent.' },
    ];
    return (
        <section id="how-it-works" aria-labelledby="how-seva-works" className="scroll-mt-6 rounded-2xl border border-ds-border bg-white px-5 py-7 sm:px-8">
            <h2 id="how-seva-works" className="text-center font-cormorant text-2xl font-semibold text-ds-text">How a Paroksha Seva works</h2>
            <OrnamentDivider width={160} className="mx-auto mt-2" />
            <ol className="mt-6 grid gap-6 sm:grid-cols-3">
                {steps.map((s, i) => (
                    <li key={s.title} className="flex gap-4 sm:flex-col sm:items-center sm:text-center">
                        <IconMedallion icon={s.icon} size="sm" className="shrink-0" />
                        <div>
                            <p className="font-semibold text-ds-text">
                                <span className="text-ds-gold-ink">{i + 1}.</span> {s.title}
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-ds-text-muted">{s.text}</p>
                        </div>
                    </li>
                ))}
            </ol>
            <p className="mx-auto mt-6 max-w-2xl border-t border-ds-border pt-4 text-center text-xs leading-relaxed text-ds-text-muted">
                We are still setting up partnerships with these temples. A seva is confirmed only when the temple pandit accepts your request.
            </p>
        </section>
    );
};

const EmptyState = ({ icon, title, text, action }: { icon: SacredIconName; title: string; text: string; action?: React.ReactNode }) => (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-ds-border bg-white px-6 py-14 text-center">
        <IconMedallion icon={icon} size="lg" />
        <h3 className="mt-5 font-cormorant text-2xl font-semibold text-ds-text">{title}</h3>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-ds-text-muted">{text}</p>
        {action ? <div className="mt-6">{action}</div> : null}
    </div>
);

/** Seva card. The medallion sits on the seam between photograph and text. */
const SevaCard = ({ seva, onBook, templeImage, pandit }: { seva: RemoteSeva; onBook: () => void; templeImage?: string; pandit?: Pandit }) => {

    const [imageFailed, setImageFailed] = useState(false);
    const imageSrc = seva.imageUrl;
    const hasImage = Boolean(seva.imageUrl) && !imageFailed;
    const icon = categoryIcon(seva.category);
    const includes = sevaDeliverables(seva);
    const name = sevaName(seva) || seva.name;

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]">
            <div className="relative aspect-[16/10] overflow-hidden bg-ds-parchment">
                {hasImage ? (
                    <img
                        src={imageSrc}
                        alt={seva.templeName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                        onError={() => setImageFailed(true)}
                    />
                ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-ds-parchment">
                        <IconMedallion icon={icon} size="xl" />
                    </div>
                )}
                <div className="absolute left-3 top-3 flex gap-2">
                    <Badge tone="neutral" className="bg-white/95">{seva.category}</Badge>
                </div>
            </div>

            <div className="relative flex flex-1 flex-col px-6 pb-6 pt-10">
                {hasImage && <div className="absolute -top-8 left-6"><IconMedallion icon={icon} size="md" /></div>}
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold-ink">{seva.templeName}</p>
                <h3 className="mt-1 font-cormorant text-[1.65rem] font-semibold leading-tight text-ds-text">{name}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-ds-text-muted">
                    <Icon name="map-pin" className="h-4 w-4 shrink-0 text-ds-gold-ink" />
                    {seva.templeLocation}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ds-text-muted">{sevaDescription(seva)}</p>
                {includes.length > 0 && (
                    <p className="mb-5 mt-3 text-sm text-ds-text">
                        <span className="font-semibold">{'Prasad sent to you: '}</span>
                        <span className="text-ds-text-muted">{includes.join(' · ')}</span>
                    </p>
                )}

                <div className="mt-auto flex items-end justify-between gap-4 border-t border-ds-border pt-4">
                    <div>
                        <p className="font-cormorant text-3xl font-semibold leading-none text-ds-text">{formatINR(seva.cost)}</p>
                        <p className="mt-1 flex items-center gap-1 text-xs text-ds-text-muted">
                            <Icon name="clock" className="h-3.5 w-3.5" /> {formatDuration(seva.duration)}
                        </p>
                    </div>
                    <button type="button" onClick={onBook} className="btn-primary" aria-label={`Book ${name}`}>
                        Book seva
                    </button>
                </div>
            </div>
        </article>
    );
};

type BookingFormState = { devoteeName: string; gotra: string; rashi: string; nakshatra: string; address: string; pincode: string; phone: string; selectedDate: string };

/** Sankalpa form: name, gotra, optional rashi and nakshatra, date and delivery address. */
const SankalpaBookingForm = ({ seva, form, setForm, onSubmit, onCancel, isSubmitting, templeImage, pandit }: {
    seva: RemoteSeva;
    form: BookingFormState;
    setForm: (f: BookingFormState) => void;
    onSubmit: () => void;
    onCancel: () => void;
    isSubmitting: boolean;
    templeImage: string;
    pandit?: Pandit;
}) => {

    const update = (key: keyof BookingFormState, value: string) => setForm({ ...form, [key]: value });
    const minDate = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    const includes = sevaDeliverables(seva);
    const name = sevaName(seva) || seva.name;
    const L = (oldText: string, newText: string) => (newText);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit();
    };

    const required = <span className="text-[#8B1E1E]" aria-hidden="true"> *</span>;

    const footer = (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p className="font-cormorant text-2xl font-semibold leading-none text-ds-text">{formatINR(seva.cost)}</p>
                <p className="mt-1 text-xs text-ds-text-muted">{L('Includes Prasad Delivery', 'Includes posting the prasad')}</p>
            </div>
            <div className="flex items-center gap-3">
                <button type="button" onClick={onCancel} className="btn-tertiary rounded-md px-2 text-sm font-semibold text-ds-maroon hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40">Cancel</button>
                <button type="submit" form="sankalpa-form" disabled={isSubmitting} className="btn-primary disabled:cursor-not-allowed disabled:opacity-60">
                    {isSubmitting ? 'Sending…' : L('Confirm Sankalpa & Book Seva', 'Send sankalpa request')}
                </button>
            </div>
        </div>
    );

    return (
        <SevaModalFrame
            titleId="sankalpa-form-title"
            eyebrow={L('Sankalpa Booking', 'Sankalpa')}
            title={name}
            subtitle={`${seva.templeName}, ${seva.templeLocation} · ${formatDuration(seva.duration)}`}
            icon={categoryIcon(seva.category)}
            onClose={onCancel}
            footer={footer}
            size="lg"
        >
            <form id="sankalpa-form" onSubmit={handleSubmit} className="space-y-7" noValidate>

                <p className="rounded-xl border border-ds-border bg-ds-parchment px-4 py-3 text-sm leading-relaxed text-ds-text-muted">
                    <>The pandit reads out the name and gotra you give here during the sankalpa. Fields marked <span className="text-[#8B1E1E]">*</span> are required.</>
                </p>

                <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <legend className="mb-3 font-cormorant text-xl font-semibold text-ds-text">For the sankalpa</legend>
                    <div className="sm:col-span-2">
                        <label htmlFor="sk-name" className={LABEL_CLASS}>{L('Devotee Name (for Sankalpa)', 'Name')}{required}</label>
                        <input id="sk-name" type="text" value={form.devoteeName} onChange={e => update('devoteeName', e.target.value)} placeholder={L('Full name as to be recited', 'Full name, as it should be read out')} autoComplete="name" className={FIELD_CLASS} required aria-required="true" />
                    </div>
                    <div>
                        <label htmlFor="sk-gotra" className={LABEL_CLASS}>{L('Gotra (Lineage)', 'Gotra')}{required}</label>
                        <select id="sk-gotra" value={form.gotra} onChange={e => update('gotra', e.target.value)} className={FIELD_CLASS} required aria-required="true">
                            <option value="">{L('Select Gotra', 'Select gotra')}</option>
                            {GOTRA_LIST.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="sk-date" className={LABEL_CLASS}>Preferred date{required}</label>
                        <input id="sk-date" type="date" value={form.selectedDate} min={minDate} onChange={e => update('selectedDate', e.target.value)} className={FIELD_CLASS} required aria-required="true" />
                    </div>
                    <div>
                        <label htmlFor="sk-rashi" className={LABEL_CLASS}>{L('Rashi (Moon Sign)', 'Rashi')} <span className="font-normal text-ds-text-muted">(optional)</span></label>
                        <select id="sk-rashi" value={form.rashi} onChange={e => update('rashi', e.target.value)} className={FIELD_CLASS}>
                            <option value="">{L('Optional — Select Rashi', 'Select rashi')}</option>
                            {RASHI_LIST.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="sk-nakshatra" className={LABEL_CLASS}>{L('Nakshatra (Birth Star)', 'Nakshatra')} <span className="font-normal text-ds-text-muted">(optional)</span></label>
                        <select id="sk-nakshatra" value={form.nakshatra} onChange={e => update('nakshatra', e.target.value)} className={FIELD_CLASS}>
                            <option value="">{L('Optional — Select Nakshatra', 'Select nakshatra')}</option>
                            {NAKSHATRA_LIST.map(n => <option key={n} value={n}>{n}</option>)}
                        </select>
                    </div>
                </fieldset>

                <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_10rem]">
                    <legend className="mb-3 font-cormorant text-xl font-semibold text-ds-text">For the prasad</legend>
                    <div className="sm:col-span-2">
                        <label htmlFor="sk-address" className={LABEL_CLASS}>{L('Delivery Address (for Prasad & Sacred Items)', 'Delivery address')}{required}</label>
                        <textarea id="sk-address" value={form.address} onChange={e => update('address', e.target.value)} placeholder={L('Full address including House No, Street, City, State', 'House, street, city and state')} rows={3} autoComplete="street-address" className={`${FIELD_CLASS} resize-none`} required aria-required="true" />
                    </div>
                    <div>
                        <label htmlFor="sk-phone" className={LABEL_CLASS}>{L('Phone Number', 'Phone number')}{required}</label>
                        <input id="sk-phone" type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder={L('+91 XXXXX XXXXX', '10-digit mobile number')} autoComplete="tel" className={FIELD_CLASS} required aria-required="true" />
                        <p className={HINT_CLASS}>Used only for delivery of the prasad.</p>
                    </div>
                    <div>
                        <label htmlFor="sk-pincode" className={LABEL_CLASS}>{L('Pincode', 'PIN code')}{required}</label>
                        <input id="sk-pincode" type="text" inputMode="numeric" value={form.pincode} onChange={e => update('pincode', e.target.value.replace(/[^0-9]/g, ''))} placeholder={L('6-digit PIN', '6 digits')} maxLength={6} autoComplete="postal-code" className={FIELD_CLASS} required aria-required="true" />
                    </div>
                </fieldset>

                {includes.length > 0 && (
                    <div className="rounded-xl border border-ds-border bg-white px-4 py-3">
                        <p className="text-sm font-semibold text-ds-text">{L('You will receive', 'Prasad sent to you')}</p>
                        <ul className="mt-2 grid grid-cols-1 gap-1.5 text-sm text-ds-text-muted sm:grid-cols-2">
                            {includes.map(d => (
                                <li key={d} className="flex items-center gap-2">
                                    <Icon name="check" className="h-3.5 w-3.5 shrink-0 text-ds-gold-ink" /> {d}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

            </form>
        </SevaModalFrame>
    );
};

/** Devotee view: each sankalpa and how far it has progressed. */
const DevoteeSankalpaDashboard = ({ sankalpas, sevas, panditMap, statusSteps, getStatusIndex, onBrowse }: {
    sankalpas: Sankalpa[];
    sevas: RemoteSeva[];
    panditMap: Map<number, Pandit>;
    statusSteps: Sankalpa['status'][];
    getStatusIndex: (s: Sankalpa['status']) => number;
    onBrowse: () => void;
}) => {

    const getSeva = (s: Sankalpa) => sevas.find(sv => sv.id === s.sevaId);

    if (sankalpas.length === 0) {
        return (
            <EmptyState
                icon="sankalpa"
                title="No sankalpas yet"
                text="When you book a seva, you can follow it here, from the pandit accepting your request to the prasad being sent."
                action={<button type="button" className="btn-primary" onClick={onBrowse}>Browse sevas</button>}
            />
        );
    }

    return (
        <div className="space-y-5">
            <h2 className="font-cormorant text-3xl font-semibold text-ds-text">Your sankalpas</h2>
            {sankalpas.map(sankalpa => {
                const seva = getSeva(sankalpa);
                const currentStep = Math.max(0, getStatusIndex(sankalpa.status));
                return (
                    <article key={sankalpa.id} className="rounded-2xl border border-ds-border bg-white p-5 sm:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex gap-4">
                                <IconMedallion icon={categoryIcon(seva?.category || '')} size="sm" className="shrink-0" />
                                <div>
                                    <h3 className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{sevaName(seva) || 'Seva'}</h3>
                                    <p className="text-sm text-ds-text-muted">{[seva?.templeName, formatSevaDate(sankalpa.date)].filter(Boolean).join(' · ')}</p>
                                </div>
                            </div>
                            <Badge tone={statusTone(sankalpa.status)} size="md">{STATUS_LABEL[sankalpa.status]}</Badge>
                        </div>

                        <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                            <div className="flex gap-1.5"><dt className="text-ds-text-muted">Name</dt><dd className="font-medium text-ds-text">{sankalpa.devoteeName}</dd></div>
                            <div className="flex gap-1.5"><dt className="text-ds-text-muted">Gotra</dt><dd className="font-medium text-ds-text">{sankalpa.gotra}</dd></div>
                            {sankalpa.rashi && <div className="flex gap-1.5"><dt className="text-ds-text-muted">Rashi</dt><dd className="font-medium text-ds-text">{sankalpa.rashi}</dd></div>}
                            {sankalpa.nakshatra && <div className="flex gap-1.5"><dt className="text-ds-text-muted">Nakshatra</dt><dd className="font-medium text-ds-text">{sankalpa.nakshatra}</dd></div>}
                        </dl>

                        <ProgressTrack steps={statusSteps} current={currentStep} labels={undefined} />


                        {sankalpa.trackingId && (
                            <p className="mt-4 flex items-center gap-2 text-sm text-ds-text-muted">
                                <Icon name="truck" className="h-4 w-4 text-ds-gold-ink" />
                                Prasad tracking number: <span className="font-medium text-ds-text">{sankalpa.trackingId}</span>
                            </p>
                        )}
                    </article>
                );
            })}
        </div>
    );
};

/** Maroon progress track with the stage names; on small screens only the bar and current stage. */
const ProgressTrack = ({ steps, current, labels }: { steps: Sankalpa['status'][]; current: number; labels?: string[] }) => (
    <div className="mt-5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-ds-parchment ring-1 ring-ds-border" role="progressbar" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={current + 1} aria-valuetext={STATUS_LABEL[steps[current]]}>
            <div className="h-full rounded-full bg-ds-maroon transition-[width] duration-300" style={{ width: `${((current + 1) / steps.length) * 100}%` }} />
        </div>
        <ol className="mt-2 hidden grid-cols-7 gap-1 text-[11px] sm:grid">
            {steps.map((s, i) => (
                <li key={s} className={`${i <= current ? 'font-semibold text-ds-text' : 'text-[#9A8A78]'} ${i === 0 ? 'text-left' : i === steps.length - 1 ? 'text-right' : 'text-center'}`}>
                    {labels ? labels[i] : STATUS_LABEL[s]}
                </li>
            ))}
        </ol>
        <p className="mt-2 text-xs text-ds-text-muted sm:hidden">Stage {current + 1} of {steps.length}: <span className="font-semibold text-ds-text">{labels ? labels[current] : STATUS_LABEL[steps[current]]}</span></p>
    </div>
);

/** Temple-side dashboard (admins only): accept requests and move each seva forward. */
const PanditDashboard = ({ sankalpas, sevas, statusSteps, getStatusIndex, onUpdateStatus }: {
    sankalpas: Sankalpa[];
    sevas: RemoteSeva[];
    statusSteps: Sankalpa['status'][];
    getStatusIndex: (s: Sankalpa['status']) => number;
    onUpdateStatus: (id: string, status: Sankalpa['status'], extras?: Partial<Sankalpa>) => void;
}) => {

    const getSeva = (s: Sankalpa) => sevas.find(sv => sv.id === s.sevaId);
    const nextStatus = (current: Sankalpa['status']): Sankalpa['status'] | null => {
        const idx = getStatusIndex(current);
        return idx < statusSteps.length - 1 ? statusSteps[idx + 1] : null;
    };

    const actionLabels: Partial<Record<Sankalpa['status'], string>> = {
        Pending: 'Accept request',
        Accepted: 'Start the seva',
        InProgress: 'Mark as performed',
        Completed: 'Share seva record',
        ProofUploaded: 'Mark prasad as sent',
        PrasadShipped: 'Mark as delivered',
    };
    const actionHints: Partial<Record<Sankalpa['status'], string>> = {
        Pending: 'Check the details, then accept the request.',
        Completed: 'Let the devotee know the seva has been performed.',
        ProofUploaded: 'Post the prasad to the address shown.',
    };

    if (sankalpas.length === 0) {
        return (
            <EmptyState
                icon="pandit"
                title="No seva requests yet"
                text="When devotees book a seva, their requests appear here for the temple to accept and update."
            />
        );
    }

    const pending = sankalpas.filter(s => s.status === 'Pending').length;
    const active = sankalpas.filter(s => s.status === 'InProgress' || s.status === 'Accepted').length;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-cormorant text-3xl font-semibold text-ds-text">Seva requests</h2>
                <div className="flex gap-2">
                    <Badge tone="neutral" size="md">{pending} waiting</Badge>
                    <Badge tone="gold" size="md">{active} in progress</Badge>
                </div>
            </div>


            {sankalpas.map(sankalpa => {
                const seva = getSeva(sankalpa);
                const next = nextStatus(sankalpa.status);
                const actionLabel = (actionLabels)[sankalpa.status];
                const toSend = sevaDeliverables(seva);
                return (
                    <article key={sankalpa.id} className="overflow-hidden rounded-2xl border border-ds-border bg-white">
                        <header className="flex flex-col gap-2 border-b border-ds-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                            <div>
                                <h3 className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{sevaName(seva) || 'Seva'}</h3>
                                <p className="text-sm text-ds-text-muted">{[seva?.templeName, `Scheduled ${formatSevaDate(sankalpa.date)}`].filter(Boolean).join(' · ')}</p>
                            </div>
                            <Badge tone={statusTone(sankalpa.status)} size="md">{STATUS_LABEL[sankalpa.status]}</Badge>
                        </header>

                        <div className="grid gap-4 px-5 py-5 sm:px-6 md:grid-cols-3">
                            <DetailPanel title="Sankalpa">
                                <p><span className="text-ds-text-muted">Name:</span> {sankalpa.devoteeName}</p>
                                <p><span className="text-ds-text-muted">Gotra:</span> {sankalpa.gotra}</p>
                                {sankalpa.rashi && <p><span className="text-ds-text-muted">Rashi:</span> {sankalpa.rashi}</p>}
                                {sankalpa.nakshatra && <p><span className="text-ds-text-muted">Nakshatra:</span> {sankalpa.nakshatra}</p>}
                            </DetailPanel>
                            <DetailPanel title="Prasad delivery">
                                <p>{sankalpa.address}</p>
                                <p><span className="text-ds-text-muted">PIN:</span> {sankalpa.pincode}</p>
                                <p><span className="text-ds-text-muted">Phone:</span> {sankalpa.phone}</p>
                            </DetailPanel>
                            <DetailPanel title="To send">
                                {toSend.length > 0
                                    ? <p>{toSend.join(', ')}</p>
                                    : <p className="text-ds-text-muted">Nothing listed</p>}
                            </DetailPanel>
                        </div>

                        {next && actionLabel && (
                            <footer className="flex flex-col gap-3 border-t border-ds-border bg-ds-parchment px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-sm text-ds-text-muted">{(actionHints)[sankalpa.status] || ''}</p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const extras: Partial<Sankalpa> = {};
                                        if (next === 'ProofUploaded') {
                                            extras.proofVideoUrl = `https://seva-proof.dharmasetu.app/${sankalpa.id}/video.mp4`;
                                        }
                                        if (next === 'PrasadShipped') {
                                            extras.trackingId = `DS${Date.now().toString().slice(-8)}`;
                                        }
                                        onUpdateStatus(sankalpa.id, next, extras);
                                    }}
                                    className="btn-primary"
                                >
                                    {actionLabel}
                                </button>
                            </footer>
                        )}
                    </article>
                );
            })}
        </div>
    );
};

const DetailPanel = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="rounded-xl border border-ds-border bg-ds-parchment p-4 text-sm leading-relaxed text-ds-text">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-ds-gold-ink">{title}</p>
        {children}
    </div>
);

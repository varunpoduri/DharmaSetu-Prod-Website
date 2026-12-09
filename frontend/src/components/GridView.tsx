
import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import * as api from '../services/apiService';
import { I18nContent, Temple, Pooja, Yatra, Book, MajorEvent, ContentType, ModalType, Language, Pandit } from '../types';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

// Components
import { CardAnimator } from './CardAnimator';
import { TempleCard } from './TempleCard';
import { PoojaCard } from './PoojaCard';
import { YatraCard } from './YatraCard';
import { BookCard } from './BookCard';
import { EventCard } from './EventCard';
import { TempleCardSkeleton } from './TempleCardSkeleton';
import { PoojaCardSkeleton } from './PoojaCardSkeleton';
import { YatraCardSkeleton } from './YatraCardSkeleton';
import { BookCardSkeleton } from './BookCardSkeleton';
import { EventCardSkeleton } from './EventCardSkeleton';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { pluralize } from '../utils/pluralize';
import { useContentVersion } from '../contexts/ContentVersion';

// --- Location & Distance Utils ---
const INDIAN_CITIES = [
    { name: 'Delhi / NCR', lat: 28.6139, lng: 77.2090 },
    { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
    { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
    { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
    { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
    { name: 'Pune', lat: 18.5204, lng: 73.8567 },
    { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
    { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
    { name: 'Lucknow', lat: 26.8467, lng: 80.9462 },
    { name: 'Chandigarh', lat: 30.7333, lng: 76.7794 },
    { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
    { name: 'Indore', lat: 22.7196, lng: 75.8577 },
    { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
    { name: 'Noida / Ghaziabad', lat: 28.5355, lng: 77.3910 },
    { name: 'Nagpur', lat: 21.1458, lng: 79.0882 },
    { name: 'Visakhapatnam', lat: 17.6868, lng: 83.2185 },
    { name: 'Coimbatore', lat: 11.0168, lng: 76.9558 },
    { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
    { name: 'Patna', lat: 25.6093, lng: 85.1376 },
];

function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getTransportCost(distanceKm: number, ratePerKm: number): number {
    if (distanceKm <= 30) return 0;
    return Math.round((distanceKm - 30) * ratePerKm);
}

const typeToTitleMap: Record<ContentType, keyof I18nContent> = {
    temples: 'navTemples',
    poojas: 'navPoojaServices',
    yatras: 'navYatras',
    events: 'navEvents',
    products: 'navMart',
};

const templeCategoryGroups = [
    {
        title: "Major Circuits",
        categories: [
            { name: "Adi Shankara's Char Dham", tag: 'char dham' },
            { name: "Himalayan Char Dham", tag: 'himalayan char dham' },
            { name: '12 Jyotirlingas', tag: 'jyotirlinga' },
            { name: 'Panchabhoota Sthalams', tag: 'panchabhoota' },
        ]
    },
    {
        title: "Deity Traditions",
        categories: [
            { name: 'Shaiva Temples', tag: 'shiva' },
            { name: 'Vaishnava Temples', tag: 'vaishnava' },
            { name: 'Shakta Pithas', tag: 'shakta' },
        ]
    },
    {
        title: "Other Sacred Sites",
        categories: [
            { name: 'Shankar Mutts', tag: 'shankar mutt' },
            { name: 'Other Major Shrines', tag: 'other_major' }
        ]
    }
];

const CANONICAL_SORT_TAGS = new Set(['char dham', 'himalayan char dham', 'jyotirlinga', 'panchabhoota']);


import { useYatraPlanner } from '../contexts/YatraPlannerContext';

export interface GridViewProps {
    t: I18nContent;
    type: ContentType;
    language: Language;
    onDarshanClick: (temple: Temple) => void;
}

/** Never leave the user on an endless spinner: give up after this long and offer Retry. */
const LOAD_TIMEOUT_MS = 15000;
/** Render large lists in batches so the first cards appear immediately. */
const RENDER_BATCH = 24;

const withTimeout = <T,>(promise: Promise<T>, ms: number): Promise<T> =>
    new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), ms);
        promise.then(
            value => { clearTimeout(timer); resolve(value); },
            err => { clearTimeout(timer); reject(err); }
        );
    });

export const GridView = ({ t, type, language, onDarshanClick }: GridViewProps) => {
    const { isOld } = useContentVersion();
    const { isInYatraPlan, toggleInYatraPlan: onToggleYatraPlan } = useYatraPlanner();
    const [allItems, setAllItems] = useState<any[]>([]);
    const [allPandits, setAllPandits] = useState<Pandit[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [visibleCount, setVisibleCount] = useState(RENDER_BATCH);
    const requestIdRef = useRef(0);
    const [activeCategory, setActiveCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [activeRegion, setActiveRegion] = useState('All');

    // Pandit sub-tab state (only for poojas view)
    const [poojaSubTab, setPoojaSubTab] = useState<'services' | 'pandits'>('services');
    const [userCityIndex, setUserCityIndex] = useState<number>(-1);
    const [panditSearch, setPanditSearch] = useState('');
    const [panditServiceFilter, setPanditServiceFilter] = useState<'all' | 'Online' | 'Offline'>('all');
    const [panditSortBy, setPanditSortBy] = useState<'distance' | 'rating' | 'cost'>('distance');

    const { openModal, closeModal } = useModal();
    const { currentUser } = useAuth();
    const { addToast } = useToast();


    const fetchData = useCallback(async () => {
        const requestId = ++requestIdRef.current;
        setIsLoading(true);
        setLoadError(false);
        try {
            let data: any[] = [];
            switch (type) {
                case 'temples': data = await withTimeout(api.getTemples(language), LOAD_TIMEOUT_MS); break;
                case 'poojas': {
                    const [poojaData, panditData] = await withTimeout(Promise.all([
                        api.getPoojas(language),
                        api.getPandits(language)
                    ]), LOAD_TIMEOUT_MS);
                    if (requestId !== requestIdRef.current) return;
                    data = poojaData.filter(pooja => pooja.serviceType === 'General');
                    setAllPandits(panditData);
                    break;
                }
                case 'yatras': data = await withTimeout(api.getYatras(language), LOAD_TIMEOUT_MS); break;
                case 'events': data = await withTimeout(api.getMajorEvents(language), LOAD_TIMEOUT_MS); break;
                default: data = [];
            }
            if (requestId !== requestIdRef.current) return; // a newer request superseded this one
            setAllItems(data);
        } catch (error) {
            if (requestId !== requestIdRef.current) return;
            setLoadError(true);
            addToast(`Failed to load ${type}`, 'error');
        } finally {
            if (requestId === requestIdRef.current) setIsLoading(false);
        }
    }, [type, addToast, language]);

    useEffect(() => {
        fetchData();

        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            const keyMap: Record<ContentType, string> = {
                temples: 'temples',
                poojas: 'poojas',
                yatras: 'yatras',
                events: 'events',
                products: 'products',
            };
            if (customEvent.detail?.key === keyMap[type] || (type === 'poojas' && customEvent.detail?.key === 'pandits')) {
                fetchData();
            }
        };

        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);

        return () => {
            window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        };
    }, [type, fetchData]);

    const allRegions = useMemo(() => {
        if (type !== 'temples') return [];
        const regions = new Set<string>();
        allItems.forEach((temple: Temple) => {
            const parts = temple.location.split(',');
            if (parts.length > 1) {
                regions.add(parts[1].trim());
            }
        });
        return ['All', ...Array.from(regions).sort()];
    }, [allItems, type]);

    const handleCategoryClick = (tag: string) => {
        setActiveCategory(tag);
    };

    const navigateTo = (path: string) => { window.location.hash = path; };
    const handleLoginOrAction = (action: () => void) => {
        if (!currentUser) openModal('login');
        else action();
    };

    const handlePoojaBooking = (pooja: Pooja) => {
        handleLoginOrAction(() => {
            openModal('poojaBooking', { pooja });
        });
    };

    const handleAskGuru = (pooja: Pooja) => {
        openModal('aiGuruChat', { pooja: pooja });
    };

    const handleBookPandit = (pandit: Pandit) => {
        handleLoginOrAction(() => {
            openModal('panditBooking', { pandit });
        });
    };

    // Compute pandit distances + transport costs
    const userCity = userCityIndex >= 0 ? INDIAN_CITIES[userCityIndex] : null;

    const panditsWithDistance = useMemo(() => {
        const verified = allPandits.filter(p => p.status === 'verified');
        return verified.map(p => {
            const dist = (userCity && p.coordinates)
                ? Math.round(haversineDistance(userCity.lat, userCity.lng, p.coordinates.lat, p.coordinates.lng))
                : null;
            const transport = (dist !== null && p.transportCostPerKm)
                ? getTransportCost(dist, p.transportCostPerKm)
                : 0;
            return { ...p, distance: dist, transportCost: transport };
        });
    }, [allPandits, userCity]);

    const filteredPandits = useMemo(() => {
        let result = panditsWithDistance;
        if (panditSearch.trim()) {
            const q = panditSearch.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(q) ||
                p.location.toLowerCase().includes(q) ||
                p.specialization.toLowerCase().includes(q) ||
                p.specialties.some(s => s.toLowerCase().includes(q))
            );
        }
        if (panditServiceFilter !== 'all') {
            result = result.filter(p => p.services.includes(panditServiceFilter));
        }
        result.sort((a, b) => {
            switch (panditSortBy) {
                case 'distance':
                    if (a.distance === null && b.distance === null) return b.rating - a.rating;
                    if (a.distance === null) return 1;
                    if (b.distance === null) return -1;
                    return a.distance - b.distance;
                case 'rating': return b.rating - a.rating;
                case 'cost': return a.cost - b.cost;
                default: return 0;
            }
        });
        return result;
    }, [panditsWithDistance, panditSearch, panditServiceFilter, panditSortBy]);

    // --- Generic Content Handlers ---
    const handleSubmit = async (itemData: any) => {
        if (!currentUser?.token) return;
        try {
            let result;
            const isUpdate = !!itemData.id;

            switch (type) {
                case 'events':
                    result = isUpdate ? await api.updateEvent(itemData, currentUser.token) : await api.addEvent(itemData, currentUser.token);
                    break;
                case 'poojas':
                    result = isUpdate ? await api.updatePooja(itemData, currentUser.token) : await api.addPooja(itemData, currentUser.token);
                    break;
                case 'yatras':
                    result = isUpdate ? await api.updateYatra(itemData, currentUser.token) : await api.addYatra(itemData, currentUser.token);
                    break;
                default:
                    throw new Error("Unsupported type for submission");
            }

            addToast(result.message, 'success');
            closeModal();
            if (!isUpdate) {
                document.getElementById('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } catch (err) {
            if (err instanceof Error) addToast(err.message, 'error');
        }
    };

    const handleDelete = async (itemId: number, itemName: string) => {
        if (!currentUser?.token) return;

        const onConfirmDelete = async () => {
            if (!currentUser?.token) return;

            const originalItems = allItems;
            setAllItems(currentItems => currentItems.filter(item => item.id !== itemId));
            closeModal();

            try {
                let result;
                switch (type) {
                    case 'events': result = await api.deleteEvent(itemId, currentUser.token); break;
                    case 'poojas': result = await api.deletePooja(itemId, currentUser.token); break;
                    case 'yatras': result = await api.deleteYatra(itemId, currentUser.token); break;
                    default: throw new Error("Unsupported type for deletion");
                }
                addToast(result.message, 'success');
            } catch (err) {
                if (err instanceof Error) addToast(err.message, 'error');
                addToast(`Failed to delete '${itemName}'. Reverting change.`, 'error');
                setAllItems(originalItems);
            }
        };

        let confirmationMessage = `${t.confirmDeleteMessage.replace('this item', `"${itemName}"`)}`;

        openModal('confirmation', {
            title: t.confirmDeleteTitle,
            message: confirmationMessage,
            onConfirm: onConfirmDelete
        });
    };

    const title = t[typeToTitleMap[type]];
    const modalType: ModalType = `${type.slice(0, -1)}Admin` as ModalType;
    const addItemTextKey = `add${type.charAt(0).toUpperCase() + type.slice(1, -1)}` as keyof I18nContent;

    const filteredItems = useMemo(() => {
        let items = [...allItems];

        if (type === 'temples') {
            // Region filtering
            if (activeRegion !== 'All') {
                items = items.filter(item => (item as Temple).location.includes(activeRegion));
            }

            // Category filtering
            if (activeCategory !== 'All') {
                items = items.filter(item => (item as Temple).tags?.includes(activeCategory.toLowerCase()));
            }

            // Search query filtering
            if (searchQuery) {
                const lowerCaseQuery = searchQuery.toLowerCase();
                items = items.filter(item =>
                    (item as Temple).name.toLowerCase().includes(lowerCaseQuery) ||
                    (item as Temple).location.toLowerCase().includes(lowerCaseQuery)
                );
            }

            // Custom sorting for specific circuits
            if (CANONICAL_SORT_TAGS.has(activeCategory.toLowerCase())) {
                const circuitKey = activeCategory.toLowerCase().replace(/ /g, '_');
                items.sort((a: Temple, b: Temple) => {
                    const orderA = a.circuitOrder?.[circuitKey] ?? Infinity;
                    const orderB = b.circuitOrder?.[circuitKey] ?? Infinity;
                    return orderA - orderB;
                });
            } else {
                // Default sort alphabetically by name for other categories
                items.sort((a, b) => a.name.localeCompare(b.name));
            }
        } else {
            // For non-temple views, just sort alphabetically
            items.sort((a, b) => a.name.localeCompare(b.name));
        }

        return items;
    }, [allItems, activeCategory, type, searchQuery, activeRegion]);

    // Progressive rendering: show the first batch at once, then add more cards in the background.
    useEffect(() => { setVisibleCount(RENDER_BATCH); }, [filteredItems]);
    useEffect(() => {
        if (visibleCount >= filteredItems.length) return;
        const timer = setTimeout(() => setVisibleCount(c => c + RENDER_BATCH), 60);
        return () => clearTimeout(timer);
    }, [visibleCount, filteredItems.length]);

    const renderCard = (item: any) => {
        switch (type) {
            case 'temples': {
                return (
                    <TempleCard
                        key={item.id}
                        temple={item}
                        t={t}
                        onSelectTemple={() => navigateTo(`/templeDetail/${item.id}`)}
                        onBookDarshan={() => onDarshanClick(item)}
                        onVirtualDarshan={() => openModal('vrDarshan')}
                        onViewImage={() => openModal('imageDetail', { imageUrl: item.imageUrl, altText: item.name })}
                        onAskGuru={() => openModal('aiGuruChat', { temple: item })}
                        isInYatraPlan={isInYatraPlan ? isInYatraPlan(item.id) : false}
                        onToggleYatraPlan={onToggleYatraPlan!}
                        onChangeImage={() => openModal('changeTempleImage', { temple: item })}
                    />
                );
            }
            case 'poojas': {
                const panditCount = allPandits.filter(p => p.specialties.some(s => s.toLowerCase() === item.name.toLowerCase())).length;
                return (
                    <PoojaCard
                        pooja={item}
                        t={t}
                        panditCount={panditCount}
                        onBook={handlePoojaBooking}
                        onAskGuru={handleAskGuru}
                        isAdmin={currentUser?.role === 'admin'}
                        onEdit={() => openModal('poojaAdmin', { initialData: item, onSubmit: handleSubmit, t })}
                        onDelete={() => handleDelete(item.id, item.name)}
                        onViewImage={() => openModal('imageDetail', { imageUrl: item.imageUrl, altText: item.name })}
                        onChangeImage={() => openModal('changePoojaImage', { pooja: item })}
                    />
                );
            }
            case 'yatras':
                return (
                    <YatraCard
                        yatra={item}
                        t={t}
                        onViewItinerary={() => openModal('yatraDetail', { yatra: item, t })}
                        isAdmin={currentUser?.role === 'admin'}
                        onEdit={() => openModal('yatraAdmin', { initialData: item, onSubmit: handleSubmit, t })}
                        onDelete={() => handleDelete(item.id, item.name)}
                        onViewImage={() => openModal('imageDetail', { imageUrl: item.imageUrl, altText: item.name })}
                        onChangeImage={() => openModal('changeYatraImage', { yatra: item })}
                    />
                );
            case 'events':
                return (
                    <EventCard
                        event={item}
                        t={t}
                        onSelectEvent={() => navigateTo(`/eventDetail/${item.id}`)}
                        isAdmin={currentUser?.role === 'admin'}
                        onEdit={() => openModal('eventAdmin', { initialData: item, onSubmit: handleSubmit, t })}
                        onDelete={() => handleDelete(item.id, item.name)}
                        onViewImage={() => openModal('imageDetail', { imageUrl: item.imageUrl, altText: item.name })}
                    />
                );
            default:
                return null;
        }
    };

    const getSkeleton = (index: number) => {
        switch (type) {
            case 'temples': return <TempleCardSkeleton key={index} />;
            case 'poojas': return <PoojaCardSkeleton key={index} />;
            case 'yatras': return <YatraCardSkeleton key={index} />;
            case 'events': return <EventCardSkeleton key={index} />;
            default: return null;
        }
    };

    const gridClass = useMemo(() => {
        switch (type) {
            case 'events': return "grid grid-cols-1 lg:grid-cols-2 gap-8";
            case 'temples':
                return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8";
            case 'poojas':
            case 'yatras':
                return "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6";
            default:
                return "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8";
        }
    }, [type]);

    const canAdd = currentUser?.role === 'admin' && type !== 'temples';

    return (
        <div className="animate-fade-in py-8 min-h-screen">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h1 className="font-cormorant text-4xl font-semibold leading-tight text-ds-text sm:text-5xl">{title}</h1>
                        {type === 'temples' && <p className="mt-1 text-sm text-ds-text-muted">{isOld ? 'Sacred mandirs, jyotirlingas, and consecrated shrines across Bharat' : 'Temples, Jyotirlingas and shrines across India'}</p>}
                        {type === 'poojas' && <p className="mt-1 text-sm text-ds-text-muted">{isOld ? 'Book experienced pandits for sacred rituals, homas, and ceremonies at your home or online.' : 'Book a pandit for a pooja, homa or samskara at your home or online.'}</p>}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                        {type === 'temples' && (
                            <button
                                onClick={() => openModal('uploadTemple', {
                                    title: isOld ? 'Add Sacred Temple' : 'Add a temple',
                                    buttonText: isOld ? 'Add Temple with Photo' : 'Add temple'
                                })}
                                className="btn-primary"
                                title={isOld ? 'Add a new sacred place with photos' : 'Add a temple'}
                            >
                                <Icon name="plus" className="w-4 h-4" />
                                <span>{isOld ? 'Add Temple' : 'Add temple'}</span>
                            </button>
                        )}
                        {canAdd && (
                            <button
                                onClick={() => openModal(modalType, { onSubmit: handleSubmit, t })}
                                className="btn-secondary"
                            >
                                <Icon name="plus" className="w-5 h-5" />
                                <span>{t[addItemTextKey]}</span>
                            </button>
                        )}
                        {type === 'poojas' && (
                            <button
                                onClick={() => openModal('panditRegistration')}
                                className="btn-secondary"
                            >
                                <Icon name="user-edit" className="w-5 h-5" />
                                <span>{isOld ? 'Join as a Pandit' : 'Join as a pandit'}</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Pooja Sub-tabs */}
                {type === 'poojas' && (
                    <div className="flex gap-2 mb-6 bg-[#FAF5ED] p-1.5 rounded-full border border-[#E8DFC9] w-fit shadow-xs">
                        <button
                            onClick={() => setPoojaSubTab('services')}
                            className={`px-5 py-2 rounded-full font-semibold text-sm transition-colors flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
                                poojaSubTab === 'services'
                                    ? 'bg-[#6B1717] text-white shadow-xs'
                                    : 'text-[#7A6B58] hover:text-[#3B0F0F]'
                            }`}
                        >
                            <Icon name="bell" className="w-3.5 h-3.5" />
                            {isOld ? 'Pooja Services' : 'Poojas'}
                        </button>
                        <button
                            onClick={() => setPoojaSubTab('pandits')}
                            className={`px-5 py-2 rounded-full font-semibold text-sm transition-colors flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
                                poojaSubTab === 'pandits'
                                    ? 'bg-[#6B1717] text-white shadow-xs'
                                    : 'text-[#7A6B58] hover:text-[#3B0F0F]'
                            }`}
                        >
                            <Icon name="user-edit" className="w-3.5 h-3.5" />
                            {isOld ? 'Find Pandits Near You' : 'Pandits near you'}
                        </button>
                    </div>
                )}

                {/* Pandits Sub-tab Content */}
                {type === 'poojas' && poojaSubTab === 'pandits' ? (
                    <div className="animate-fade-in">
                        {/* Rural-Urban Banner */}
                        <div className="bg-[#FFFDF9] border border-[#E8DFC9] rounded-2xl p-4 mb-6 flex items-center gap-4 shadow-xs">
                            <IconMedallion icon="pandit" size="sm" className="shrink-0" />
                            <div>
                                <h3 className="font-cormorant text-xl font-semibold text-ds-text">{isOld ? 'Connecting Rural Pandits to Urban Devotees' : 'Pandits from towns and pilgrimage cities'}</h3>
                                <p className="mt-0.5 text-sm text-ds-text-muted">{isOld ? 'Support verified pandits from small towns and pilgrimage cities. Rural pandits offer lower travel costs and deep traditional expertise.' : 'Choose your city to see the distance and travel cost for each pandit.'}</p>
                            </div>
                        </div>

                        {/* Location Selector + Search */}
                        <div className="bg-[#FFFDF9] rounded-2xl p-4 border border-[#E8DFC9] shadow-xs mb-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* City Selector */}
                                <div className="relative">
                                    <Icon name="map-pin" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B1717]" />
                                    <select
                                        value={userCityIndex}
                                        onChange={(e) => setUserCityIndex(Number(e.target.value))}
                                        className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5ED] rounded-full border border-[#E8DFC9] text-xs font-serif font-semibold text-[#3B0F0F] focus:border-[#6B1717] outline-none transition-colors appearance-none cursor-pointer"
                                    >
                                        <option value={-1}>Select your city (for distance & transport cost)</option>
                                        {INDIAN_CITIES.map((city, i) => (
                                            <option key={city.name} value={i}>{city.name}</option>
                                        ))}
                                    </select>
                                </div>
                                {/* Search */}
                                <div className="relative">
                                    <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#8C7A6B]" />
                                    <input
                                        type="text"
                                        placeholder="Search by name, location, or specialization..."
                                        value={panditSearch}
                                        onChange={(e) => setPanditSearch(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 bg-[#FAF5ED] rounded-full border border-[#E8DFC9] text-xs font-serif text-[#3B0F0F] placeholder:text-[#8C7A6B] focus:border-[#6B1717] outline-none transition-colors"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                                {/* Service Filter */}
                                <div className="flex gap-2">
                                    {(['all', 'Online', 'Offline'] as const).map(f => (
                                        <button
                                            key={f}
                                            onClick={() => setPanditServiceFilter(f)}
                                            className={`px-3 py-1.5 rounded-full text-xs font-serif font-bold transition-all ${
                                                panditServiceFilter === f
                                                    ? 'bg-[#6B1717] text-white shadow-xs'
                                                    : 'bg-[#FAF5ED] text-[#7A6B58] border border-[#E8DFC9] hover:bg-[#F3ECE0]'
                                            }`}
                                        >
                                            {f === 'all' ? (isOld ? 'All Modes' : 'All') : f === 'Online' ? 'Online' : (isOld ? 'In-person' : 'In person')}
                                        </button>
                                    ))}
                                </div>
                                <div className="h-5 w-px bg-[#E8DFC9]"></div>
                                {/* Sort */}
                                <select
                                    value={panditSortBy}
                                    onChange={(e) => setPanditSortBy(e.target.value as typeof panditSortBy)}
                                    className="px-3 py-1.5 bg-[#FAF5ED] rounded-full border border-[#E8DFC9] text-xs font-serif font-semibold text-[#3B0F0F]"
                                >
                                    <option value="distance">{isOld ? 'Nearest First' : 'Nearest first'}</option>
                                    {isOld && <option value="rating">Highest Rated</option>}
                                    <option value="cost">{isOld ? 'Lowest Cost' : 'Lowest dakshina'}</option>
                                </select>
                                <span className="ml-auto text-sm text-ds-text-muted">{isOld ? `${filteredPandits.length} pandits found` : pluralize(filteredPandits.length, 'pandit')}</span>
                            </div>
                        </div>

                        {/* Pandit Cards Grid */}
                        {isLoading ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {[1,2,3,4,5,6].map(i => (
                                    <div key={i} className="h-80 rounded-2xl border border-ds-border bg-white" aria-hidden="true" />
                                ))}
                            </div>
                        ) : filteredPandits.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filteredPandits.map((pandit) => (
                                    <CardAnimator key={pandit.id}>
                                        <PanditLocationCard pandit={pandit} t={t} onBook={handleBookPandit} userCity={userCity} />
                                    </CardAnimator>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-16">
                                <IconMedallion icon="pandit" size="lg" className="mx-auto mb-4" />
                                <h3 className="mb-2 font-cormorant text-2xl font-semibold text-ds-text">{isOld ? 'No pandits found' : 'No pandits match'}</h3>
                                <p className="text-sm text-ds-text-muted">{isOld ? 'Try adjusting your search or filters.' : 'Try another city, search or service.'}</p>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Original content (poojas grid, temples, yatras, events) */
                    <>
                {type === 'temples' && (
                    <div className="mb-8 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Search Bar */}
                            <div className="relative">
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={isOld ? 'Search by temple name, deity or location...' : 'Search by temple, deity or place'}
                                    className="w-full rounded-full border border-ds-border bg-white py-3 pl-12 pr-4 text-sm text-ds-text placeholder:text-[#8A7A6A] focus:border-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/25"
                                />
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <Icon name="search" className="w-4 h-4 text-[#8C7A6B]" />
                                </div>
                            </div>

                            {/* Region Filter */}
                            <div className="relative">
                                <select
                                    value={activeRegion}
                                    onChange={(e) => setActiveRegion(e.target.value)}
                                    className="w-full cursor-pointer appearance-none rounded-full border border-ds-border bg-white py-3 pl-12 pr-10 text-sm text-ds-text focus:border-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/25"
                                    aria-label="Filter by region"
                                >
                                    {allRegions.map(region => (
                                        <option key={region} value={region}>
                                            {region === 'All' ? (isOld ? 'All Regions across Bharat' : 'All regions') : region}
                                        </option>
                                    ))}
                                </select>
                                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                                    <Icon name="map-pin" className="w-4 h-4 text-ds-gold-ink" />
                                </div>
                                <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                                    <svg className="w-4 h-4 text-[#8C7A6B]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                </div>
                            </div>
                        </div>

                        {/* Category Filters (Seamless Pill Rail) */}
                        <div className="py-1">
                            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                                <button
                                    onClick={() => handleCategoryClick('All')}
                                    className={`px-4 py-2 text-sm font-medium rounded-full transition-colors shrink-0 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
                                        activeCategory === 'All'
                                            ? 'border border-ds-maroon bg-ds-maroon text-white'
                                            : 'border border-ds-border bg-white text-ds-text hover:border-[#CDBB8E]'
                                    }`}
                                >
                                    {isOld ? 'All Temples' : 'All temples'}
                                </button>
                                <div className="h-6 w-px bg-[#E8DFC9] shrink-0 mx-1"></div>
                                {templeCategoryGroups.map(group => (
                                    <React.Fragment key={group.title}>
                                        {group.categories.map(category => (
                                            <button
                                                key={category.name}
                                                onClick={() => handleCategoryClick(category.tag)}
                                                className={`px-4 py-2 text-sm font-medium rounded-full transition-colors shrink-0 flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
                                                    activeCategory === category.tag
                                                        ? 'border border-ds-maroon bg-ds-maroon text-white'
                                                        : 'border border-ds-border bg-white text-ds-text hover:border-[#CDBB8E]'
                                                }`}
                                            >
                                                {category.name}
                                            </button>
                                        ))}
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {loadError && allItems.length === 0 ? (
                    <div role="alert" className="py-16 text-center text-ds-text-muted">
                        <h3 className="mb-2 font-cormorant text-2xl font-semibold text-ds-text">{isOld ? `Couldn't load ${type} right now.` : 'These could not be loaded.'}</h3>
                        <p className="mb-4">Please check your connection and try again.</p>
                        <button
                            type="button"
                            onClick={fetchData}
                            className="btn-primary mx-auto"
                        >
                            Retry
                        </button>
                    </div>
                ) : isLoading && allItems.length === 0 ? (
                    <div className={gridClass}>
                        {[...Array(type === 'events' ? 2 : (type === 'poojas' || type === 'yatras' ? 4 : 3))].map((_, i) => getSkeleton(i))}
                    </div>
                ) : filteredItems.length > 0 ? (
                    <div className={gridClass}>
                        {filteredItems.slice(0, visibleCount).map(item => (
                            <CardAnimator key={item.id}>
                                {renderCard(item)}
                            </CardAnimator>
                        ))}
                    </div>
                ) : (
                    <div className="py-16 text-center text-ds-text-muted">
                        <h3 className="mb-2 font-cormorant text-2xl font-semibold text-ds-text">{isOld ? `No ${type} found.` : 'Nothing matches yet.'}</h3>
                        {searchQuery ? (
                            <p>Your search for "{searchQuery}" did not match any temples in the selected filters.</p>
                        ) : canAdd ? (
                            <p>You can add one using the button above.</p>
                        ) : (
                            <p>No temples match the selected category or region.</p>
                        )}
                    </div>
                )}
                    </>
                )}
            </div>
        </div>
    );
};

/** Pandit card with distance and transport cost info */
const PanditLocationCard = React.memo(({ pandit, t, onBook, userCity }: {
    pandit: Pandit & { distance: number | null; transportCost: number };
    t: I18nContent;
    onBook: (p: Pandit) => void;
    userCity: { name: string; lat: number; lng: number } | null;
}) => {
    const { isOld } = useContentVersion();
    const [expanded, setExpanded] = useState(false);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const availableDays = pandit.availability?.days?.map(d => dayNames[d]).join(', ') || 'All days';
    const hours = pandit.availability?.hours?.[0];
    const timings = hours ? `${hours.start} - ${hours.end}` : 'Flexible';
    const totalCost = pandit.cost + (pandit.transportCost || 0);
    const isOffline = pandit.services.includes('Offline');

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white">
            {/* Header */}
            <div className="bg-[#FAF5ED] p-4 relative border-b border-[#E8DFC9]">
                <div className="flex items-start gap-3">
                    {isOld ? (
                        <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border border-ds-maroon/20 bg-ds-maroon/10 font-cormorant text-lg font-semibold text-ds-maroon" aria-hidden="true">
                            {pandit.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                    ) : (
                        <IconMedallion icon="pandit" size="sm" className="shrink-0" />
                    )}
                    <div className={`flex-1 min-w-0${isOld ? ' pr-12' : ''}`}>
                        <h3 className="truncate font-cormorant text-xl font-semibold text-ds-text">{pandit.name}</h3>
                        <p className="text-xs text-[#6B1717] font-semibold">{pandit.specialization}</p>
                        <p className="text-xs text-[#7A6B58] flex items-center gap-1 mt-0.5">
                            <Icon name="map-pin" className="w-3 h-3 text-[#6B1717]" />
                            {pandit.location}
                        </p>
                    </div>
                </div>
                {/* Old content version: rating and Rural Pandit badges */}
                {isOld && (
                    <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
                        <div className="flex items-center gap-1 rounded-full border border-ds-gold/40 bg-ds-gold/20 px-2 py-0.5 text-xs font-semibold text-ds-gold-ink">
                            <Icon name="star" className="h-3 w-3 text-ds-gold-ink" />
                            {pandit.rating.toFixed(1)}
                        </div>
                        {pandit.isRural && (
                            <div className="rounded-full border border-ds-success/30 bg-ds-success/15 px-2 py-0.5 text-xs font-semibold text-ds-success">
                                Rural Pandit
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Distance & Cost Row */}
            <div className="px-4 py-2.5 bg-[#FFFDF9] border-b border-[#E8DFC9]">
                <div className={`grid ${isOld ? 'grid-cols-3' : 'grid-cols-2'} gap-2 text-center`}>
                    {isOld && (
                        <div>
                            <p className="text-sm font-semibold text-ds-text">{pandit.experience} yr</p>
                            <p className="text-xs text-ds-text-muted">Experience</p>
                        </div>
                    )}
                    <div>
                        {pandit.distance !== null ? (
                            <>
                                <p className="text-sm font-serif font-bold text-[#3B0F0F]">{pandit.distance} km</p>
                                <p className="text-xs text-[#8C7A6B]">Distance</p>
                            </>
                        ) : (
                            <>
                                <p className="text-sm font-bold text-[#8C7A6B]">—</p>
                                <p className="text-xs text-[#8C7A6B]">Select city</p>
                            </>
                        )}
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-ds-text">₹{pandit.cost.toLocaleString('en-IN')}</p>
                        <p className="text-xs text-ds-text-muted">{isOld ? 'Base Dakshina' : 'Dakshina'}</p>
                    </div>
                </div>
            </div>

            {/* Transport Cost (if applicable) */}
            {isOffline && pandit.distance !== null && pandit.transportCost > 0 && (
                <div className="px-4 py-2 bg-[#FAF5ED] border-b border-[#E8DFC9]">
                    <div className="flex justify-between items-center text-xs">
                        <span className="text-[#5D4037] flex items-center gap-1">
                            <Icon name="compass" className="w-3 h-3 text-[#6B1717]" />
                            Transport ({pandit.distance} km)
                        </span>
                        <span className="font-semibold text-ds-text">+ ₹{pandit.transportCost.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs mt-1">
                        <span className="font-semibold text-ds-text">{isOld ? 'Estimated Total' : 'Estimated total'}</span>
                        <span className="font-semibold text-ds-text text-sm">₹{totalCost.toLocaleString('en-IN')}</span>
                    </div>
                </div>
            )}

            {/* Service modes */}
            <div className="px-4 py-2 flex items-center gap-2">
                {pandit.services.map(s => (
                    <span key={s} className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        'bg-ds-parchment text-ds-text border border-ds-border'
                    }`}>
                        {s === 'Online' ? 'Online' : (isOld ? 'In-person' : 'In person')}
                    </span>
                ))}
            </div>

            {/* Expandable poojas */}
            <div className="px-4 py-2 flex-grow">
                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center justify-between w-full text-xs font-serif font-semibold text-[#3B0F0F] hover:text-[#6B1717] transition-colors"
                >
                    <span>{isOld ? `Poojas (${pandit.specialties.length})` : pluralize(pandit.specialties.length, 'pooja')}</span>
                    <Icon name="chevron-left" className={`w-3 h-3 transition-transform ${expanded ? 'rotate-90' : '-rotate-90'}`} />
                </button>
                {expanded && (
                    <div className="mt-2 space-y-1">
                        {pandit.specialties.map((s, i) => (
                            <div key={i} className="flex items-center gap-1.5 text-xs text-[#5D4037]">
                                <Icon name="om" className="w-2.5 h-2.5 text-ds-gold-ink flex-shrink-0" />
                                <span>{s}</span>
                            </div>
                        ))}
                        <div className="mt-2 pt-2 border-t border-[#E8DFC9] text-xs text-[#7A6B58] space-y-0.5">
                            <p className="flex items-center gap-1">
                                <Icon name="calendar" className="w-2.5 h-2.5 text-[#6B1717]" />
                                {availableDays}
                            </p>
                            <p className="flex items-center gap-1">
                                <Icon name="clock" className="w-2.5 h-2.5 text-[#6B1717]" />
                                {timings}
                            </p>
                        </div>
                    </div>
                )}
            </div>

            {/* Book button */}
            <div className="p-4 pt-2 mt-auto">
                <button
                    onClick={() => onBook(pandit)}
                    className="btn-primary w-full"
                >
                    {t.bookPandit}
                </button>
            </div>
        </div>
    );
});

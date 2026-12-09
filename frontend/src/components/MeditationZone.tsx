import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import { I18nContent } from '../types';
import { useToast } from '../contexts/ToastContext';
import { MeditationAudioEngine } from '../utils/meditationAudio';
import { pluralize } from '../utils/pluralize';
import { SacredIcon, IconMedallion, SectionHeading, Badge, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';
import { FloatingLotus, BreathingOrb } from './ChakraVisualizer';

// --- Types ---
interface MeditationTrack {
    id: number;
    title: string;
    /** Original title (Old / New content comparison). */
    title_old?: string;
    artist: string;
    /** Original artist line (Old / New content comparison). */
    artist_old?: string;
    description?: string;
    deity: string;
    category: string;
    purpose: string[];
    duration: string;
    imageUrl: string;
    audioUrl: string;
    isFeatured: boolean;
    timeOfDay: string;
}

type MeditationPurpose = 'anxiety-relief' | 'deep-sleep' | 'morning-energy' | 'focus' | 'stress-relief' | 'inner-peace' | 'heart-healing' | 'positive-energy';
type Section = 'home' | 'day' | 'deity' | 'purpose' | 'festival' | 'player' | 'timer' | 'personal';

interface DayWise {
    day: string;
    deity: string;
    icon: SacredIconName;
    /** Original theme line (Old content). */
    themeOld: string;
}

interface FestivalPlaylist {
    id: string;
    name: string;
    /** Original name (Old content). */
    nameOld: string;
    icon: SacredIconName;
    tracks: number[];
}

// --- Data ---
/** Monday first, as in the Indian week used by most panchangs. */
const DAY_WISE_DATA: DayWise[] = [
    { day: 'Monday', deity: 'Shiva', icon: 'trishul', themeOld: 'Trident & Moon' },
    { day: 'Tuesday', deity: 'Hanuman', icon: 'gada', themeOld: 'Mace & Fire' },
    { day: 'Wednesday', deity: 'Ganesha', icon: 'ganesha', themeOld: 'Modak & Lotus' },
    { day: 'Thursday', deity: 'Vishnu', icon: 'shankha', themeOld: 'Chakra & Gold' },
    { day: 'Friday', deity: 'Lakshmi', icon: 'kamal', themeOld: 'Lotus & Pink' },
    { day: 'Saturday', deity: 'Shani', icon: 'shani', themeOld: 'Dark & Deep' },
    { day: 'Sunday', deity: 'Surya', icon: 'sun', themeOld: 'Golden Sun' },
];

const PURPOSE_DATA: { id: MeditationPurpose; label: string; icon: SacredIconName; desc: string; labelOld: string; descOld: string }[] = [
    { id: 'anxiety-relief', label: 'Anxiety relief', icon: 'shanti', desc: 'Settle a restless mind', labelOld: 'Anxiety Relief', descOld: 'Calm your mind' },
    { id: 'deep-sleep', label: 'Deep sleep', icon: 'moon-sleep', desc: 'Wind down before bed', labelOld: 'Deep Sleep', descOld: 'Restful night' },
    { id: 'morning-energy', label: 'Morning energy', icon: 'sunrise', desc: 'Begin the day with intent', labelOld: 'Morning Energy', descOld: 'Energize your day' },
    { id: 'focus', label: 'Study and focus', icon: 'focus', desc: 'Steady attention for work', labelOld: 'Study / Focus', descOld: 'Sharpen concentration' },
    { id: 'stress-relief', label: 'Stress relief', icon: 'pranayama', desc: 'Slow the breath, release tension', labelOld: 'Stress Relief', descOld: 'Release tension' },
    { id: 'inner-peace', label: 'Inner peace', icon: 'meditation', desc: 'Sit quietly with a mantra', labelOld: 'Inner Peace', descOld: 'Find serenity' },
    { id: 'heart-healing', label: 'Emotional balance', icon: 'heart-lotus', desc: 'Steadiness through hard days', labelOld: 'Heart Healing', descOld: 'Emotional balance' },
    { id: 'positive-energy', label: 'Uplift', icon: 'diya', desc: 'Devotional chants to lift the mood', labelOld: 'Positive Energy', descOld: 'Uplift your spirit' },
];

const DEITY_DATA: { deity: string; label: string; icon: SacredIconName; desc: string; labelOld?: string }[] = [
    { deity: 'Shiva', label: 'Shiva', icon: 'trishul', desc: 'Panchakshari, Rudram, Mahamrityunjaya', labelOld: 'Shiva Meditation' },
    { deity: 'Krishna', label: 'Krishna', icon: 'flute', desc: 'Maha mantra and night dhyana', labelOld: 'Krishna Bhajans' },
    { deity: 'Rama', label: 'Rama', icon: 'bow-arrow', desc: 'Sri Ram Jai Ram dhun', labelOld: 'Ram Bhakti Music' },
    { deity: 'Durga', label: 'Durga', icon: 'trident-lotus', desc: 'Devi stuti from the Devi Mahatmya', labelOld: 'Shakti Mantras' },
    { deity: 'Ganesha', label: 'Ganesha', icon: 'ganesha', desc: 'Ganapati Atharvashirsha', labelOld: 'Ganesha Meditation' },
    { deity: 'Vishnu', label: 'Narayana', icon: 'shankha', desc: 'Vishnu Sahasranama', labelOld: 'Narayana Chants' },
    { deity: 'Hanuman', label: 'Hanuman', icon: 'gada', desc: 'Hanuman Chalisa', labelOld: 'Hanuman Meditation' },
    { deity: 'Lakshmi', label: 'Lakshmi', icon: 'kamal', desc: 'Mahalakshmi mantra', labelOld: 'Prosperity Meditation' },
    { deity: 'Surya', label: 'Surya', icon: 'sun', desc: 'Gayatri and Aditya Hridayam', labelOld: 'Surya Energy' },
    { deity: 'Saraswati', label: 'Saraswati', icon: 'veena', desc: 'A calm sitting for students', labelOld: 'Saraswati Wisdom' },
    { deity: 'Shani', label: 'Shani', icon: 'shani', desc: 'Shani mantra for Saturdays', labelOld: 'Shani Shanti' },
    { deity: 'Universal', label: 'Om and ambient', icon: 'nada', desc: 'Omkara, silence and breath', labelOld: 'Cosmic & Ambient' },
];

const FESTIVAL_PLAYLISTS: FestivalPlaylist[] = [
    { id: 'shivaratri', name: 'Maha Shivaratri', nameOld: 'Maha Shivratri', icon: 'shivling', tracks: [1, 4, 7, 18] },
    { id: 'diwali', name: 'Diwali', nameOld: 'Diwali Bhajans', icon: 'diya', tracks: [12, 11, 15] },
    { id: 'navaratri', name: 'Navaratri', nameOld: 'Navratri Devi Chants', icon: 'kalash', tracks: [9, 12, 16] },
    { id: 'janmashtami', name: 'Janmashtami', nameOld: 'Krishna Janmashtami', icon: 'peacock-feather', tracks: [2, 8] },
    { id: 'ramnavami', name: 'Rama Navami', nameOld: 'Ram Navami', icon: 'bow-arrow', tracks: [15, 5] },
    { id: 'ganesh', name: 'Ganesh Chaturthi', nameOld: 'Ganesh Chaturthi', icon: 'modak', tracks: [10] },
];

const AMBIENT_SOUNDS: { id: string; label: string; icon: SacredIconName; labelOld: string }[] = [
    { id: 'bells', label: 'Temple bells', icon: 'bell', labelOld: 'Temple Bells' },
    { id: 'river', label: 'River', icon: 'river', labelOld: 'River Flow' },
    { id: 'wind', label: 'Mountain wind', icon: 'mountain', labelOld: 'Mountain Wind' },
    { id: 'om', label: 'Om', icon: 'om', labelOld: 'Om Vibration' },
    { id: 'rain', label: 'Rain', icon: 'sprout', labelOld: 'Sacred Rain' },
    { id: 'birds', label: 'Birdsong', icon: 'shanti', labelOld: 'Forest Birds' },
];

const CATEGORY_LABEL: Record<string, string> = {
    mantra: 'Mantra',
    bhajan: 'Bhajan',
    'chant-loop': 'Chant',
    instrumental: 'Drone',
    guided: 'Breath practice',
};

const TIMER_OPTIONS = [5, 10, 20, 30, 60];

const TIMER_MODES: { id: 'silent' | 'bell' | 'mantra'; label: string; desc: string; icon: SacredIconName; labelOld: string }[] = [
    { id: 'silent', label: 'Silent', desc: 'No sound until the closing bowl', icon: 'meditation', labelOld: 'Silent Meditation' },
    { id: 'bell', label: 'Bowl at start and end', desc: 'A singing bowl opens and closes the sitting', icon: 'bell', labelOld: 'Temple Bell Start / End' },
    { id: 'mantra', label: 'With a drone', desc: 'A soft drone plays throughout', icon: 'om', labelOld: 'Background Om Mantra' },
];

// --- Helpers ---
const FOCUS_RING = 'ignore-theme-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2 focus-visible:ring-offset-ds-parchment';
const CARD_SHADOW = 'shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]';
const CARD = `rounded-2xl border border-ds-border bg-white ${CARD_SHADOW}`;
const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-ds-maroon hover:bg-[#801C1C] text-ds-ivory text-sm font-semibold transition-colors cursor-pointer ${FOCUS_RING}`;
const BTN_SECONDARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-ds-parchment text-ds-maroon border border-ds-border hover:border-[#D9C48E] text-sm font-semibold transition-colors cursor-pointer ${FOCUS_RING}`;
const EYEBROW = 'text-xs font-semibold uppercase tracking-[0.2em] text-ds-gold-ink';

/** Local calendar date as YYYY-MM-DD (not UTC, so early-morning sessions count for the right day). */
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const durationToSeconds = (duration: string) => {
    const [m, s] = duration.split(':').map(n => parseInt(n, 10) || 0);
    return m * 60 + s;
};

const formatClock = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
};

const minutesLabel = (duration: string) => `${Math.round(durationToSeconds(duration) / 60)} min`;

// --- Shared card: every deity, purpose, weekday and festival tile uses this ---
interface PracticeCardProps {
    icon: SacredIconName;
    title: string;
    description?: string;
    meta?: string;
    onClick: () => void;
    active?: boolean;
    activeLabel?: string;
    compact?: boolean;
}

const PracticeCard = ({ icon, title, description, meta, onClick, active = false, activeLabel, compact = false }: PracticeCardProps) => (
    <button
        type="button"
        onClick={onClick}
        aria-current={active ? 'date' : undefined}
        className={`group relative flex h-full w-full flex-col items-center text-center rounded-2xl border bg-white ${CARD_SHADOW} transition-[border-color,box-shadow] duration-200 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_16px_32px_-18px_rgba(66,43,28,0.28)] cursor-pointer ${compact ? 'px-3 py-4 gap-2' : 'px-4 py-6 gap-3'} ${active ? 'border-ds-maroon ring-1 ring-ds-maroon' : 'border-ds-border'} ${FOCUS_RING}`}
    >
        {active && activeLabel ? (
            <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-ds-maroon px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ds-ivory">
                {activeLabel}
            </span>
        ) : null}
        <IconMedallion icon={icon} size={compact ? 'sm' : 'md'} tone="gold" />
        <span className={`font-cormorant font-semibold leading-tight text-ds-text ${compact ? 'text-lg' : 'text-xl'}`}>{title}</span>
        {description ? <span className="text-[13px] leading-snug text-ds-text-muted">{description}</span> : null}
        {meta ? <span className={`mt-auto pt-1 text-xs font-semibold text-ds-gold-ink ${compact ? '' : 'tracking-wide'}`}>{meta}</span> : null}
    </button>
);

/** Section label for the home view: an eyebrow-sized heading with a short description. */
const SectionLabel = ({ id, title, description, action }: { id: string; title: string; description?: string; action?: React.ReactNode }) => (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
            <h2 id={id} className="font-cormorant text-2xl sm:text-3xl font-semibold text-ds-text leading-tight">{title}</h2>
            {description ? <p className="mt-1 text-sm text-ds-text-muted">{description}</p> : null}
        </div>
        {action}
    </div>
);

// --- Main Component ---
interface MeditationZoneProps {
    t: I18nContent;
}

export const MeditationZone = ({ t: _t }: MeditationZoneProps) => {
    const { addToast } = useToast();
    const reduceMotion = useReducedMotion();
    // Old / New content comparison: Old restores the original copy and features in the new visual style
    const { isOld } = useContentVersion();
    const trackTitle = (tr: MeditationTrack) => (isOld ? tr.title_old || tr.title : tr.title);
    const trackSubtitle = (tr: MeditationTrack) => (isOld ? tr.artist_old || tr.artist : tr.description);
    const categoryLabel = (cat: string) => (isOld ? cat.replace('-', ' ') : CATEGORY_LABEL[cat] || cat);

    // State
    const [tracks, setTracks] = useState<MeditationTrack[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState(false);
    const [activeSection, setActiveSection] = useState<Section>('home');
    const [currentTrack, setCurrentTrack] = useState<MeditationTrack | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [selectedDay, setSelectedDay] = useState<DayWise | null>(null);
    const [selectedDeity, setSelectedDeity] = useState<string | null>(null);
    const [selectedPurpose, setSelectedPurpose] = useState<MeditationPurpose | null>(null);
    const [selectedFestival, setSelectedFestival] = useState<FestivalPlaylist | null>(null);
    const [favorites, setFavorites] = useState<number[]>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-favorites');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [meditationHistory, setMeditationHistory] = useState<{ trackId: number; date: string; minutes: number }[]>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-history');
            return saved ? JSON.parse(saved) : [];
        } catch { return []; }
    });
    const [dailyStreak, setDailyStreak] = useState<{ count: number; lastDate: string }>(() => {
        try {
            const saved = localStorage.getItem('dharma-meditation-streak');
            return saved ? JSON.parse(saved) : { count: 0, lastDate: '' };
        } catch { return { count: 0, lastDate: '' }; }
    });

    // Timer State
    const [timerMinutes, setTimerMinutes] = useState(10);
    const [timerActive, setTimerActive] = useState(false);
    const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
    const [timerMode, setTimerMode] = useState<'silent' | 'bell' | 'mantra'>('bell');

    // Ambient Mix
    const [activeAmbients, setActiveAmbients] = useState<string[]>([]);

    // Player: seconds listened in the current session
    const [elapsed, setElapsed] = useState(0);
    const loggedSecondsRef = useRef(0);
    const scrollRef = useRef<HTMLDivElement>(null);

    // Audio engine
    const audioEngineRef = useRef<MeditationAudioEngine | null>(null);

    // Search
    const [searchQuery, setSearchQuery] = useState('');
    const [showAllTracks, setShowAllTracks] = useState(false);

    useEffect(() => {
        audioEngineRef.current = new MeditationAudioEngine();
        return () => {
            audioEngineRef.current?.destroy();
            audioEngineRef.current = null;
        };
    }, []);

    useEffect(() => {
        fetch('/data/meditation.json')
            .then(r => {
                if (!r.ok) throw new Error(String(r.status));
                return r.json();
            })
            .then(data => {
                setTracks(data);
                setIsLoading(false);
            })
            .catch(() => {
                setLoadError(true);
                setIsLoading(false);
            });
    }, []);

    useEffect(() => {
        localStorage.setItem('dharma-meditation-favorites', JSON.stringify(favorites));
    }, [favorites]);

    useEffect(() => {
        localStorage.setItem('dharma-meditation-history', JSON.stringify(meditationHistory));
    }, [meditationHistory]);

    useEffect(() => {
        localStorage.setItem('dharma-meditation-streak', JSON.stringify(dailyStreak));
    }, [dailyStreak]);

    const logMeditationSession = useCallback((minutes: number, trackId?: number) => {
        if (minutes < 1) return;
        const today = localDate();
        setMeditationHistory(prev => [...prev, { trackId: trackId ?? currentTrack?.id ?? 0, date: today, minutes }]);
        setDailyStreak(prev => {
            if (prev.lastDate === today) return prev;
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const newCount = prev.lastDate === localDate(yesterday) ? prev.count + 1 : 1;
            return { count: newCount, lastDate: today };
        });
    }, [currentTrack]);

    /** Records the listened minutes of the current track that have not been logged yet. */
    const flushListening = useCallback(() => {
        const unlogged = elapsed - loggedSecondsRef.current;
        if (currentTrack && unlogged >= 60) {
            logMeditationSession(Math.floor(unlogged / 60), currentTrack.id);
            loggedSecondsRef.current = elapsed;
        }
    }, [elapsed, currentTrack, logMeditationSession]);

    // Timer countdown
    useEffect(() => {
        if (!timerActive || timerSecondsLeft <= 0) return;
        const interval = setInterval(() => {
            setTimerSecondsLeft(prev => {
                if (prev <= 1) {
                    setTimerActive(false);
                    setIsPlaying(false);
                    audioEngineRef.current?.playSingingBowl();
                    addToast(isOld ? 'Meditation timer complete. Namaste!' : 'Meditation complete.', 'success');
                    logMeditationSession(timerMinutes);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [timerActive, timerSecondsLeft, timerMinutes, addToast, logMeditationSession, isOld]);

    // Drone playback
    useEffect(() => {
        const engine = audioEngineRef.current;
        if (isPlaying && currentTrack) {
            engine?.playTrackDrone(currentTrack.deity, currentTrack.purpose);
        } else {
            engine?.stopTrackDrone();
        }
    }, [isPlaying, currentTrack]);

    // Elapsed time while playing; stops at the suggested length
    useEffect(() => {
        if (!isPlaying || !currentTrack) return;
        const total = durationToSeconds(currentTrack.duration);
        const interval = setInterval(() => {
            setElapsed(prev => {
                if (prev + 1 >= total) {
                    setIsPlaying(false);
                    audioEngineRef.current?.playSingingBowl();
                    return total;
                }
                return prev + 1;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, [isPlaying, currentTrack]);

    const toggleFavorite = useCallback((id: number) => {
        setFavorites(prev => {
            if (prev.includes(id)) {
                addToast(isOld ? 'Removed from favorites.' : 'Removed from saved tracks.', 'info');
                return prev.filter(f => f !== id);
            }
            addToast(isOld ? 'Added to favorites!' : 'Saved to your tracks.', 'success');
            return [...prev, id];
        });
    }, [addToast, isOld]);

    const toggleAmbient = useCallback((id: string) => {
        audioEngineRef.current?.toggleAmbient(id);
        setActiveAmbients(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
    }, []);

    const goTo = useCallback((section: Section) => {
        setActiveSection(section);
        scrollRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }, [reduceMotion]);

    const playTrack = useCallback((track: MeditationTrack) => {
        flushListening();
        setCurrentTrack(track);
        setElapsed(0);
        loggedSecondsRef.current = 0;
        setIsPlaying(true);
        goTo('player');
    }, [flushListening, goTo]);

    const togglePlay = useCallback(() => {
        if (isPlaying) flushListening();
        if (!isPlaying && currentTrack && elapsed >= durationToSeconds(currentTrack.duration)) {
            setElapsed(0);
            loggedSecondsRef.current = 0;
        }
        setIsPlaying(p => !p);
    }, [isPlaying, flushListening, currentTrack, elapsed]);

    const stepTrack = useCallback((direction: 1 | -1) => {
        if (!currentTrack || tracks.length === 0) return;
        const i = tracks.findIndex(tr => tr.id === currentTrack.id);
        const next = (i + direction + tracks.length) % tracks.length;
        playTrack(tracks[next]);
    }, [currentTrack, tracks, playTrack]);

    const isMorning = new Date().getHours() < 12;
    const recommendation = useMemo((): MeditationTrack | null => {
        const timeOfDay = isMorning ? 'morning' : 'night';
        return tracks.find(tr => tr.timeOfDay === timeOfDay && tr.isFeatured) || tracks.find(tr => tr.isFeatured) || null;
    }, [tracks, isMorning]);

    const tracksForDeity = useCallback((deity: string) => tracks.filter(tr => tr.deity === deity), [tracks]);
    const filteredTracksByDeity = useMemo(() => (selectedDeity ? tracksForDeity(selectedDeity) : []), [tracksForDeity, selectedDeity]);
    const filteredTracksByPurpose = useMemo(() => tracks.filter(tr => selectedPurpose && tr.purpose.includes(selectedPurpose)), [tracks, selectedPurpose]);
    const tracksForDay = useCallback((day: DayWise) => tracks.filter(tr => tr.deity === day.deity || tr.deity === 'Universal'), [tracks]);
    const filteredTracksByFestival = useMemo(() => {
        if (!selectedFestival) return [];
        return selectedFestival.tracks.map(id => tracks.find(tr => tr.id === id)).filter((tr): tr is MeditationTrack => Boolean(tr));
    }, [tracks, selectedFestival]);
    const favoriteTracks = useMemo(() => tracks.filter(tr => favorites.includes(tr.id)), [tracks, favorites]);

    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return [];
        return tracks.filter(tr =>
            tr.title.toLowerCase().includes(q) ||
            (isOld && ((tr.title_old || '').toLowerCase().includes(q) || (tr.artist_old || '').toLowerCase().includes(q) || tr.category.toLowerCase().includes(q))) ||
            tr.deity.toLowerCase().includes(q) ||
            (tr.description || '').toLowerCase().includes(q) ||
            (CATEGORY_LABEL[tr.category] || tr.category).toLowerCase().includes(q)
        );
    }, [tracks, searchQuery, isOld]);

    const totalMeditationMinutes = useMemo(() => meditationHistory.reduce((sum, h) => sum + h.minutes, 0), [meditationHistory]);

    const todayIndex = new Date().getDay();
    const todayDayWise = DAY_WISE_DATA[todayIndex === 0 ? 6 : todayIndex - 1];

    // --- Track card (grid) ---
    const renderTrackCard = (track: MeditationTrack) => {
        const saved = favorites.includes(track.id);
        return (
            <article className={`${CARD} group relative flex h-full flex-col overflow-hidden transition-[border-color,box-shadow] duration-200 hover:border-[#D9C48E]`}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-ds-parchment">
                    <img src={track.imageUrl} alt="" className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                    <p className={EYEBROW}>{categoryLabel(track.category)}</p>
                    <h3 className="font-cormorant text-xl font-semibold leading-snug text-ds-text">
                        <button type="button" onClick={() => playTrack(track)} className={`text-left after:absolute after:inset-0 after:content-[''] cursor-pointer rounded ${FOCUS_RING}`}>
                            {trackTitle(track)}
                        </button>
                    </h3>
                    {trackSubtitle(track) ? <p className="text-sm leading-relaxed text-ds-text-muted line-clamp-2">{trackSubtitle(track)}</p> : null}
                    <div className="mt-auto flex items-center justify-between pt-3">
                        <span className="text-xs font-semibold text-ds-gold-ink">{minutesLabel(track.duration)}</span>
                        <div className="relative z-10 flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => toggleFavorite(track.id)}
                                aria-pressed={saved}
                                aria-label={saved ? `Remove ${trackTitle(track)} from saved tracks` : `Save ${trackTitle(track)}`}
                                className={`flex h-10 w-10 items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}
                            >
                                <Icon name={saved ? 'heart-filled' : 'heart'} className="h-4 w-4" />
                            </button>
                            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ds-maroon text-ds-ivory" aria-hidden="true">
                                <Icon name="play" className="ml-0.5 h-4 w-4" />
                            </span>
                        </div>
                    </div>
                </div>
            </article>
        );
    };

    // --- Track row (lists) ---
    const renderTrackRow = (track: MeditationTrack) => {
        const saved = favorites.includes(track.id);
        return (
            <li key={track.id} className={`${CARD} relative flex items-center gap-4 p-3 pr-4 transition-colors hover:border-[#D9C48E]`}>
                <img src={track.imageUrl} alt="" className="h-14 w-14 flex-shrink-0 rounded-xl object-cover bg-ds-parchment" loading="lazy" />
                <div className="min-w-0 flex-1">
                    <button type="button" onClick={() => playTrack(track)} className={`block max-w-full truncate text-left font-cormorant text-lg font-semibold text-ds-text after:absolute after:inset-0 after:content-[''] cursor-pointer rounded ${FOCUS_RING}`}>
                        {trackTitle(track)}
                    </button>
                    <p className="truncate text-xs text-ds-text-muted">{isOld ? `${track.artist_old || track.artist} · ${track.duration}` : `${CATEGORY_LABEL[track.category] || track.category} · ${minutesLabel(track.duration)}`}</p>
                </div>
                <div className="relative z-10 flex flex-shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={() => toggleFavorite(track.id)}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${trackTitle(track)} from saved tracks` : `Save ${trackTitle(track)}`}
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}
                    >
                        <Icon name={saved ? 'heart-filled' : 'heart'} className="h-4 w-4" />
                    </button>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-ds-border bg-ds-parchment text-ds-maroon" aria-hidden="true">
                        <Icon name="play" className="ml-0.5 h-3.5 w-3.5" />
                    </span>
                </div>
            </li>
        );
    };

    const renderBackButton = (label = 'Back to Meditation Zone') => (
        <button type="button" onClick={() => goTo('home')} className={`inline-flex items-center gap-2 min-h-[44px] rounded-full px-1 text-sm font-semibold text-ds-maroon hover:underline underline-offset-4 cursor-pointer ${FOCUS_RING}`}>
            <Icon name="arrow-left" className="h-4 w-4" /> {label}
        </button>
    );

    const renderSubviewHeader = (title: string, icon?: SacredIconName, subtitle?: string) => (
        <div className="mb-8">
            {renderBackButton()}
            <div className="mt-4 flex items-center gap-4">
                {icon ? <IconMedallion icon={icon} size="md" /> : null}
                <div>
                    <h1 className="font-cormorant text-3xl sm:text-4xl font-semibold leading-tight text-ds-text">{title}</h1>
                    {subtitle ? <p className="mt-1 text-sm text-ds-text-muted">{subtitle}</p> : null}
                </div>
            </div>
        </div>
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-ds-parchment flex flex-col items-center justify-center gap-4" role="status">
                {isOld ? (
                    <motion.div animate={reduceMotion ? undefined : { rotate: 360 }} transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}>
                        <IconMedallion icon="kamal" size="lg" />
                    </motion.div>
                ) : (
                    <IconMedallion icon="meditation" size="lg" />
                )}
                <p className="text-sm text-ds-text-muted">{isOld ? 'Loading Divine Melodies...' : 'Loading tracks'}</p>
            </div>
        );
    }

    if (loadError) {
        return (
            <div className="min-h-screen bg-ds-parchment flex items-center justify-center px-4">
                <div className={`${CARD} max-w-md p-8 text-center`}>
                    <IconMedallion icon="meditation" size="md" className="mx-auto" />
                    <h1 className="mt-4 font-cormorant text-2xl font-semibold text-ds-text">The track list could not be loaded</h1>
                    <p className="mt-2 text-sm text-ds-text-muted">Check your connection and try again. The meditation timer works offline.</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-3">
                        <button type="button" onClick={() => window.location.reload()} className={BTN_PRIMARY}>Try again</button>
                        <button type="button" onClick={() => { setLoadError(false); setActiveSection('timer'); }} className={BTN_SECONDARY}>Open the timer</button>
                    </div>
                </div>
            </div>
        );
    }

    // --- Player ---
    const renderPlayer = () => {
        if (!currentTrack) return null;
        const total = durationToSeconds(currentTrack.duration);
        const progress = total > 0 ? Math.min(elapsed / total, 1) : 0;
        const saved = favorites.includes(currentTrack.id);
        const deityLabel = DEITY_DATA.find(d => d.deity === currentTrack.deity)?.label ?? currentTrack.deity;
        const deityIcon = DEITY_DATA.find(d => d.deity === currentTrack.deity)?.icon ?? 'om';
        return (
            <motion.section key="player" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} aria-labelledby="player-title" className="px-4 py-8 sm:px-6 md:py-12">
                {renderBackButton()}
                <div className={`${CARD} mt-4 grid grid-cols-1 gap-8 p-6 sm:p-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10 md:p-10`}>
                    {/* Framed image: still, with a slow gold ring that breathes while playing */}
                    {isOld ? (
                        <div className="relative mx-auto flex w-full max-w-[320px] items-center justify-center self-center">
                            {/* Restored: the deity image turns slowly while the track plays */}
                            <motion.div
                                className="aspect-square w-full overflow-hidden rounded-full border-4 border-ds-gold/60 bg-ds-parchment shadow-[0_0_50px_rgba(231,192,86,0.35)]"
                                animate={isPlaying && !reduceMotion ? { rotate: 360 } : { rotate: 0 }}
                                transition={isPlaying && !reduceMotion ? { duration: 35, repeat: Infinity, ease: 'linear' } : { duration: 0.6 }}
                            >
                                <img src={currentTrack.imageUrl} alt={`${deityLabel}: ${trackTitle(currentTrack)}`} className="h-full w-full object-cover" />
                            </motion.div>
                        </div>
                    ) : (
                    <div className="relative mx-auto w-full max-w-[320px] self-center">
                        <span
                            aria-hidden="true"
                            className={`pointer-events-none absolute -inset-2 rounded-[1.4rem] border border-ds-gold/70 ${isPlaying ? 'motion-safe:animate-[ds-breathe_8s_ease-in-out_infinite]' : 'opacity-60'}`}
                        />
                        <div className="relative aspect-square overflow-hidden rounded-2xl border border-ds-border bg-ds-parchment">
                            <img src={currentTrack.imageUrl} alt={`${deityLabel}: ${currentTrack.title}`} className="h-full w-full object-cover" />
                        </div>
                    </div>
                    )}

                    <div className="flex min-w-0 flex-col">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="gold" icon={deityIcon}>{deityLabel}</Badge>
                            <Badge>{categoryLabel(currentTrack.category)}</Badge>
                        </div>
                        <h1 id="player-title" className="mt-4 font-cormorant text-3xl sm:text-4xl font-semibold leading-tight text-ds-text">{trackTitle(currentTrack)}</h1>
                        {isOld ? <p className="mt-2 text-sm font-semibold text-ds-gold-ink">{currentTrack.artist_old || currentTrack.artist}</p> : null}
                        {currentTrack.description && !isOld ? <p className="mt-3 leading-relaxed text-ds-text-muted">{currentTrack.description}</p> : null}

                        {/* Progress */}
                        <div className="mt-8">
                            <div
                                className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1E8D6]"
                                role="progressbar"
                                aria-label="Session progress"
                                aria-valuemin={0}
                                aria-valuemax={total}
                                aria-valuenow={elapsed}
                                aria-valuetext={`${formatClock(elapsed)} of ${formatClock(total)}`}
                            >
                                <div className="h-full rounded-full bg-ds-maroon transition-[width] duration-1000 ease-linear" style={{ width: `${progress * 100}%` }} />
                            </div>
                            <div className="mt-2 flex justify-between text-xs tabular-nums text-ds-text-muted">
                                <span>{formatClock(elapsed)}</span>
                                <span>{formatClock(total)}</span>
                            </div>
                        </div>

                        {/* Controls */}
                        <div className="mt-6 flex items-center justify-center gap-4 sm:justify-start">
                            <button type="button" onClick={() => stepTrack(-1)} aria-label="Previous track" className={`flex h-11 w-11 items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}>
                                <Icon name="chevron-left" className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={togglePlay}
                                aria-label={isPlaying ? 'Pause' : 'Play'}
                                className={`flex h-16 w-16 items-center justify-center rounded-full bg-ds-maroon text-ds-ivory hover:bg-[#801C1C] cursor-pointer ${FOCUS_RING}`}
                            >
                                <Icon name={isPlaying ? 'pause' : 'play'} className={`h-7 w-7 ${!isPlaying ? 'ml-1' : ''}`} />
                            </button>
                            <button type="button" onClick={() => stepTrack(1)} aria-label="Next track" className={`flex h-11 w-11 items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}>
                                <Icon name="chevron-right" className="h-5 w-5" />
                            </button>
                            <span className="mx-1 h-8 w-px bg-ds-border" aria-hidden="true" />
                            <button
                                type="button"
                                onClick={() => toggleFavorite(currentTrack.id)}
                                aria-pressed={saved}
                                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}
                            >
                                <Icon name={saved ? 'heart-filled' : 'heart'} className="h-4 w-4" /> {saved ? 'Saved' : 'Save'}
                            </button>
                            {isOld ? (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!timerActive) {
                                            setTimerSecondsLeft(timerMinutes * 60);
                                            setTimerActive(true);
                                            addToast(`Timer set for ${timerMinutes} minutes.`, 'success');
                                        } else {
                                            setTimerActive(false);
                                            addToast('Timer stopped.', 'info');
                                        }
                                    }}
                                    aria-pressed={timerActive}
                                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 text-sm font-semibold text-ds-maroon hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}
                                >
                                    <Icon name="clock" className="h-4 w-4" /> <span className="tabular-nums">{timerActive ? formatClock(timerSecondsLeft) : 'Timer'}</span>
                                </button>
                            ) : null}
                        </div>

                        {/* Ambient layers */}
                        <div className="mt-8 border-t border-ds-border pt-6">
                            <p className={EYEBROW}>{isOld ? 'Sacred Ambient Mix' : 'Ambient layers'}</p>
                            {isOld ? null : <p className="mt-1 text-sm text-ds-text-muted">Add a soft background sound. Each one plays until you turn it off.</p>}
                            <div className="mt-3 flex flex-wrap gap-2">
                                {AMBIENT_SOUNDS.map(amb => {
                                    const on = activeAmbients.includes(amb.id);
                                    return (
                                        <button
                                            key={amb.id}
                                            type="button"
                                            onClick={() => toggleAmbient(amb.id)}
                                            aria-pressed={on}
                                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors cursor-pointer ${on ? 'border-ds-maroon bg-ds-maroon text-ds-ivory' : 'border-ds-border bg-white text-ds-text hover:border-[#D9C48E]'} ${FOCUS_RING}`}
                                        >
                                            <SacredIcon name={amb.icon} size={16} /> {isOld ? amb.labelOld : amb.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-ds-text-muted">
                            <SacredIcon name="nada" size={16} className="mt-0.5 shrink-0 text-ds-gold-ink" />
                            <span>The sound is a gentle drone generated on your device, not a recording. Recite the mantra softly along with it, or simply listen. Use headphones at a low volume.</span>
                        </p>
                    </div>
                </div>
            </motion.section>
        );
    };

    // --- Timer ---
    const renderTimer = () => {
        const total = timerMinutes * 60;
        const remaining = timerActive ? timerSecondsLeft : total;
        const R = 108;
        const circ = 2 * Math.PI * R;
        const fraction = timerActive ? timerSecondsLeft / total : 1;
        return (
            <motion.section key="timer" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="px-4 py-8 sm:px-6 md:py-12">
                {isOld ? renderSubviewHeader("Meditation Timer", "hourglass-muhurat") : renderSubviewHeader("Meditation timer", "hourglass-muhurat", "Choose a length, sit comfortably and close your eyes.")}
                <div className={`${CARD} mx-auto max-w-md p-6 sm:p-8`}>
                    <div className="relative mx-auto my-2 h-60 w-60">
                        <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                            <circle cx="120" cy="120" r={R} fill="none" stroke="#F1E8D6" strokeWidth="6" />
                            <circle
                                cx="120" cy="120" r={R} fill="none" stroke="#6B1717" strokeWidth="6" strokeLinecap="round"
                                strokeDasharray={circ}
                                strokeDashoffset={circ * (1 - fraction)}
                                style={{ transition: reduceMotion ? 'none' : 'stroke-dashoffset 1s linear' }}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center" role="timer" aria-live="off">
                            <p className="font-cormorant text-6xl font-semibold tabular-nums text-ds-text">{formatClock(remaining)}</p>
                            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-ds-text-muted">{timerActive ? 'remaining' : 'minutes'}</p>
                        </div>
                    </div>

                    {!timerActive && (
                        <>
                            <fieldset className="mt-6">
                                <legend className={`${EYEBROW} mb-3`}>Length</legend>
                                <div className="grid grid-cols-5 gap-2">
                                    {TIMER_OPTIONS.map(min => (
                                        <button
                                            key={min}
                                            type="button"
                                            onClick={() => setTimerMinutes(min)}
                                            aria-pressed={timerMinutes === min}
                                            aria-label={`${min} minutes`}
                                            className={`min-h-[48px] rounded-xl text-sm font-semibold transition-colors cursor-pointer ${timerMinutes === min ? 'bg-ds-maroon text-ds-ivory' : 'border border-ds-border bg-ds-parchment text-ds-text hover:border-[#D9C48E]'} ${FOCUS_RING}`}
                                        >
                                            {min} min
                                        </button>
                                    ))}
                                </div>
                            </fieldset>

                            <fieldset className="mt-6">
                                <legend className={`${EYEBROW} mb-3`}>{isOld ? 'Session Mode' : 'Sound'}</legend>
                                <div className="space-y-2" role="radiogroup" aria-label="Sound">
                                    {TIMER_MODES.map(mode => {
                                        const checked = timerMode === mode.id;
                                        return (
                                            <button
                                                key={mode.id}
                                                type="button"
                                                role="radio"
                                                aria-checked={checked}
                                                onClick={() => setTimerMode(mode.id)}
                                                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${checked ? 'border-ds-maroon bg-ds-parchment ring-1 ring-ds-maroon' : 'border-ds-border bg-white hover:border-[#D9C48E]'} ${FOCUS_RING}`}
                                            >
                                                <IconMedallion icon={mode.icon} size="sm" />
                                                <span className="min-w-0">
                                                    <span className="block text-sm font-semibold text-ds-text">{isOld ? mode.labelOld : mode.label}</span>
                                                    {isOld ? null : <span className="block text-xs text-ds-text-muted">{mode.desc}</span>}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </fieldset>
                        </>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            if (timerActive) {
                                setTimerActive(false);
                                setIsPlaying(false);
                                audioEngineRef.current?.playSingingBowl();
                                logMeditationSession(Math.round((total - timerSecondsLeft) / 60));
                                addToast(isOld ? 'Session ended. Peace be with you.' : 'Session ended.', 'info');
                            } else {
                                setTimerSecondsLeft(total);
                                setTimerActive(true);
                                if (timerMode === 'bell') {
                                    audioEngineRef.current?.playSingingBowl();
                                } else if (timerMode === 'mantra') {
                                    if (currentTrack) {
                                        setIsPlaying(true);
                                    } else if (tracks[0]) {
                                        setCurrentTrack(tracks[0]);
                                        setIsPlaying(true);
                                    } else {
                                        audioEngineRef.current?.playTrackDrone('Universal', ['inner-peace']);
                                    }
                                }
                            }
                        }}
                        className={`${timerActive ? BTN_SECONDARY : BTN_PRIMARY} mt-8 w-full`}
                    >
                        <Icon name={timerActive ? 'stop-circle' : 'play'} className="h-4 w-4" />
                        {isOld ? (timerActive ? 'End Session' : 'Begin Meditation') : (timerActive ? 'End session' : 'Begin meditation')}
                    </button>
                </div>
            </motion.section>
        );
    };

    // --- Personal space ---
    const renderPersonal = () => {
        const stats: { label: string; value: string; icon: SacredIconName }[] = isOld ? [
            { label: 'Saved Bhajans', value: String(favoriteTracks.length), icon: 'heart-lotus' },
            { label: 'Sessions', value: String(meditationHistory.length), icon: 'meditation' },
            { label: 'Daily Streak', value: String(dailyStreak.count), icon: 'diya' },
            { label: 'Total Time', value: `${totalMeditationMinutes}m`, icon: 'hourglass-muhurat' },
        ] : [
            { label: 'Saved tracks', value: String(favoriteTracks.length), icon: 'heart-lotus' },
            { label: 'Sessions', value: String(meditationHistory.length), icon: 'meditation' },
            { label: 'Days in a row', value: String(dailyStreak.count), icon: 'diya' },
            { label: 'Total time', value: `${totalMeditationMinutes} min`, icon: 'hourglass-muhurat' },
        ];
        return (
            <motion.section key="personal" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="px-4 py-8 sm:px-6 md:py-12">
                {isOld ? renderSubviewHeader("Spiritual Space", "kamal") : renderSubviewHeader("Your practice", "kamal", "Saved on this device only.")}

                <dl className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-4">
                    {stats.map(stat => (
                        <div key={stat.label} className={`${CARD} flex flex-col items-center gap-2 p-5 text-center`}>
                            <SacredIcon name={stat.icon} size={24} className="text-ds-gold-ink" />
                            <dt className="order-last text-xs text-ds-text-muted">{stat.label}</dt>
                            <dd className="font-cormorant text-3xl font-semibold tabular-nums text-ds-text">{stat.value}</dd>
                        </div>
                    ))}
                </dl>

                {/* Restored (Old): daily streak banner */}
                {isOld && dailyStreak.count > 0 ? (
                    <div className="mb-10 rounded-2xl border border-ds-gold/60 bg-[#FBF3DC] p-5 text-center">
                        <p className="flex items-center justify-center gap-2 font-cormorant text-xl font-semibold text-ds-maroon">
                            <SacredIcon name="diya" size={20} /> You meditated {pluralize(dailyStreak.count, 'day')} in a row!
                        </p>
                        <p className="mt-1 text-xs text-ds-text-muted">Total: {Math.floor(totalMeditationMinutes / 60)}h {totalMeditationMinutes % 60}m of sacred mindfulness</p>
                    </div>
                ) : null}

                <section aria-labelledby="saved-heading" className="mb-10">
                    <h2 id="saved-heading" className="mb-4 font-cormorant text-2xl font-semibold text-ds-text">{isOld ? 'Saved Bhajans' : 'Saved tracks'}</h2>
                    {favoriteTracks.length > 0 ? (
                        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {favoriteTracks.map(tr => renderTrackRow(tr))}
                        </ul>
                    ) : (
                        <div className={`${CARD} p-8 text-center`}>
                            <p className="text-sm text-ds-text-muted">{isOld ? 'No favorites yet. Tap the heart on any track to save it.' : 'Nothing saved yet. Use the heart on any track to keep it here.'}</p>
                        </div>
                    )}
                </section>

                <section aria-labelledby="recent-heading">
                    <h2 id="recent-heading" className="mb-4 font-cormorant text-2xl font-semibold text-ds-text">{isOld ? 'Recent Sessions' : 'Recent sessions'}</h2>
                    {meditationHistory.length > 0 ? (
                        <ul className="space-y-2">
                            {meditationHistory.slice(-5).reverse().map((h, i) => {
                                const track = tracks.find(tr => tr.id === h.trackId);
                                return (
                                    <li key={`${h.date}-${i}`} className={`${CARD} flex items-center gap-4 p-3`}>
                                        <IconMedallion icon="meditation" size="sm" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-ds-text">{track ? trackTitle(track) : (isOld ? 'Meditation' : 'Timed meditation')}</p>
                                            <p className="text-xs text-ds-text-muted">{new Date(`${h.date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {h.minutes} min</p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <div className={`${CARD} p-8 text-center`}>
                            <p className="text-sm text-ds-text-muted">{isOld ? 'Start meditating to build your spiritual history.' : 'Sessions of a minute or longer appear here.'}</p>
                            <button type="button" onClick={() => goTo('timer')} className={`${BTN_SECONDARY} mt-4`}>
                                <Icon name="clock" className="h-4 w-4" /> Start with the timer
                            </button>
                        </div>
                    )}
                </section>
            </motion.section>
        );
    };

    // --- Track list sub-view ---
    const renderTrackList = (key: string, trackList: MeditationTrack[], title: string, icon?: SacredIconName) => (
        <motion.section key={key} initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="px-4 py-8 sm:px-6 md:py-12">
            {renderSubviewHeader(title, icon, pluralize(trackList.length, 'track'))}
            {trackList.length > 0 ? (
                <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {trackList.map(tr => renderTrackRow(tr))}
                </ul>
            ) : (
                <div className={`${CARD} p-10 text-center`}>
                    <p className="text-ds-text-muted">{isOld ? 'No tracks found for this section.' : 'No tracks here yet.'}</p>
                    <button type="button" onClick={() => goTo('home')} className={`${BTN_SECONDARY} mt-4`}>Browse all tracks</button>
                </div>
            )}
        </motion.section>
    );

    // --- Home ---
    const renderHome = () => (
        <motion.div key="home" initial={reduceMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="space-y-16 px-4 py-10 sm:px-6 md:py-14">
            <div className="flex flex-col items-center">
                {isOld ? (
                    <SectionHeading
                        as="h1"
                        eyebrow="Dhyana & Shanti · Sacred Sound"
                        title="Meditation Zone"
                        subtitle="“Find Peace Through Divine Sound”"
                    />
                ) : (
                    <SectionHeading
                        as="h1"
                        eyebrow="Dhyana"
                        title="Meditation Zone"
                        subtitle="Sit with a mantra, a soft drone or silence. Choose by deity, by the day of the week, or by what you need today."
                    />
                )}
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {isOld ? (
                        <>
                            <button type="button" onClick={() => goTo('personal')} className={BTN_SECONDARY}>
                                <Icon name="heart" className="h-4 w-4" /> Saved Bhajans
                            </button>
                            <button type="button" onClick={() => goTo('timer')} className={BTN_SECONDARY}>
                                <Icon name="clock" className="h-4 w-4" /> Meditation Timer
                            </button>
                        </>
                    ) : (
                        <>
                            <button type="button" onClick={() => goTo('timer')} className={BTN_SECONDARY}>
                                <Icon name="clock" className="h-4 w-4" /> Meditation timer
                            </button>
                            <button type="button" onClick={() => goTo('personal')} className={BTN_SECONDARY}>
                                <Icon name="heart" className="h-4 w-4" /> Your practice
                            </button>
                        </>
                    )}
                </div>
                <div className="relative mt-6 w-full max-w-md">
                    <label htmlFor="meditation-search" className="sr-only">Search tracks</label>
                    <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
                    <input
                        id="meditation-search"
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={isOld ? 'Search mantras, deities, bhajans...' : 'Search by mantra or deity'}
                        className="w-full min-h-[44px] rounded-full border border-ds-border bg-white py-2.5 pl-11 pr-11 text-sm text-ds-text placeholder:text-[#8C7A66] focus:border-ds-maroon focus:outline-none focus:ring-1 focus:ring-ds-maroon"
                    />
                    {searchQuery && (
                        <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search" className={`absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-ds-text-muted hover:bg-ds-parchment cursor-pointer ${FOCUS_RING}`}>
                            <Icon name="x" className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {searchQuery.trim() ? (
                <section aria-labelledby="search-heading">
                    <h2 id="search-heading" className="mb-4 text-sm text-ds-text-muted" aria-live="polite">
                        {pluralize(searchResults.length, 'result')} for &ldquo;{searchQuery.trim()}&rdquo;
                    </h2>
                    {searchResults.length > 0 ? (
                        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                            {searchResults.map(tr => renderTrackRow(tr))}
                        </ul>
                    ) : (
                        <div className={`${CARD} p-8 text-center text-sm text-ds-text-muted`}>No tracks match. Try a deity name such as Shiva or Lakshmi.</div>
                    )}
                </section>
            ) : (
                <>
                    {/* Recommendation */}
                    {recommendation && (
                        <section aria-labelledby="recommended-heading">
                            <div className={`${CARD} grid grid-cols-1 overflow-hidden md:grid-cols-2`}>
                                <div className="relative aspect-[16/10] bg-ds-parchment md:aspect-auto md:min-h-[300px]">
                                    <img src={recommendation.imageUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                                </div>
                                <div className="flex flex-col justify-center gap-3 p-6 sm:p-10">
                                    <p className={`${EYEBROW} flex items-center gap-2`}>
                                        <SacredIcon name={isMorning ? 'sunrise' : 'moon-sleep'} size={16} />
                                        {isOld ? (isMorning ? 'Morning Recommendation' : 'Evening Recommendation') : (isMorning ? 'For this morning' : 'For this evening')}
                                    </p>
                                    <h2 id="recommended-heading" className="font-cormorant text-3xl sm:text-4xl font-semibold leading-tight text-ds-text">{trackTitle(recommendation)}</h2>
                                    {trackSubtitle(recommendation) ? <p className="leading-relaxed text-ds-text-muted">{trackSubtitle(recommendation)}</p> : null}
                                    <div className="mt-3 flex flex-wrap items-center gap-4">
                                        <button type="button" onClick={() => playTrack(recommendation)} className={BTN_PRIMARY}>
                                            <Icon name="play" className="h-4 w-4" /> Begin
                                        </button>
                                        {isOld ? (
                                            <span className="flex flex-wrap gap-2">
                                                {[10, 20, 30].map(min => (
                                                    <span key={min} className="inline-flex items-center gap-1 rounded-full border border-ds-border bg-ds-parchment px-3 py-1 text-xs text-ds-text">
                                                        <SacredIcon name="hourglass-muhurat" size={12} className="text-ds-gold-ink" /> {min} min
                                                    </span>
                                                ))}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-ds-text-muted">{minutesLabel(recommendation.duration)}</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Restored (Old): Today's Divine Energy panel */}
                    {isOld ? (
                        <section aria-labelledby="today-energy-heading">
                            <SectionLabel id="today-energy-heading" title="Today's Divine Energy" />
                            <button
                                type="button"
                                onClick={() => { setSelectedDay(todayDayWise); goTo('day'); }}
                                className={`relative w-full overflow-hidden rounded-2xl border border-ds-gold/40 bg-gradient-to-r from-[#3B0F0F] to-ds-maroon p-6 text-left text-ds-ivory transition-shadow hover:shadow-lg cursor-pointer ${FOCUS_RING}`}
                            >
                                <SacredIcon name={todayDayWise.icon} size={128} className="pointer-events-none absolute -right-4 -top-4 text-ds-gold opacity-10" />
                                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ds-gold">{todayDayWise.day}</p>
                                <p className="mt-1 flex items-center gap-2 font-cormorant text-2xl font-semibold">
                                    <SacredIcon name={todayDayWise.icon} size={24} className="text-ds-gold" /> {todayDayWise.deity} Meditation
                                </p>
                                <p className="mt-1 text-xs text-ds-ivory/80 sm:text-sm">Tap to explore {todayDayWise.deity} bhajans, mantras &amp; meditation</p>
                            </button>
                        </section>
                    ) : null}

                    {/* By day of the week */}
                    <section aria-labelledby="weekday-heading">
                        {isOld
                            ? <SectionLabel id="weekday-heading" title="Day-Wise Divine Bhajans" />
                            : <SectionLabel id="weekday-heading" title="By day of the week" description={`Each day is traditionally dedicated to a deity. Today is ${todayDayWise.day}, the day of ${todayDayWise.deity}.`} />}
                        <ul className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 pt-3 hide-scrollbar lg:mx-0 lg:grid lg:grid-cols-7 lg:overflow-visible lg:px-0">
                            {DAY_WISE_DATA.map(day => {
                                const isToday = day.day === todayDayWise.day;
                                return (
                                    <li key={day.day} className="w-[8.5rem] flex-shrink-0 snap-start lg:w-auto">
                                        <PracticeCard
                                            compact
                                            icon={day.icon}
                                            title={isOld ? day.day.slice(0, 3) : day.day}
                                            description={day.deity}
                                            meta={pluralize(tracksForDay(day).length, 'track')}
                                            active={isToday}
                                            activeLabel="Today"
                                            onClick={() => { setSelectedDay(day); goTo('day'); }}
                                        />
                                    </li>
                                );
                            })}
                        </ul>
                    </section>

                    {/* By deity */}
                    <section aria-labelledby="deity-heading">
                        {isOld
                            ? <SectionLabel id="deity-heading" title="God-Wise Meditation Library" />
                            : <SectionLabel id="deity-heading" title="Meditation by deity" description="Mantras, stotras and quiet sittings, gathered by the deity they honour." />}
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                            {DEITY_DATA.map(d => (
                                <li key={d.deity}>
                                    <PracticeCard
                                        icon={d.icon}
                                        title={isOld ? d.labelOld || d.label : d.label}
                                        description={isOld ? undefined : d.desc}
                                        meta={pluralize(tracksForDeity(d.deity).length, 'track')}
                                        onClick={() => { setSelectedDeity(d.deity); goTo('deity'); }}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* By purpose */}
                    <section aria-labelledby="purpose-heading">
                        {isOld
                            ? <SectionLabel id="purpose-heading" title="Purpose-Based Meditation" />
                            : <SectionLabel id="purpose-heading" title="Meditation by purpose" description="Start from what you need today." />}
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                            {PURPOSE_DATA.map(p => (
                                <li key={p.id}>
                                    <PracticeCard
                                        icon={p.icon}
                                        title={isOld ? p.labelOld : p.label}
                                        description={isOld ? p.descOld : p.desc}
                                        meta={pluralize(tracks.filter(tr => tr.purpose.includes(p.id)).length, 'track')}
                                        onClick={() => { setSelectedPurpose(p.id); goTo('purpose'); }}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Festivals */}
                    <section aria-labelledby="festival-heading">
                        {isOld
                            ? <SectionLabel id="festival-heading" title="Festival & Occasion Music" />
                            : <SectionLabel id="festival-heading" title="Festivals and occasions" description="Short collections for the major observances." />}
                        <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                            {FESTIVAL_PLAYLISTS.map(f => (
                                <li key={f.id}>
                                    <PracticeCard
                                        icon={f.icon}
                                        title={isOld ? f.nameOld : f.name}
                                        meta={isOld ? pluralize(f.tracks.length, 'sacred track') : pluralize(f.tracks.length, 'track')}
                                        onClick={() => { setSelectedFestival(f); goTo('festival'); }}
                                    />
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* All tracks */}
                    <section aria-labelledby="all-tracks-heading">
                        <SectionLabel
                            id="all-tracks-heading"
                            title={isOld ? `All Tracks (${tracks.length})` : 'All tracks'}
                            description={isOld ? undefined : pluralize(tracks.length, 'track')}
                        />
                        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {(showAllTracks ? tracks : tracks.slice(0, 6)).map(tr => <li key={tr.id}>{renderTrackCard(tr)}</li>)}
                        </ul>
                        {tracks.length > 6 && (
                            <div className="mt-8 text-center">
                                <button type="button" onClick={() => setShowAllTracks(s => !s)} aria-expanded={showAllTracks} className={BTN_SECONDARY}>
                                    {isOld
                                        ? (showAllTracks ? 'Show less tracks' : `View all ${pluralize(tracks.length, 'track')}`)
                                        : (showAllTracks ? 'Show fewer tracks' : `Show all ${pluralize(tracks.length, 'track')}`)}
                                    <Icon name="chevron-right" className={`h-4 w-4 transition-transform ${showAllTracks ? '-rotate-90' : 'rotate-90'}`} />
                                </button>
                            </div>
                        )}
                    </section>
                </>
            )}
        </motion.div>
    );

    const selectedDeityData = DEITY_DATA.find(d => d.deity === selectedDeity);
    const selectedPurposeData = PURPOSE_DATA.find(p => p.id === selectedPurpose);

    return (
        <div ref={scrollRef} className="relative min-h-screen scroll-mt-20 bg-ds-parchment text-ds-text">
            <style>{`@keyframes ds-breathe { 0%, 100% { opacity: .45; transform: scale(1); } 50% { opacity: 1; transform: scale(1.015); } }`}</style>
            {/* Restored (Old): ambient visual effects, in brand gold */}
            {isOld ? (
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    <BreathingOrb />
                    {[0, 3, 7, 11, 16].map((d, i) => <FloatingLotus key={i} delay={d} />)}
                    <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle at center, rgba(231,192,86,0.4) 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
                </div>
            ) : null}
            <div className="relative mx-auto max-w-6xl pb-28">
                <AnimatePresence mode="wait">
                    {activeSection === 'player' && renderPlayer()}
                    {activeSection === 'timer' && renderTimer()}
                    {activeSection === 'personal' && renderPersonal()}
                    {activeSection === 'day' && selectedDay && renderTrackList('day', tracksForDay(selectedDay), isOld ? `${selectedDay.day} · ${selectedDay.deity}` : `${selectedDay.day}: ${selectedDay.deity}`, selectedDay.icon)}
                    {activeSection === 'deity' && selectedDeityData && renderTrackList('deity', filteredTracksByDeity, isOld ? `${selectedDeityData.deity} Meditation` : selectedDeityData.label, selectedDeityData.icon)}
                    {activeSection === 'purpose' && selectedPurposeData && renderTrackList('purpose', filteredTracksByPurpose, isOld ? selectedPurposeData.labelOld : selectedPurposeData.label, selectedPurposeData.icon)}
                    {activeSection === 'festival' && selectedFestival && renderTrackList('festival', filteredTracksByFestival, isOld ? selectedFestival.nameOld : selectedFestival.name, selectedFestival.icon)}
                    {activeSection === 'home' && renderHome()}
                </AnimatePresence>
            </div>

            {/* Mini player, shown away from the full player while a track is loaded */}
            {currentTrack && activeSection !== 'player' && (
                <div className="fixed bottom-24 left-1/2 z-30 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 md:bottom-6">
                    <div className={`${CARD} flex items-center gap-3 p-2.5 pr-3`}>
                        <button type="button" onClick={() => goTo('player')} className={`flex min-w-0 flex-1 items-center gap-3 rounded-xl text-left cursor-pointer ${FOCUS_RING}`}>
                            <img src={currentTrack.imageUrl} alt="" className="h-12 w-12 flex-shrink-0 rounded-xl object-cover" />
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-ds-text">{trackTitle(currentTrack)}</span>
                                <span className="block truncate text-xs tabular-nums text-ds-text-muted">{isOld ? (currentTrack.artist_old || currentTrack.artist) : `${formatClock(elapsed)} of ${formatClock(durationToSeconds(currentTrack.duration))}`}</span>
                            </span>
                        </button>
                        <button
                            type="button"
                            onClick={togglePlay}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-ds-maroon text-ds-ivory hover:bg-[#801C1C] cursor-pointer ${FOCUS_RING}`}
                        >
                            <Icon name={isPlaying ? 'pause' : 'play'} className={`h-4 w-4 ${!isPlaying ? 'ml-0.5' : ''}`} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

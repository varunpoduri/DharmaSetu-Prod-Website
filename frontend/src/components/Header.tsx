import React, { useState } from 'react';
import { User, I18nContent, Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Icon } from './Icon';
import { NotificationBell } from './NotificationBell';
import { DharmaLogo, BrandWordmark } from './DharmaLogo';
import { PRIMARY_NAV, routeToPath, navigate } from '../routes';
import { useHashRouter } from '../hooks/useHashRouter';
import { useContentVersion } from '../contexts/ContentVersion';
import { useToast } from '../contexts/ToastContext';
import { templeAudio } from '../utils/templeAudio';
import { SacredIcon } from './sacred';

export interface HeaderProps {
    currentUser: User | null;
    t: I18nContent;
    currentLang: Language;
    setLang: (lang: Language) => void;
    onMenuClick: () => void;
    onUserClick: () => void;
    onLoginClick: () => void;
    /** Home carries its own site bar in the hero at md and above, so the header hides there. */
    isHomeOnDesktop?: boolean;
}

/** Monogram avatar in brand colours (no random third-party colours). */
export const avatarFallbackUrl = (name: string) =>
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=6B1717&color=FAF5ED&bold=true`;

/** Sacred mantra cycler (Old content version). */
const SACRED_MANTRAS = [
    { sanskrit: '॥ ॐ नमः शिवाय ॥', meaning: 'Om Namah Shivaya' },
    { sanskrit: '॥ ॐ नमो नारायणाय ॥', meaning: 'Om Namo Narayanaya' },
    { sanskrit: '॥ ॐ गं गणपतये नमः ॥', meaning: 'Om Gam Ganapataye Namah' },
    { sanskrit: '॥ हरे कृष्ण हरे राम ॥', meaning: 'Hare Krishna Hare Rama' },
    { sanskrit: '॥ सर्वे भवन्तु सुखिनः ॥', meaning: 'May all beings be peaceful' },
];

const isRouteActive = (route: string, view: string) =>
    route === 'home' ? view === 'home' || view === '' : view === route;

/**
 * Global site bar: menu, brand, the live sections, language and account.
 * New content version: deliberately quiet (no sound buttons, no animated ornaments, no toasts).
 * Old content version: also shows the temple bell, the diya and the sacred mantra cycler.
 */
export const Header = ({
    currentUser,
    t,
    currentLang,
    setLang,
    onMenuClick,
    onUserClick,
    onLoginClick,
    isHomeOnDesktop = false,
}: HeaderProps) => {
    const { view } = useHashRouter();
    const [avatarFallback, setAvatarFallback] = React.useState(false);
    const { isOld } = useContentVersion();
    const { addToast } = useToast();
    const [isBellRinging, setIsBellRinging] = useState(false);
    const [isDiyaGlowing, setIsDiyaGlowing] = useState(false);
    const [mantraIndex, setMantraIndex] = useState(0);

    const handleRingBell = () => {
        setIsBellRinging(true);
        templeAudio.playTempleBell();
        addToast('मङ्गल घण्टानाद: Sacred Ashtadhatu Temple Bell resonant chime sounded! May divine vibrations purify the ether.', 'success');
        setTimeout(() => setIsBellRinging(false), 1400);
    };

    const handleLightDiya = () => {
        setIsDiyaGlowing(true);
        templeAudio.playDiyaLight();
        addToast('दीप प्रज्वलन: "तमसो मा ज्योतिर्गमय" — May sacred light dispel all ignorance and bestow auspiciousness.', 'success');
        setTimeout(() => setIsDiyaGlowing(false), 1500);
    };

    const cycleMantra = () => {
        setMantraIndex(prev => (prev + 1) % SACRED_MANTRAS.length);
        templeAudio.playDiyaLight();
    };

    const altarButton = 'relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-gold-ink transition-colors hover:border-ds-gold hover:text-ds-maroon';

    React.useEffect(() => {
        setAvatarFallback(false);
    }, [currentUser?.avatarUrl, currentUser?.name]);

    return (
        <header
            role="banner"
            className={`${isHomeOnDesktop ? 'md:hidden' : ''} sticky top-0 z-20 border-b border-ds-border bg-ds-parchment text-ds-text`}
        >
            <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-3 sm:px-6">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className={`flex h-11 ${isOld ? 'min-w-11 gap-1.5 px-3' : 'w-11'} shrink-0 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-text transition-colors hover:border-ds-gold hover:text-ds-maroon`}
                        aria-label="Open menu"
                    >
                        <Icon name="menu" className="h-5 w-5" />
                        {isOld && <span className="hidden text-xs font-semibold sm:inline">Menu</span>}
                    </button>
                    <a
                        href="/"
                        onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate('home'); }}
                        aria-label="Dharma Setu home"
                        className="flex min-h-11 min-w-0 items-center gap-2 rounded-md"
                    >
                        <DharmaLogo size="sm" />
                        <BrandWordmark height={16} className="hidden min-[380px]:inline-block" />
                    </a>

                    {/* Sacred mantra cycler (Old) */}
                    {isOld && (
                        <button
                            type="button"
                            onClick={cycleMantra}
                            title={`Click to cycle sacred mantra: ${SACRED_MANTRAS[mantraIndex].meaning}`}
                            aria-label={`Sacred mantra: ${SACRED_MANTRAS[mantraIndex].meaning}. Show the next mantra`}
                            className="hidden min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-ds-border bg-white px-3 font-deva text-xs font-semibold text-ds-maroon transition-colors hover:border-ds-gold xl:flex"
                        >
                            <SacredIcon name="om" size={14} className="text-ds-gold-ink" />
                            <span>{SACRED_MANTRAS[mantraIndex].sanskrit}</span>
                        </button>
                    )}
                </div>

                {/* Section links: real addresses that search engines can follow. */}
                <nav aria-label="Main sections" className={`hidden items-center gap-1 ${isOld ? 'xl:flex' : 'lg:flex'}`}>
                    {PRIMARY_NAV.filter(item => isOld || item.route !== 'home').map(item => {
                        const active = isRouteActive(item.route, view);
                        return (
                            <a
                                key={item.route}
                                href={routeToPath(item.route)}
                                aria-current={active ? 'page' : undefined}
                                onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate(item.route); }}
                                className={`relative rounded-md px-3 py-2 text-[15px] font-medium transition-colors ${
                                    active
                                        ? 'text-ds-gold-ink after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[2px] after:rounded-full after:bg-ds-gold'
                                        : 'text-ds-text-muted hover:text-ds-maroon'
                                }`}
                            >
                                {item.label}
                            </a>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-2">
                    {/* Devotional altar quick offerings: bell and diya (Old) */}
                    {isOld && (
                        <>
                            <button
                                type="button"
                                onClick={handleRingBell}
                                aria-label="Ring the temple bell"
                                title="घण्टानाद: Ring Sacred Ashtadhatu Temple Bell"
                                className={altarButton}
                            >
                                {isBellRinging && (
                                    <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-ds-gold animate-bell-resonance" aria-hidden="true" />
                                )}
                                <SacredIcon name="bell" size={20} className={isBellRinging ? 'animate-bell-ring' : ''} />
                            </button>
                            <button
                                type="button"
                                onClick={handleLightDiya}
                                aria-label="Light a diya"
                                title="दीपदानम्: Light Auspicious Sacred Diya"
                                className={altarButton}
                            >
                                {isDiyaGlowing && (
                                    <span className="pointer-events-none absolute -inset-2 rounded-full animate-aarti-aura" aria-hidden="true" />
                                )}
                                <SacredIcon name="diya" size={20} className={isDiyaGlowing ? 'animate-diya-bloom' : 'animate-diya-flame'} />
                            </button>
                        </>
                    )}
                    <div className="hidden sm:block">
                        <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                    </div>

                    {currentUser ? (
                        <div className="flex items-center gap-1">
                            <NotificationBell />
                            <button
                                type="button"
                                onClick={onUserClick}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full"
                                aria-label={`Your profile: ${currentUser.name}`}
                            >
                                <img
                                    src={!avatarFallback && currentUser.avatarUrl ? currentUser.avatarUrl : avatarFallbackUrl(currentUser.name)}
                                    alt=""
                                    className="h-9 w-9 rounded-full border border-ds-gold object-cover"
                                    onError={() => setAvatarFallback(true)}
                                />
                            </button>
                        </div>
                    ) : (
                        <button type="button" onClick={onLoginClick} className="btn-secondary btn-sm">
                            {t.login || 'Sign in'}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};

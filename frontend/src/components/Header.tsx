import React from 'react';
import { User, I18nContent, Language } from '../types';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Icon } from './Icon';
import { NotificationBell } from './NotificationBell';
import { DharmaLogo, BrandWordmark } from './DharmaLogo';
import { PRIMARY_NAV, routeToPath, navigate } from '../routes';
import { useHashRouter } from '../hooks/useHashRouter';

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

const isRouteActive = (route: string, view: string) =>
    route === 'home' ? view === 'home' || view === '' : view === route;

/**
 * Global site bar: menu, brand, the live sections, language and account.
 * Deliberately quiet: no sound buttons, no animated ornaments, no toasts.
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
                        className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-text transition-colors hover:border-ds-gold hover:text-ds-maroon"
                        aria-label="Open menu"
                    >
                        <Icon name="menu" className="h-5 w-5" />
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
                </div>

                {/* Section links: real addresses that search engines can follow. */}
                <nav aria-label="Main sections" className="hidden items-center gap-1 lg:flex">
                    {PRIMARY_NAV.filter(item => item.route !== 'home').map(item => {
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

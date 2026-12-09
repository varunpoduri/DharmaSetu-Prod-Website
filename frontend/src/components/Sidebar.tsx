import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { User, I18nContent, View, Language, IconName } from '../types';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { useModal } from '../contexts/ModalContext';
import { DharmaLogo, BrandWordmark, BRAND_TAGLINE } from './DharmaLogo';
import { routeToPath, isLive } from '../routes';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { SacredIcon, type SacredIconName } from './sacred';
import { avatarFallbackUrl } from './Header';
import { NotificationBell } from './NotificationBell';
import { useContentVersion } from '../contexts/ContentVersion';
import { oldWording } from '../data/i18n';

interface SidebarProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    currentView: View;
    onSetView: (view: any, id?: string | number) => void;
    onLoginClick: () => void;
    /** Kept for compatibility; the menu's main action now opens Paroksha Seva. */
    onSevaClick?: () => void;
    logout: () => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

interface NavItem {
    id: string;
    label: string;
    sacred?: SacredIconName;
    icon?: IconName;
    adminOnly?: boolean;
    modalType?: string;
    /** Old menu only: module not open yet, shown with a "Soon" badge. */
    soon?: boolean;
}

export const Sidebar = ({
    currentLang,
    setLang,
    t,
    currentUser,
    currentView,
    onSetView,
    onLoginClick,
    onSevaClick,
    logout,
    isOpen,
    setIsOpen,
}: SidebarProps) => {
    const { openModal } = useModal();
    const { isOld } = useContentVersion();
    const asideRef = useRef<HTMLElement>(null);
    const reduceMotion = useReducedMotion();
    // Trap Tab inside the open menu, focus the first menu link, and return focus to the menu button on close.
    useFocusTrap(asideRef, isOpen, { initialFocus: 'nav a[href], nav button' });

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, setIsOpen]);

    // Live sections, in the order a first-time visitor is likely to need them.
    const liveItems: NavItem[] = [
        { id: 'home', label: t.navHome || 'Home', sacred: 'griha' },
        { id: 'divyaMarga', label: t.menuParokshaSeva || 'Paroksha Seva', sacred: 'diya' },
        { id: 'mart', label: t.menuDharmaMart || 'Dharma Mart', sacred: 'cart-thali' },
        { id: 'knowledge', label: t.menuDharmaGurukul || 'Dharma Gurukul', sacred: 'palm-leaf-manuscript' },
        { id: 'meditationZone', label: t.menuMeditationZone || 'Meditation Zone', sacred: 'meditation' },
        { id: 'chantingZone', label: t.chantingZoneTitle || 'Chanting Zone', sacred: 'mala' },
        { id: 'dailySadhana', label: t.menuDailySadhana || 'Daily Sadhana', sacred: 'sunrise' },
        { id: 'library', label: t.menuVedicScriptures || 'Vedic Scriptures', sacred: 'scroll' },
        { id: 'panchang', label: t.menuPanchang || 'Panchang', sacred: 'calendar-panchang' },
    ];

    const accountItems: NavItem[] = [
        { id: 'settings', label: t.navSettings || 'Settings', icon: 'settings' },
        { id: 'dashboard', label: t.navDashboard || 'Dashboard', icon: 'layout-dashboard', adminOnly: true },
    ].filter(item => !item.adminOnly || currentUser?.role === 'admin') as NavItem[];

    // Not open yet: listed as plain text so the menu never leads to a dead end.
    const comingSoon: string[] = [
        t.menuDivyaDarshan, t.menuPoojaServices, t.menuYatraPlanner, t.menuSatsang,
        t.menuTempleRestoration, t.menuStateSanctuary,
    ].filter(Boolean);

    // Old content: the full pre-redesign menu, every module linked, unopened ones marked "Soon".
    const oldItems: NavItem[] = ([
        { id: 'home', label: t.navHome, sacred: 'griha' },
        { id: 'divyaMarga', label: t.menuParokshaSeva, sacred: 'diya' },
        { id: 'mart', label: t.menuDharmaMart, sacred: 'cart-thali' },
        { id: 'knowledge', label: t.menuDharmaGurukul, sacred: 'palm-leaf-manuscript' },
        { id: 'meditationZone', label: t.menuMeditationZone, sacred: 'meditation' },
        { id: 'panchang', label: t.menuPanchang, sacred: 'calendar-panchang' },
        { id: 'temples', label: t.menuDivyaDarshan, sacred: 'temple' },
        { id: 'poojas', label: t.menuPoojaServices, sacred: 'kalash' },
        { id: 'dailySadhana', label: t.menuDailySadhana, sacred: 'sunrise' },
        { id: 'library', label: t.menuVedicScriptures, sacred: 'scroll' },
        { id: 'stateSanctuary', label: t.menuStateSanctuary, icon: 'map-pin' },
        { id: 'cosmos', label: t.menuCosmicAlignment, sacred: 'compass-mandala' },
        { id: 'restorationSanctuary', label: t.menuTempleRestoration, sacred: 'gopuram' },
        { id: 'ecoInnovation', label: t.menuEcoDharma, sacred: 'leaf-eco' },
        { id: 'chakraSanctuary', label: t.menuChakraSanctuary, sacred: 'mandala' },
        { id: 'satsang', label: t.menuSatsang, sacred: 'sangha' },
        { id: 'yatraPlanner', label: t.menuYatraPlanner, sacred: 'mountain' },
        { id: 'settings', label: t.navSettings, icon: 'settings' },
        { id: 'dashboard', label: t.navDashboard, icon: 'layout-dashboard', adminOnly: true },
    ] as NavItem[])
        .filter(item => !item.adminOnly || currentUser?.role === 'admin')
        .map(item => {
            const [view, sub] = item.id.split('/');
            return { ...item, soon: !item.modalType && !isLive(view, sub ?? null) };
        });

    const handleNavClick = (item: NavItem) => {
        if (item.modalType) {
            openModal(item.modalType as any);
        } else {
            onSetView(item.id === 'home' ? '' : item.id);
        }
        setIsOpen(false);
    };

    const isActive = (id: string) => {
        if (id === 'home') return currentView === 'home' || (currentView as string) === '';
        return currentView === id;
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.aside
                    ref={asideRef}
                    role="navigation"
                    aria-label="Site menu"
                    initial={reduceMotion ? { opacity: 0 } : { x: '-100%' }}
                    animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                    exit={reduceMotion ? { opacity: 0 } : { x: '-100%' }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="fixed left-0 top-0 z-50 flex h-[100dvh] w-80 max-w-[86vw] flex-col overflow-hidden border-r border-ds-border bg-ds-parchment text-ds-text shadow-ds-2"
                >
                    {/* Brand */}
                    <div className="flex shrink-0 items-center gap-3 border-b border-ds-border px-5 py-4">
                        <a
                            href="/"
                            onClick={e => { e.preventDefault(); onSetView(''); setIsOpen(false); }}
                            className="flex min-w-0 flex-1 items-center gap-3 rounded-md"
                            aria-label="Dharma Setu home"
                        >
                            <DharmaLogo size="md" />
                            {isOld ? (
                                <span className="flex min-w-0 flex-col gap-1">
                                    <BrandWordmark height={18} />
                                    <span className="truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">
                                        {BRAND_TAGLINE}
                                    </span>
                                </span>
                            ) : (
                                <BrandWordmark height={18} />
                            )}
                        </a>
                        <button
                            type="button"
                            onClick={() => setIsOpen(false)}
                            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ds-text-muted transition-colors hover:bg-[#F3EAD8] hover:text-ds-text"
                            aria-label="Close menu"
                        >
                            <Icon name="x" className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 overflow-y-auto px-3 py-4">
                        {isOld ? (
                        <ul className="space-y-0.5">
                            {oldItems.map(item => (
                                <li key={item.id}>
                                    <NavRow item={item} active={isActive(item.id)} onClick={() => handleNavClick(item)} soonLabel={t.menuSoon || 'Soon'} />
                                </li>
                            ))}
                        </ul>
                        ) : (
                        <>
                        <ul className="space-y-0.5">
                            {liveItems.map(item => (
                                <li key={item.id}>
                                    <NavRow item={item} active={isActive(item.id)} onClick={() => handleNavClick(item)} />
                                </li>
                            ))}
                        </ul>

                        <div className="mx-3 my-4 h-px bg-ds-border" />

                        <ul className="space-y-0.5">
                            {accountItems.map(item => (
                                <li key={item.id}>
                                    <NavRow item={item} active={isActive(item.id)} onClick={() => handleNavClick(item)} />
                                </li>
                            ))}
                        </ul>

                        {comingSoon.length > 0 && <ComingSoonGroup heading={t.menuComingSoon || 'Coming soon'} items={comingSoon} />}
                        </>
                        )}
                    </nav>

                    {/* Footer: main action, language, account */}
                    <div className="shrink-0 space-y-3 border-t border-ds-border px-4 py-4">
                        {isOld ? (
                        <button
                            type="button"
                            onClick={() => {
                                if (onSevaClick) onSevaClick();
                                else { onSetView('divyaMarga'); setIsOpen(false); }
                            }}
                            className="btn-primary w-full"
                        >
                            <SacredIcon name="donation-hands" size={18} />
                            {t.navSeva || 'Offer Seva'}
                        </button>
                        ) : (
                        <a
                            href={routeToPath('divyaMarga')}
                            onClick={e => { e.preventDefault(); onSetView('divyaMarga'); setIsOpen(false); }}
                            className="btn-primary w-full"
                        >
                            <SacredIcon name="diya" size={18} />
                            {t.menuBookSeva || 'Book a seva'}
                        </a>
                        )}

                        <div className="flex items-center justify-between gap-3 px-1">
                            <span className="text-xs font-medium text-ds-text-muted">{t.languageLabel || 'Language'}</span>
                            <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                            {isOld && currentUser && <NotificationBell />}
                        </div>

                        {currentUser ? (
                            <div className="flex items-center gap-3 rounded-2xl border border-ds-border bg-white p-3">
                                <img
                                    src={currentUser.avatarUrl || avatarFallbackUrl(currentUser.name)}
                                    alt=""
                                    className="h-9 w-9 shrink-0 rounded-full border border-ds-gold object-cover"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold text-ds-text">{currentUser.name}</p>
                                    <p className="truncate text-xs text-ds-text-muted">{currentUser.email}</p>
                                </div>
                                {isOld && (
                                    <button
                                        type="button"
                                        onClick={() => { onSetView('settings'); setIsOpen(false); }}
                                        className="btn-tertiary btn-sm shrink-0 px-2"
                                        aria-label={t.navSettings || 'Settings'}
                                    >
                                        <Icon name="settings" className="h-4 w-4" />
                                    </button>
                                )}
                                <button type="button" onClick={logout} className="btn-tertiary btn-sm shrink-0 px-2">
                                    {oldWording(t.logout || 'Sign out', isOld)}
                                </button>
                            </div>
                        ) : (
                            <button type="button" onClick={onLoginClick} className="btn-secondary w-full">
                                {oldWording(t.login || 'Sign in', isOld)}
                            </button>
                        )}
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
};

/* ─── One menu row ─────────────────────────────────────────────────────── */

const NavRow = ({ item, active, onClick, soonLabel }: { item: NavItem; active: boolean; onClick: () => void; soonLabel?: string }) => {
    const className = `group relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-[15px] transition-colors ${
        active
            ? 'bg-white font-semibold text-ds-text shadow-ds-1 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[2px] before:rounded-full before:bg-ds-gold'
            : 'text-ds-text-muted hover:bg-[#F3EAD8]/70 hover:text-ds-text'
    }`;
    const icon = item.sacred ? (
        <SacredIcon name={item.sacred} size={20} className={active ? 'text-ds-maroon' : 'text-ds-gold-ink'} />
    ) : item.icon ? (
        <Icon name={item.icon} className={`h-5 w-5 ${active ? 'text-ds-maroon' : 'text-ds-gold-ink'}`} />
    ) : null;
    const content = (
        <>
            <span className="flex w-5 shrink-0 justify-center">{icon}</span>
            <span className="truncate">{item.label}</span>
            {item.adminOnly && <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.12em] text-ds-gold-ink">Admin</span>}
            {item.soon && soonLabel && !active && (
                <span className="ml-auto shrink-0 rounded-full border border-ds-border bg-white px-2 py-0.5 text-[11px] font-semibold text-ds-gold-ink">
                    {soonLabel}
                </span>
            )}
        </>
    );

    // Modal items are buttons; pages are real links so they can open in a new tab and be crawled.
    if (item.modalType) {
        return (
            <button type="button" onClick={onClick} className={className}>
                {content}
            </button>
        );
    }
    return (
        <a
            href={routeToPath(item.id === 'home' ? 'home' : item.id)}
            onClick={(e: React.MouseEvent) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                e.preventDefault();
                onClick();
            }}
            className={className}
            aria-current={active ? 'page' : undefined}
        >
            {content}
        </a>
    );
};

/* ─── Collapsed list of modules that are not open yet ──────────────────── */

const ComingSoonGroup = ({ heading, items }: { heading: string; items: string[] }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="mt-4">
            <button
                type="button"
                onClick={() => setOpen(o => !o)}
                aria-expanded={open}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-ds-gold-ink hover:bg-[#F3EAD8]/70"
            >
                {heading}
                <Icon name="chevron-right" className={`h-4 w-4 transition-transform ${open ? 'rotate-90' : ''}`} />
            </button>
            {open && (
                <ul className="mt-1 space-y-0.5 px-3 pb-2">
                    {items.map(label => (
                        <li key={label} className="py-1.5 pl-8 text-sm text-ds-text-muted/80">
                            {label}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

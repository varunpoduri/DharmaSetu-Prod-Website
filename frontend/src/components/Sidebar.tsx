import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { User, I18nContent, View, Language, IconName } from '../types';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DharmaLogo, BrandWordmark } from './DharmaLogo';
import { routeToPath, sectionHref, navigateToSection } from '../routes';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { SacredIcon, type SacredIconName } from './sacred';
import { avatarFallbackUrl } from './Header';
import { sectionsFor, getComingSoonModules } from './MegaMenu';
import type { PageSection } from '../navSections';

interface SidebarProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    currentView: View;
    onSetView: (view: any, id?: string | number) => void;
    onLoginClick: () => void;
    /** Kept for compatibility; the menu's main action opens Paroksha Seva. */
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
}

const isPlainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1);

export const Sidebar = ({
    currentLang,
    setLang,
    t,
    currentUser,
    currentView,
    onSetView,
    onLoginClick,
    logout,
    isOpen,
    setIsOpen,
}: SidebarProps) => {
    const asideRef = useRef<HTMLElement>(null);
    const reduceMotion = useReducedMotion();
    // The current page's sections start expanded.
    const [expanded, setExpanded] = useState<string | null>(null);
    useEffect(() => {
        if (isOpen) setExpanded(currentView === ('' as View) ? 'home' : currentView);
    }, [isOpen, currentView]);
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
        { id: 'satsang', label: t.menuSatsang || 'Satsang Community', sacred: 'sangha' },
    ];

    const accountItems: NavItem[] = [
        { id: 'divyaMarga/bookings', label: 'My sankalpas', sacred: 'sankalpa' },
        { id: 'settings', label: t.navSettings || 'Settings', icon: 'settings' },
        { id: 'dashboard', label: t.navDashboard || 'Dashboard', icon: 'layout-dashboard', adminOnly: true },
    ].filter(item => !item.adminOnly || currentUser?.role === 'admin') as NavItem[];

    // Not open yet: listed as plain text so the menu never leads to a dead end.
    const comingSoon = getComingSoonModules(t).filter(Boolean);

    const handleNavClick = (item: NavItem) => {
        const [view, sub] = item.id.split('/');
        onSetView(view === 'home' ? '' : view, sub);
        setIsOpen(false);
    };

    const handleSectionClick = (view: string, section: PageSection) => {
        navigateToSection(view, section.id);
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
                            <BrandWordmark height={18} />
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
                        <ul className="space-y-0.5">
                            {liveItems.map(item => {
                                const sections = sectionsFor(item.id);
                                const open = expanded === item.id && sections.length > 0;
                                const listId = `sidebar-sections-${item.id}`;
                                return (
                                    <li key={item.id}>
                                        <div className="flex items-center gap-1">
                                            <div className="min-w-0 flex-1">
                                                <NavRow item={item} active={isActive(item.id)} onClick={() => handleNavClick(item)} />
                                            </div>
                                            {sections.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => setExpanded(open ? null : item.id)}
                                                    aria-expanded={open}
                                                    aria-controls={listId}
                                                    aria-label={`${item.label} sections`}
                                                    className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-ds-gold-ink transition-colors hover:bg-[#F3EAD8]/70 hover:text-ds-maroon"
                                                >
                                                    <Icon name="chevron-right" className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-90' : ''}`} />
                                                </button>
                                            )}
                                        </div>
                                        {open && (
                                            <ul id={listId} className="mb-2 ml-[1.35rem] mt-0.5 space-y-0.5 border-l border-ds-border pl-3">
                                                {sections.map(section => (
                                                    <li key={section.id}>
                                                        <a
                                                            href={sectionHref(item.id, section.id)}
                                                            onClick={e => {
                                                                if (!isPlainClick(e)) return;
                                                                e.preventDefault();
                                                                handleSectionClick(item.id, section);
                                                            }}
                                                            className="flex min-h-10 items-center rounded-lg px-3 text-sm text-ds-text-muted transition-colors hover:bg-[#F3EAD8]/70 hover:text-ds-gold-ink"
                                                        >
                                                            {section.label}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </li>
                                );
                            })}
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
                    </nav>

                    {/* Footer: main action, language, account */}
                    <div className="shrink-0 space-y-3 border-t border-ds-border px-4 py-4">
                        <a
                            href={routeToPath('divyaMarga')}
                            onClick={e => { e.preventDefault(); onSetView('divyaMarga'); setIsOpen(false); }}
                            className="btn-primary w-full"
                        >
                            <SacredIcon name="diya" size={18} />
                            {t.menuBookSeva || 'Book a seva'}
                        </a>

                        <div className="flex items-center justify-between gap-3 px-1">
                            <span className="text-xs font-medium text-ds-text-muted">{t.languageLabel || 'Language'}</span>
                            <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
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
                                <button type="button" onClick={logout} className="btn-tertiary btn-sm shrink-0 px-2">
                                    {t.logout || 'Sign out'}
                                </button>
                            </div>
                        ) : (
                            <button type="button" onClick={onLoginClick} className="btn-secondary w-full">
                                {t.login || 'Sign in'}
                            </button>
                        )}
                    </div>
                </motion.aside>
            )}
        </AnimatePresence>
    );
};

/* ─── One menu row ─────────────────────────────────────────────────────── */

const NavRow = ({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) => {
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
    const [view, sub] = item.id.split('/');
    return (
        <a
            href={routeToPath(view === 'home' ? 'home' : view, sub ?? null)}
            onClick={(e: React.MouseEvent) => {
                if (!isPlainClick(e)) return;
                e.preventDefault();
                onClick();
            }}
            className={className}
            aria-current={active ? 'page' : undefined}
        >
            <span className="flex w-5 shrink-0 justify-center">{icon}</span>
            <span className="truncate">{item.label}</span>
            {item.adminOnly && <span className="ml-auto text-[11px] font-semibold uppercase tracking-[0.12em] text-ds-gold-ink">Admin</span>}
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

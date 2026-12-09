import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { User, I18nContent, View, Language, IconName } from '../types';
import { Icon } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationBell } from './NotificationBell';
import { useTheme } from '../contexts/ThemeContext';

import { useModal } from '../contexts/ModalContext';
import { DharmaLogo, BrandWordmark, BRAND_TAGLINE } from './DharmaLogo';
import { routeToPath, isLive } from '../routes';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface SidebarProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    currentView: View;
    onSetView: (view: any, id?: string | number) => void;
    onLoginClick: () => void;
    onSevaClick: () => void;
    logout: () => void;
    isOpen: boolean;
    setIsOpen: (open: boolean) => void;
}

interface NavItem {
    id: string;
    label: string;
    icon: IconName;
    adminOnly?: boolean;
    isModal?: boolean;
    modalType?: string;
}

const staggerParent = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.055,
            delayChildren: 0.1,
        },
    },
};

const navItemVariant = {
    hidden: { opacity: 0, x: -18 },
    show: { opacity: 1, x: 0, transition: { type: 'spring' as const, stiffness: 400, damping: 28 } },
};

const sidebarVariant = {
    hidden: { x: '-100%', opacity: 0.6 },
    show: {
        x: 0,
        opacity: 1,
        transition: { type: 'spring' as const, stiffness: 320, damping: 32, mass: 0.8 },
    },
    exit: {
        x: '-100%',
        opacity: 0,
        transition: { type: 'spring' as const, stiffness: 400, damping: 38, mass: 0.6 },
    },
};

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
    const { theme } = useTheme();
    const { openModal } = useModal();
    const asideRef = useRef<HTMLElement>(null);
    // Trap Tab inside the open menu, focus the first menu link, and return focus to the menu button on close.
    useFocusTrap(asideRef, isOpen, { initialFocus: 'nav a[href], nav button' });

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) setIsOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, setIsOpen]);

    // Live MVP modules first; the rest show a "Coming soon" page until partners are onboarded.
    const navItems: NavItem[] = [
        { id: 'home', label: t.navHome, icon: 'home' },
        { id: 'divyaMarga', label: t.menuParokshaSeva, icon: 'diya' },
        { id: 'mart', label: t.menuDharmaMart, icon: 'shopping-bag' },
        { id: 'knowledge', label: t.menuDharmaGurukul, icon: 'book-open' },
        { id: 'meditationZone', label: t.menuMeditationZone, icon: 'lotus' },
        { id: 'panchang', label: t.menuPanchang, icon: 'calendar', isModal: true, modalType: 'panchang' },
        { id: 'temples', label: t.menuDivyaDarshan, icon: 'temple' },
        { id: 'poojas', label: t.menuPoojaServices, icon: 'diya' },
        { id: 'dailySadhana', label: t.menuDailySadhana, icon: 'flame' },
        { id: 'library', label: t.menuVedicScriptures, icon: 'om' },
        { id: 'stateSanctuary', label: t.menuStateSanctuary, icon: 'map-pin' },
        { id: 'cosmos', label: t.menuCosmicAlignment, icon: 'compass' },
        { id: 'restorationSanctuary', label: t.menuTempleRestoration, icon: 'heart-hand' },
        { id: 'ecoInnovation', label: t.menuEcoDharma, icon: 'leaf' },
        { id: 'chakraSanctuary', label: t.menuChakraSanctuary, icon: 'chakra' },
        { id: 'satsang', label: t.menuSatsang, icon: 'users-group' },
        { id: 'yatraPlanner', label: t.menuYatraPlanner, icon: 'compass' },
        { id: 'settings', label: t.navSettings, icon: 'settings' },
        { id: 'dashboard', label: t.navDashboard, icon: 'layout-dashboard', adminOnly: true },
    ];

    const handleNavClick = (item: NavItem) => {
        if (item.isModal && item.modalType) {
            openModal(item.modalType as any);
        } else {
            const route = item.id === 'home' ? '' : item.id;
            onSetView(route);
        }
        setIsOpen(false);
    };

    const isActive = (id: string) => {
        if (id === 'home') return currentView === 'home' || currentView === '' as any;
        return currentView === id;
    };

    const filteredItems = navItems.filter(item => !item.adminOnly || currentUser?.role === 'admin');

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.aside
                    ref={asideRef}
                    role="navigation"
                    aria-label="Sacred navigation menu"
                    variants={sidebarVariant}
                    initial="hidden"
                    animate="show"
                    exit="exit"
                    className="fixed top-0 left-0 z-50 h-screen w-80 max-w-[85vw] text-[#3B0F0F] flex flex-col overflow-hidden bg-[#FAF5ED] border-r border-[#E8DFC9] shadow-[12px_0_50px_rgba(59,15,15,0.25)]"
                >
                    <SidebarInner
                        currentLang={currentLang}
                        setLang={setLang}
                        t={t}
                        currentUser={currentUser}
                        filteredItems={filteredItems}
                        isActive={isActive}
                        handleNavClick={handleNavClick}
                        onLoginClick={onLoginClick}
                        onSevaClick={onSevaClick}
                        logout={logout}
                        setIsOpen={setIsOpen}
                        onSetView={onSetView}
                        animateItems={true}
                        showClose
                    />
                </motion.aside>
            )}
        </AnimatePresence>
    );
};

/* ─── Shared inner content ─────────────────────────────────────────────── */

interface InnerProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
    t: I18nContent;
    currentUser: User | null;
    filteredItems: NavItem[];
    isActive: (id: string) => boolean;
    handleNavClick: (item: NavItem) => void;
    onLoginClick: () => void;
    onSevaClick: () => void;
    logout: () => void;
    setIsOpen: (open: boolean) => void;
    onSetView: (view: string) => void;
    animateItems?: boolean;
    showClose?: boolean;
}

const SidebarInner = ({
    currentLang, setLang, t, currentUser, filteredItems,
    isActive, handleNavClick, onLoginClick, onSevaClick,
    logout, setIsOpen, onSetView, animateItems, showClose,
}: InnerProps) => {
    return (
        <>
            {/* Logo Area */}
            <div className="p-5 flex items-center gap-3 flex-shrink-0 border-b border-[#E8DFC9] bg-[#FAF5ED]">
                <div
                    onClick={() => { onSetView(''); setIsOpen(false); }}
                    className="cursor-pointer flex-shrink-0"
                    title="Dharma Setu — Home"
                >
                    <DharmaLogo size="md" />
                </div>

                <div className="min-w-0 flex-1 cursor-pointer" onClick={() => { onSetView(''); setIsOpen(false); }}>
                    <h1 className="leading-none">
                        <BrandWordmark height={20} />
                    </h1>
                    <p className="text-xs text-[#422B1C] font-serif tracking-[0.2em] uppercase truncate mt-1">
                        {BRAND_TAGLINE}
                    </p>
                </div>

                {showClose && (
                    <button
                        onClick={() => setIsOpen(false)}
                        className="p-2 text-[#8D6E63] hover:text-[#3B0F0F] rounded-lg hover:bg-stone-200/50 transition-colors flex-shrink-0"
                        aria-label="Close sidebar"
                    >
                        <Icon name="x" className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto py-3 px-3 scrollbar-thin scrollbar-thumb-amber-700/20 scrollbar-track-transparent">
                <motion.div
                    className="space-y-1"
                    variants={staggerParent}
                    initial="hidden"
                    animate="show"
                >
                    {filteredItems.map((item) => {
                        const active = isActive(item.id);
                        return (
                            <motion.div key={item.id} variants={navItemVariant}>
                                <NavButton
                                    item={item}
                                    soonLabel={t.menuSoon}
                                    active={active}
                                    onClick={() => handleNavClick(item)}
                                />
                            </motion.div>
                        );
                    })}
                </motion.div>
            </nav>

            {/* Bottom Section */}
            <motion.div
                className="flex-shrink-0 p-4 space-y-3 border-t border-[#E8DFC9] bg-[#FAF5ED]"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
            >
                {/* Seva Button matching reference deep maroon pill */}
                <motion.button
                    onClick={onSevaClick}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-serif font-bold text-white bg-[#6B1717] hover:bg-[#801C1C] border border-amber-400/30 shadow-md transition-all active:scale-95 cursor-pointer relative overflow-hidden"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                >
                    <Icon name="heart-hand" className="w-4 h-4 text-amber-300" />
                    <span>{t.navSeva || 'Offer Seva'}</span>
                </motion.button>

                {/* Language Switcher */}
                <div className="flex items-center justify-between px-1">
                    <LanguageSwitcher currentLang={currentLang} setLang={setLang} />
                    {currentUser && <NotificationBell />}
                </div>

                {/* User Section */}
                <AnimatePresence mode="wait">
                    {currentUser ? (
                        <div className="bg-white/90 border border-[#E8DFC9] rounded-2xl p-3 shadow-xs">
                            <div className="flex items-center gap-3 mb-3">
                                <img
                                    src={currentUser.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name)}&background=random`}
                                    alt={currentUser.name}
                                    className="w-9 h-9 rounded-full object-cover flex-shrink-0 border-2 border-amber-400/50 shadow-xs"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-serif font-bold text-[#3B0F0F] truncate">{currentUser.name}</p>
                                    <p className="text-xs text-[#8D6E63] truncate">{currentUser.email}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { onSetView('settings'); setIsOpen(false); }}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-serif font-semibold text-[#5D4037] hover:text-[#3B0F0F] bg-[#FAF5ED] hover:bg-[#F3EAD8] rounded-xl transition-colors border border-[#E8DFC9] cursor-pointer"
                                >
                                    <Icon name="settings" className="w-3.5 h-3.5 text-[#8C6D35]" />
                                    <span>{t.navSettings}</span>
                                </button>
                                <button
                                    onClick={logout}
                                    className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-serif font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors border border-rose-200 cursor-pointer"
                                >
                                    <Icon name="log-out" className="w-3.5 h-3.5" />
                                    <span>{t.logout}</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            onClick={onLoginClick}
                            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full text-sm font-serif font-bold text-[#3B0F0F] bg-white border border-[#E8DFC9] hover:border-[#D4AF37]/60 hover:bg-[#FAF5ED] transition-all shadow-xs active:scale-95 cursor-pointer"
                        >
                            <Icon name="user-circle" className="w-4 h-4 text-[#8C6D35]" />
                            <span>{t.login}</span>
                        </button>
                    )}
                </AnimatePresence>
            </motion.div>
        </>
    );
};

/* ─── Individual Nav Button ─────────────────────────────────────────────── */

const NavButton = ({
    item,
    active,
    onClick,
    soonLabel,
}: { item: NavItem; active: boolean; onClick: () => void; soonLabel: string }) => {
    const [view, sub] = item.id.split('/');
    const soon = !item.isModal && !isLive(view, sub ?? null);
    const className = `w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-sm font-serif transition-all relative overflow-hidden group cursor-pointer ${
        active
            ? 'bg-[#6B1717] text-white font-bold shadow-md border border-amber-400/30'
            : 'text-[#5D4037] hover:text-[#3B0F0F] hover:bg-[#F3EAD8]/80'
    }`;
    const content = (
        <>
            <div className={`flex-shrink-0 transition-transform ${active ? 'text-amber-300 scale-110' : 'text-[#8C6D35] group-hover:scale-105'}`}>
                <Icon
                    name={item.icon}
                    className="w-[18px] h-[18px]"
                />
            </div>

            <span className="truncate relative z-10 text-[13px]">{item.label}</span>

            {item.adminOnly && (
                <span className="ml-auto text-xs bg-amber-100 text-[#8C6D35] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-amber-300/40">
                    Admin
                </span>
            )}

            {soon && !active && (
                <span className="ml-auto text-xs bg-[#F3EAD8] text-[#6B4F2A] px-2 py-0.5 rounded-full font-semibold tracking-wide border border-[#E8DFC9]">
                    {soonLabel}
                </span>
            )}

            {active && (
                <span className="ml-auto text-amber-300 text-xs" aria-hidden="true">🪷</span>
            )}
        </>
    );

    // Modal items are buttons; pages are real links so they can open in a new tab and be crawled.
    if (item.isModal) {
        return (
            <motion.button onClick={onClick} className={className} whileTap={{ scale: 0.98 }}>
                {content}
            </motion.button>
        );
    }
    return (
        <motion.a
            href={routeToPath(item.id === 'home' ? 'home' : item.id)}
            onClick={(e: React.MouseEvent) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
                e.preventDefault();
                onClick();
            }}
            className={className}
            whileTap={{ scale: 0.98 }}
            aria-current={active ? 'page' : undefined}
        >
            {content}
        </motion.a>
    );
};

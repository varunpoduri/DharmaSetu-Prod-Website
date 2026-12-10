import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { I18nContent } from '../types';
import { routeToPath, navigate, navigateToSection, sectionHref } from '../routes';
import { NAV_SECTIONS, type PageSection } from '../navSections';
import { useHashRouter } from '../hooks/useHashRouter';
import { useAuth } from '../contexts/AuthContext';
import { SacredIcon, type SacredIconName } from './sacred';

/* ─── Site map shared by the header mega-menu, the mobile menu and the footer ─── */

export interface MenuPage {
    /** Internal view name (see routes.ts). */
    view: string;
    /** Optional sub-route, e.g. `bookings` for My sankalpas. */
    id?: string;
    label: string;
    icon: SacredIconName;
    /** One line shown under the page name in the dropdown. */
    blurb: string;
}

type Labels = Partial<I18nContent> | undefined;

/** Every live page, in the same order as the mobile menu. */
export const getMenuPages = (t?: Labels): Record<string, MenuPage> => ({
    home: { view: 'home', label: t?.navHome || 'Home', icon: 'griha', blurb: 'Today’s verse, temples, sevas and festivals.' },
    divyaMarga: { view: 'divyaMarga', label: t?.menuParokshaSeva || 'Paroksha Seva', icon: 'diya', blurb: 'Book poojas and sevas at temples, with sankalpa in your name.' },
    mart: { view: 'mart', label: t?.menuDharmaMart || 'Dharma Mart', icon: 'cart-thali', blurb: 'Pooja samagri, prasadam and satvik goods.' },
    knowledge: { view: 'knowledge', label: t?.menuDharmaGurukul || 'Dharma Gurukul', icon: 'palm-leaf-manuscript', blurb: 'Courses, stories and texts on Sanatana Dharma.' },
    library: { view: 'library', label: t?.menuVedicScriptures || 'Vedic Scriptures', icon: 'scroll', blurb: 'Vedas, Upanishads, Upavedas, Agamas and the darshanas.' },
    meditationZone: { view: 'meditationZone', label: t?.menuMeditationZone || 'Meditation Zone', icon: 'meditation', blurb: 'Guided dhyana and pranayama sessions.' },
    chantingZone: { view: 'chantingZone', label: t?.chantingZoneTitle || 'Chanting Zone', icon: 'mala', blurb: 'Mantras and slokas with meaning and a japa counter.' },
    dailySadhana: { view: 'dailySadhana', label: t?.menuDailySadhana || 'Daily Sadhana', icon: 'sunrise', blurb: 'A short daily practice and your streak.' },
    panchang: { view: 'panchang', label: t?.menuPanchang || 'Panchang & Muhurat', icon: 'calendar-panchang', blurb: 'Today’s tithi, nakshatra and muhurat.' },
    satsang: { view: 'satsang', label: t?.menuSatsang || 'Satsang Community', icon: 'sangha', blurb: 'Circles, discussions and live chat with fellow devotees.' },
});

/** Modules that are not open yet (shown as plain text, never as dead links). */
export const getComingSoonModules = (t?: Labels): string[] =>
    [
        t?.menuDivyaDarshan || 'Divya Darshan',
        t?.menuPoojaServices || 'Pooja Services',
        t?.menuYatraPlanner || 'Yatra Planner',
        t?.menuTempleRestoration || 'Temple Restoration',
        t?.menuStateSanctuary || 'State Sanctuary',
    ];

/** Sections of a page for the dropdowns (empty when the page lists none). */
export const sectionsFor = (view: string): PageSection[] => NAV_SECTIONS[view] ?? [];

/* ─── Helpers ─────────────────────────────────────────────────────────── */

const isPlainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1);

const isViewActive = (view: string, current: string) =>
    view === 'home' ? current === 'home' || current === '' : current === view;

type Variant = 'light' | 'dark';
type Align = 'start' | 'end' | 'center';

interface MenuEntry {
    key: string;
    label: string;
    /** Single page: the label links to it, and its sections open in the dropdown. */
    page?: MenuPage;
    /** Group of pages (Learn, Practice). */
    pages?: MenuPage[];
    /** The "More" menu. */
    more?: boolean;
    align: Align;
}

export interface MegaMenuProps {
    /** `light` for the parchment header, `dark` for the maroon home hero bar. */
    variant?: Variant;
    /** Translated labels (optional; English is used otherwise). */
    t?: Partial<I18nContent>;
    className?: string;
}

/**
 * Desktop site navigation: every page from the mobile menu, grouped, each with a dropdown of
 * that page's sections (from NAV_SECTIONS). Opens on hover and on click / Enter / ArrowDown;
 * closes on Escape, outside click or when focus leaves. Self-contained, so it can sit in the
 * site header or in the home hero bar.
 */
export const MegaMenu: React.FC<MegaMenuProps> = ({ variant = 'light', t, className = '' }) => {
    const { view } = useHashRouter();
    const [openKey, setOpenKey] = useState<string | null>(null);
    const openedBy = useRef<'hover' | 'click' | null>(null);
    const closeTimer = useRef<number | undefined>(undefined);
    const rootRef = useRef<HTMLElement>(null);
    const baseId = useId();

    const pages = getMenuPages(t);
    const entries: MenuEntry[] = [
        { key: 'home', label: pages.home.label, page: pages.home, align: 'start' },
        { key: 'divyaMarga', label: pages.divyaMarga.label, page: pages.divyaMarga, align: 'start' },
        { key: 'mart', label: pages.mart.label, page: pages.mart, align: 'start' },
        { key: 'learn', label: 'Learn', pages: [pages.knowledge, pages.library], align: 'start' },
        { key: 'practice', label: 'Practice', pages: [pages.meditationZone, pages.chantingZone, pages.dailySadhana, pages.panchang], align: 'center' },
        { key: 'satsang', label: 'Satsang', page: pages.satsang, align: 'end' },
        { key: 'more', label: 'More', more: true, align: 'end' },
    ];

    const close = useCallback(() => {
        window.clearTimeout(closeTimer.current);
        openedBy.current = null;
        setOpenKey(null);
    }, []);

    // Close on outside click and whenever the page changes.
    useEffect(() => {
        if (!openKey) return;
        const onPointerDown = (e: PointerEvent) => {
            if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
        };
        document.addEventListener('pointerdown', onPointerDown);
        return () => document.removeEventListener('pointerdown', onPointerDown);
    }, [openKey, close]);
    useEffect(() => { close(); }, [view, close]);
    useEffect(() => () => window.clearTimeout(closeTimer.current), []);

    const go = (target: () => void) => (e: React.MouseEvent) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        close();
        target();
    };

    const triggerBase =
        'inline-flex min-h-10 cursor-pointer items-center gap-1 rounded-md px-2.5 text-[15px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';
    const triggerTone = (active: boolean, open: boolean) =>
        variant === 'dark'
            ? `${active || open ? 'text-ds-gold' : 'text-ds-parchment/85 hover:text-ds-gold'} focus-visible:outline-ds-gold`
            : `${active ? 'text-ds-gold-ink' : open ? 'text-ds-maroon' : 'text-ds-text-muted hover:text-ds-maroon'} focus-visible:outline-ds-maroon`;

    return (
        <nav ref={rootRef} aria-label="Main sections" className={`relative ${className}`}>
            <ul className="flex items-center gap-0.5">
                {entries.map(entry => {
                    const sections = entry.page ? sectionsFor(entry.page.view) : [];
                    const hasPanel = !!(entry.pages || entry.more || sections.length > 0);
                    const active = entry.page
                        ? isViewActive(entry.page.view, view)
                        : entry.pages
                            ? entry.pages.some(p => isViewActive(p.view, view))
                            : ['privacy', 'explore'].includes(view);
                    const isOpen = openKey === entry.key;
                    const panelId = `${baseId}-${entry.key}`;
                    const triggerId = `${baseId}-${entry.key}-trigger`;

                    const openNow = (how: 'hover' | 'click') => {
                        window.clearTimeout(closeTimer.current);
                        if (openKey !== entry.key || how === 'click') openedBy.current = how;
                        setOpenKey(entry.key);
                    };
                    const focusFirst = () => {
                        window.requestAnimationFrame(() => {
                            document.getElementById(panelId)?.querySelector<HTMLElement>('a[href], button')?.focus();
                        });
                    };
                    const onTriggerClick = () => {
                        if (isOpen && openedBy.current === 'hover') { openedBy.current = 'click'; return; }
                        if (isOpen) close();
                        else openNow('click');
                    };
                    const onTriggerKeyDown = (e: React.KeyboardEvent) => {
                        if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            openNow('click');
                            focusFirst();
                        }
                    };

                    const underline = active
                        ? `after:absolute after:inset-x-2.5 after:-bottom-0.5 after:h-[2px] after:rounded-full ${variant === 'dark' ? 'after:bg-ds-gold' : 'after:bg-ds-gold'}`
                        : '';

                    return (
                        <li
                            key={entry.key}
                            className={entry.align === 'center' ? '' : 'relative'}
                            onPointerEnter={e => { if (hasPanel && e.pointerType === 'mouse') openNow('hover'); }}
                            onPointerLeave={e => {
                                if (!hasPanel || e.pointerType !== 'mouse' || openedBy.current === 'click') return;
                                window.clearTimeout(closeTimer.current);
                                closeTimer.current = window.setTimeout(() => setOpenKey(k => (k === entry.key ? null : k)), 140);
                            }}
                            onBlur={e => {
                                if (isOpen && !e.currentTarget.contains(e.relatedTarget as Node | null)) close();
                            }}
                            onKeyDown={e => {
                                if (e.key === 'Escape' && isOpen) {
                                    e.stopPropagation();
                                    close();
                                    document.getElementById(triggerId)?.focus();
                                }
                            }}
                        >
                            {entry.page ? (
                                <span className="relative flex items-center">
                                    <a
                                        id={hasPanel ? undefined : triggerId}
                                        href={routeToPath(entry.page.view)}
                                        aria-current={active ? 'page' : undefined}
                                        onClick={go(() => navigate(entry.page!.view))}
                                        className={`relative ${triggerBase} ${hasPanel ? 'pr-1' : ''} ${triggerTone(active, isOpen)} ${underline}`}
                                    >
                                        {entry.label}
                                    </a>
                                    {hasPanel && (
                                        <button
                                            id={triggerId}
                                            type="button"
                                            aria-haspopup="true"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            aria-label={`${entry.label} sections`}
                                            onClick={onTriggerClick}
                                            onKeyDown={onTriggerKeyDown}
                                            className={`flex h-10 w-6 cursor-pointer items-center justify-center rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 ${triggerTone(false, isOpen)}`}
                                        >
                                            <Chevron open={isOpen} />
                                        </button>
                                    )}
                                </span>
                            ) : (
                                <button
                                    id={triggerId}
                                    type="button"
                                    aria-haspopup="true"
                                    aria-expanded={isOpen}
                                    aria-controls={panelId}
                                    onClick={onTriggerClick}
                                    onKeyDown={onTriggerKeyDown}
                                    className={`relative ${triggerBase} ${triggerTone(active, isOpen)} ${underline}`}
                                >
                                    {entry.label}
                                    <Chevron open={isOpen} />
                                </button>
                            )}

                            {hasPanel && isOpen && (
                                <div
                                    className={`absolute top-full z-50 w-max max-w-[calc(100vw-2rem)] pt-2 ${
                                        entry.align === 'end' ? 'right-0' : entry.align === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0'
                                    }`}
                                >
                                    <div
                                        id={panelId}
                                        role="region"
                                        aria-labelledby={triggerId}
                                        onKeyDown={e => moveFocus(e, panelId)}
                                        className="ds-mega-panel relative overflow-hidden rounded-2xl border border-ds-border bg-ds-parchment text-ds-text shadow-[0_18px_40px_-18px_rgba(59,15,15,0.35)]"
                                    >
                                        <span aria-hidden="true" className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
                                        {entry.page && (
                                            <PagePanel page={entry.page} sections={sections} go={go} />
                                        )}
                                        {entry.pages && <GroupPanel pages={entry.pages} go={go} currentView={view} />}
                                        {entry.more && <MorePanel t={t} go={go} />}
                                    </div>
                                </div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

/* ─── Panels ──────────────────────────────────────────────────────────── */

type Go = (target: () => void) => (e: React.MouseEvent) => void;

const SECTION_LINK =
    'group/section flex min-h-9 items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-ds-text-muted transition-colors hover:bg-[#F3EAD8] hover:text-ds-gold-ink focus-visible:bg-[#F3EAD8] focus-visible:text-ds-gold-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ds-maroon';

const SectionLink: React.FC<{ view: string; section: PageSection; go: Go }> = ({ view, section, go }) => (
    <a href={sectionHref(view, section.id)} onClick={go(() => navigateToSection(view, section.id))} className={SECTION_LINK}>
        <span aria-hidden="true" className="h-1 w-1 shrink-0 rotate-45 bg-ds-gold transition-transform group-hover/section:scale-150" />
        <span className="truncate">{section.label}</span>
    </a>
);

/** Page name, icon and one-line description, linking to the page itself. */
const PageHeading: React.FC<{ page: MenuPage; go: Go; active?: boolean }> = ({ page, go, active }) => (
    <a
        href={routeToPath(page.view, page.id)}
        onClick={go(() => navigate(page.view, page.id))}
        aria-current={active ? 'page' : undefined}
        className="group/page flex items-start gap-3 rounded-xl p-2 transition-colors hover:bg-white focus-visible:bg-white focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-ds-maroon"
    >
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ds-border bg-white text-ds-gold-ink transition-colors group-hover/page:border-ds-gold group-hover/page:text-ds-maroon">
            <SacredIcon name={page.icon} size={18} />
        </span>
        <span className="min-w-0">
            <span className="block font-heading text-lg font-semibold leading-tight text-ds-text group-hover/page:text-ds-maroon">{page.label}</span>
            <span className="mt-0.5 block text-xs leading-snug text-ds-text-muted">{page.blurb}</span>
        </span>
    </a>
);

const PagePanel: React.FC<{ page: MenuPage; sections: PageSection[]; go: Go }> = ({ page, sections, go }) => {
    const cols = sections.length > 10 ? 3 : sections.length > 5 ? 2 : 1;
    const width = cols === 3 ? 'w-[min(40rem,calc(100vw-2rem))]' : cols === 2 ? 'w-[28rem]' : 'w-[18rem]';
    const grid = cols === 3 ? 'grid-cols-3' : cols === 2 ? 'grid-cols-2' : 'grid-cols-1';
    return (
        <div className={`${width} p-3`}>
            <PageHeading page={page} go={go} />
            <p className="mx-2 mt-3 border-t border-ds-border pt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold-ink">On this page</p>
            <ul className={`mt-1.5 grid ${grid} gap-x-2`}>
                {sections.map(s => (
                    <li key={s.id}><SectionLink view={page.view} section={s} go={go} /></li>
                ))}
            </ul>
        </div>
    );
};

const GroupPanel: React.FC<{ pages: MenuPage[]; go: Go; currentView: string }> = ({ pages, go, currentView }) => (
    // Four pages sit in one row from xl; below that they wrap to 2 x 2 so the panel fits at 1024px.
    <div className={`grid gap-x-1 gap-y-3 p-3 ${pages.length > 2 ? 'grid-cols-[repeat(2,14rem)] xl:grid-cols-[repeat(4,14rem)]' : 'grid-cols-[repeat(2,14rem)]'}`}>
        {pages.map((page, i) => {
            const sections = sectionsFor(page.view);
            const divider = i % 2 === 1 ? 'border-l border-ds-border pl-1' : i > 0 ? 'xl:border-l xl:border-ds-border xl:pl-1' : '';
            return (
                <div key={page.view} className={divider}>
                    <PageHeading page={page} go={go} active={isViewActive(page.view, currentView)} />
                    {sections.length > 0 && (
                        <ul className="mt-2 space-y-0.5 pl-1">
                            {sections.map(s => (
                                <li key={s.id}><SectionLink view={page.view} section={s} go={go} /></li>
                            ))}
                        </ul>
                    )}
                </div>
            );
        })}
    </div>
);

const MorePanel: React.FC<{ t?: Partial<I18nContent>; go: Go }> = ({ t, go }) => {
    const { currentUser } = useAuth();
    const links: { label: string; view: string; id?: string; icon: SacredIconName }[] = [
        { label: 'My sankalpas', view: 'divyaMarga', id: 'bookings', icon: 'sankalpa' },
        { label: 'All sections', view: 'explore', icon: 'compass-mandala' },
        { label: 'Privacy policy', view: 'privacy', icon: 'shanti' },
        ...(currentUser?.role === 'admin' ? [{ label: t?.navDashboard || 'Dashboard', view: 'dashboard', icon: 'yantra' as SacredIconName }] : []),
    ];
    return (
        <div className="grid w-[30rem] grid-cols-2 gap-1 p-3">
            <div>
                <p className="px-2.5 pb-1.5 pt-1 font-heading text-base font-semibold text-ds-text">Your Dharma Setu</p>
                <ul className="space-y-0.5">
                    {links.map(l => (
                        <li key={l.label}>
                            <a href={routeToPath(l.view, l.id)} onClick={go(() => navigate(l.view, l.id))} className={SECTION_LINK}>
                                <SacredIcon name={l.icon} size={16} className="shrink-0 text-ds-gold-ink" />
                                <span>{l.label}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="rounded-xl bg-white/70 p-2">
                <p className="px-0.5 pb-1.5 pt-1 font-heading text-base font-semibold text-ds-text">{t?.menuComingSoon || 'Coming soon'}</p>
                <ul className="space-y-1">
                    {getComingSoonModules(t).map(label => (
                        <li key={label} className="flex items-center justify-between gap-2 px-0.5 py-1 text-sm text-ds-text-muted">
                            <span className="truncate">{label}</span>
                            <span className="shrink-0 rounded-full border border-ds-border px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide text-ds-gold-ink">
                                {t?.menuSoon || 'Soon'}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

const Chevron: React.FC<{ open: boolean }> = ({ open }) => (
    <svg
        aria-hidden="true"
        viewBox="0 0 12 12"
        width="12"
        height="12"
        className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
    >
        <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

/** Arrow keys move between the links inside an open panel. */
const moveFocus = (e: React.KeyboardEvent, panelId: string) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return;
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const items = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button'));
    if (!items.length) return;
    e.preventDefault();
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next =
        e.key === 'Home' ? 0
            : e.key === 'End' ? items.length - 1
                : e.key === 'ArrowDown' ? (i + 1) % items.length
                    : (i - 1 + items.length) % items.length;
    items[next].focus();
};

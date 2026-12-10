import React from 'react';
import { DharmaLogo, BrandWordmark, BRAND_TAGLINE } from './DharmaLogo';
import { Language, type I18nContent } from '../types';
import { navigate, navigateToSection, routeToPath, sectionHref } from '../routes';
import { getMenuPages, getComingSoonModules, sectionsFor } from './MegaMenu';

interface FooterProps {
    t: I18nContent;
    /** Pass both to show the language choice in the bottom bar. */
    currentLang?: Language;
    setLang?: (lang: Language) => void;
}

interface FooterPage {
    view: string;
    id?: string;
    label: string;
    /** How many of the page's sections (NAV_SECTIONS) to list under it. */
    sections?: number;
}

const CONTACT_EMAIL = 'privacy@dharmasetu.com';

const LANGUAGES = [
    { id: Language.EN, label: 'English', lang: 'en' },
    { id: Language.HI, label: 'हिन्दी', lang: 'hi' },
    { id: Language.TE, label: 'తెలుగు', lang: 'te' },
];

const isPlainClick = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1);

/** Slim site footer: brand row, five link columns (every live page and its key sections), legal bar. */
export const Footer = ({ t, currentLang, setLang }: FooterProps) => {
    const pages = getMenuPages(t);
    const columns: { heading: string; pages: FooterPage[] }[] = [
        {
            heading: 'Seva and shop',
            pages: [
                { ...pages.divyaMarga, sections: 3 },
                // Its own address (/my-bookings), unless the page already lists it as a section.
                ...(sectionsFor('divyaMarga').slice(0, 3).some(s => /sankalpa/i.test(s.id))
                    ? []
                    : [{ view: 'divyaMarga', id: 'bookings', label: 'My sankalpas' }]),
                { ...pages.mart, sections: 3 },
            ],
        },
        {
            heading: 'Learn',
            pages: [{ ...pages.knowledge, sections: 3 }, { ...pages.library, sections: 3 }],
        },
        {
            heading: 'Practice',
            pages: [{ ...pages.meditationZone, sections: 3 }, { ...pages.chantingZone, sections: 3 }],
        },
        {
            heading: 'Every day',
            pages: [
                { ...pages.dailySadhana, sections: 2 },
                { view: 'panchang', label: 'Today’s Panchang', sections: 3 },
            ],
        },
        {
            heading: 'Dharma Setu',
            pages: [
                { ...pages.home, sections: 3 },
                { ...pages.satsang, sections: 2 },
                { view: 'explore', label: 'All sections' },
                { view: 'privacy', label: 'Privacy policy' },
            ],
        },
    ];

    const go = (view: string, id?: string, section?: string) => (e: React.MouseEvent) => {
        if (!isPlainClick(e)) return;
        e.preventDefault();
        if (section) navigateToSection(view, section);
        else navigate(view, id);
    };

    return (
        <footer id="contact" className="border-t border-ds-gold/40 bg-ds-darkpink text-ds-parchment">
            <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
                <h2 className="sr-only">{t.heroTitle || 'Dharma Setu'}</h2>

                {/* Brand row */}
                <div className="flex flex-col gap-3 border-b border-ds-gold/20 py-5 md:flex-row md:items-center md:justify-between">
                    <a
                        href="/"
                        onClick={go('home')}
                        aria-label="Dharma Setu home"
                        className="flex items-center gap-3 rounded-md"
                    >
                        <DharmaLogo size="sm" tone="onDark" />
                        <BrandWordmark height={15} tone="onDark" />
                        <span aria-hidden="true" className="hidden h-4 w-px bg-ds-gold/40 sm:block" />
                        <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-ds-gold sm:inline">{BRAND_TAGLINE}</span>
                    </a>
                    <p className="text-sm text-ds-parchment/80">
                        <span lang="sa" className="font-deva text-ds-parchment/95">धर्मो रक्षति रक्षितः</span>
                        <span aria-hidden="true" className="mx-2 text-ds-gold/60">·</span>
                        <span className="italic">Dharma protects those who protect it.</span>
                    </p>
                </div>

                {/* Links */}
                <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-6 py-6 sm:grid-cols-3 lg:grid-cols-5">
                    {columns.map(col => (
                        <div key={col.heading}>
                            <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold">{col.heading}</h3>
                            <ul className="mt-2.5 space-y-2 text-sm">
                                {col.pages.map(page => {
                                    const sections = page.sections ? sectionsFor(page.view).slice(0, page.sections) : [];
                                    return (
                                        <li key={`${page.view}/${page.id ?? ''}`}>
                                            <a href={routeToPath(page.view, page.id)} onClick={go(page.view, page.id)} className="footer-link font-medium">
                                                {page.label}
                                            </a>
                                            {sections.length > 0 && (
                                                <ul className="mt-1 hidden space-y-0.5 border-l border-ds-gold/20 pl-2.5 text-[13px] sm:block">
                                                    {sections.map(s => (
                                                        <li key={s.id}>
                                                            <a href={sectionHref(page.view, s.id)} onClick={go(page.view, undefined, s.id)} className="footer-link !text-ds-parchment/65 hover:!text-ds-ivory">
                                                                {s.label}
                                                            </a>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                        </li>
                                    );
                                })}
                                {col.heading === 'Dharma Setu' && (
                                    <li>
                                        <a href={`mailto:${CONTACT_EMAIL}`} className="footer-link font-medium">Contact us</a>
                                    </li>
                                )}
                            </ul>
                        </div>
                    ))}
                </nav>

                <p className="pb-4 text-xs text-ds-parchment/60">
                    <span className="font-semibold text-ds-parchment/75">{t.menuComingSoon || 'Coming soon'}:</span>{' '}
                    {getComingSoonModules(t).join(' · ')}
                </p>

                {/* Legal bar */}
                <div className="flex flex-col gap-2 border-t border-ds-gold/20 py-3 text-xs text-ds-parchment/65 sm:flex-row sm:items-center sm:justify-between">
                    <p>&copy; {new Date().getFullYear()} Dharma Setu. All rights reserved.</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a href={routeToPath('privacy')} onClick={go('privacy')} className="footer-link">Privacy</a>
                        <span aria-hidden="true" className="text-ds-gold/50">·</span>
                        <a href={`mailto:${CONTACT_EMAIL}`} className="footer-link">Contact</a>
                        {currentLang && setLang && (
                            <>
                                <span aria-hidden="true" className="text-ds-gold/50">·</span>
                                <div role="group" aria-label="Choose language" className="flex items-center gap-2">
                                    {LANGUAGES.map(lang => (
                                        <button
                                            key={lang.id}
                                            type="button"
                                            lang={lang.lang}
                                            onClick={() => setLang(lang.id)}
                                            aria-pressed={currentLang === lang.id}
                                            className={`min-h-6 cursor-pointer rounded px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-gold ${
                                                currentLang === lang.id ? 'font-semibold text-ds-gold' : 'text-ds-parchment/70 hover:text-ds-ivory'
                                            }`}
                                        >
                                            {lang.label}
                                        </button>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </footer>
    );
};

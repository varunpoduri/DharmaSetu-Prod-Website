import React from 'react';
import { DharmaLogo, BRAND_TAGLINE } from './DharmaLogo';
import type { I18nContent } from '../types';
import { navigate, routeToPath, isLive } from '../routes';
import { OrnamentDivider } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface FooterProps {
    t: I18nContent;
}

interface FooterLink {
    label: string;
    route: string;
    id?: string;
}

/** Only live pages are linked. Modules that are not open yet are listed as plain text. */
const COLUMNS: { heading: string; links: FooterLink[] }[] = [
    {
        heading: 'Seva and shop',
        links: [
            { label: 'Paroksha Seva', route: 'divyaMarga' },
            { label: 'My bookings', route: 'divyaMarga', id: 'bookings' },
            { label: 'Dharma Mart', route: 'mart' },
        ],
    },
    {
        heading: 'Learn',
        links: [
            { label: 'Dharma Gurukul', route: 'knowledge' },
            { label: 'Vedic Scriptures', route: 'library' },
        ],
    },
    {
        heading: 'Practice',
        links: [
            { label: 'Meditation Zone', route: 'meditationZone' },
            { label: 'Chanting Zone', route: 'chantingZone' },
            { label: 'Daily Sadhana', route: 'dailySadhana' },
        ],
    },
    {
        heading: 'Dharma Setu',
        links: [
            { label: 'All sections', route: 'explore' },
            { label: 'Privacy policy', route: 'privacy' },
        ],
    },
];

const COMING_SOON = ['Divya Darshan', 'Pooja services', 'Yatras', 'Satsang', 'Temple restoration'];

/** Old content: the pre-redesign footer columns. Every module is linked; unopened ones show a Coming soon page. */
const OLD_COLUMNS: { heading: string; links: FooterLink[] }[] = [
    {
        heading: 'Sacred Pillars',
        links: [
            { label: 'Paroksha Seva', route: 'divyaMarga' },
            { label: 'Dharma Mart', route: 'mart' },
            { label: 'Dharma Gurukul', route: 'knowledge' },
            { label: 'Daily Sadhana', route: 'dailySadhana' },
        ],
    },
    {
        heading: 'Divine Gateways',
        links: [
            { label: 'Divya Darshan', route: 'temples' },
            { label: 'Pooja Services', route: 'poojas' },
            { label: 'Pilgrimage Yatras', route: 'yatras' },
            { label: 'Vedic Scriptures', route: 'library' },
        ],
    },
    {
        heading: 'Spiritual Tools',
        links: [
            { label: 'Bal-Vihar Japa', route: 'chantingZone' },
            { label: 'Chakra Sanctuary', route: 'chakraSanctuary' },
            { label: 'Meditation Zone', route: 'meditationZone' },
            { label: 'Cosmic Alignment', route: 'cosmos' },
        ],
    },
    {
        heading: 'Community & Seva',
        links: [
            { label: 'Temple Restoration', route: 'restorationSanctuary' },
            { label: 'Satsang Community', route: 'satsang' },
            { label: 'State Sanctuary', route: 'stateSanctuary' },
            { label: 'Explore all sections', route: 'explore' },
        ],
    },
];

export const Footer = ({ t }: FooterProps) => {
    const { isOld } = useContentVersion();
    const columns = isOld ? OLD_COLUMNS : COLUMNS;
    const go = (route: string, id?: string) => (e: React.MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(route, id);
    };

    return (
        <footer id="contact" className="border-t border-ds-gold/40 bg-ds-darkpink text-ds-parchment">
            <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6">
                {/* Brand */}
                <div className="flex flex-col items-center text-center">
                    <h2 className="sr-only">{t.heroTitle || 'Dharma Setu'}</h2>
                    <DharmaLogo variant="lockup" tone="onDark" customSize={112} />
                    <p className="mt-5 text-xs font-semibold uppercase tracking-[0.24em] text-ds-gold">{BRAND_TAGLINE}</p>
                    <OrnamentDivider width={200} tone="light" className="mt-6" />
                    <p lang="sa" className="mt-4 font-deva text-base text-ds-parchment/90">धर्मो रक्षति रक्षितः</p>
                    <p className="mt-1 text-sm italic text-ds-parchment/70">Dharma protects those who protect it.</p>
                </div>

                {/* Links */}
                <nav aria-label="Footer" className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-ds-gold/20 pt-10 sm:grid-cols-4">
                    {columns.map(col => (
                        <div key={col.heading}>
                            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-ds-gold">{col.heading}</h3>
                            <ul className="mt-4 space-y-3 text-sm">
                                {col.links.filter(l => isOld || isLive(l.route, l.id ?? null)).map(link => (
                                    <li key={`${link.route}/${link.id ?? ''}`}>
                                        <a href={routeToPath(link.route, link.id)} onClick={go(link.route, link.id)} className="footer-link">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </nav>

                {!isOld && (
                <p className="mt-10 text-center text-xs leading-relaxed text-ds-parchment/60">
                    <span className="font-semibold text-ds-parchment/75">Coming soon:</span> {COMING_SOON.join(' · ')}
                </p>
                )}

                {/* Legal */}
                <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-ds-gold/20 pt-6 text-xs text-ds-parchment/65 sm:flex-row">
                    <p>
                        &copy; {new Date().getFullYear()} Dharma Setu.{' '}
                        {isOld ? 'Bridging Devotion and the Divine. All Rights Reserved.' : 'All rights reserved.'}
                    </p>
                    <p className="flex items-center gap-4">
                        <a href={routeToPath('privacy')} onClick={go('privacy')} className="footer-link">Privacy policy</a>
                        <span aria-hidden="true" className="text-ds-gold/50">·</span>
                        <a href="mailto:privacy@dharmasetu.com" className="footer-link">Contact</a>
                    </p>
                </div>
            </div>
        </footer>
    );
};

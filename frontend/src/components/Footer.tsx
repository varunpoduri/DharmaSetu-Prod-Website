
import React from 'react';
import { Icon } from './Icon';
import { DharmaLogo } from './DharmaLogo';
import type { I18nContent } from '../types';
import { navigate, routeToPath } from '../routes';

interface FooterProps {
    t: I18nContent;
}

export const Footer = ({ t }: FooterProps) => {
    const go = (route: string) => (e: React.MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        navigate(route);
    };

    return (
        <footer id="contact" className="bg-[#2D0B0E] text-[#FFF8E7] border-t-2 border-[#D4AF37]/40 relative overflow-hidden">
            {/* Ambient subtle warm glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="container mx-auto px-4 py-16 relative z-10">
                <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-12">
                    <DharmaLogo size="lg" showGlow={true} className="mb-4" />

                    <h2 className="font-cormorant text-3xl md:text-4xl font-bold text-amber-100 tracking-wide mb-2">
                        {t.heroTitle || 'Dharma Setu'}
                    </h2>
                    <p className="text-xs uppercase tracking-[0.25em] text-amber-300/80 font-serif mb-6">
                        The Bridge Between Faith & Future
                    </p>

                    <div className="flex items-center gap-3 my-2 opacity-70">
                        <div className="w-16 h-px bg-amber-400/40"></div>
                        <span className="text-xs text-amber-300 font-serif italic">धर्मो रक्षति रक्षितः</span>
                        <div className="w-16 h-px bg-amber-400/40"></div>
                    </div>
                    <p className="text-xs text-[#E8DFC9]/70 italic font-serif">
                        &ldquo;Dharma protects those who protect it.&rdquo;
                    </p>
                </div>

                {/* Navigation Links Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto py-8 border-y border-amber-400/20 text-center md:text-left text-sm font-serif">
                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Sacred Pillars</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><a href={routeToPath('divyaMarga')} onClick={go('divyaMarga')} className="footer-link hover:text-amber-300 transition-colors">Paroksha Seva</a></li>
                            <li><a href={routeToPath('mart')} onClick={go('mart')} className="footer-link hover:text-amber-300 transition-colors">Dharma Mart</a></li>
                            <li><a href={routeToPath('knowledge')} onClick={go('knowledge')} className="footer-link hover:text-amber-300 transition-colors">Dharma Gurukul</a></li>
                            <li><a href={routeToPath('divyaMarga/sadhana')} onClick={go('divyaMarga/sadhana')} className="footer-link hover:text-amber-300 transition-colors">Daily Sadhana</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Divine Gateways</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><a href={routeToPath('temples')} onClick={go('temples')} className="footer-link hover:text-amber-300 transition-colors">Divya Darshan</a></li>
                            <li><a href={routeToPath('poojas')} onClick={go('poojas')} className="footer-link hover:text-amber-300 transition-colors">Pooja Services</a></li>
                            <li><a href={routeToPath('yatras')} onClick={go('yatras')} className="footer-link hover:text-amber-300 transition-colors">Pilgrimage Yatras</a></li>
                            <li><a href={routeToPath('library')} onClick={go('library')} className="footer-link hover:text-amber-300 transition-colors">Vedic Scriptures</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Spiritual Tools</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><a href={routeToPath('chantingZone')} onClick={go('chantingZone')} className="footer-link hover:text-amber-300 transition-colors">Bal-Vihar Japa</a></li>
                            <li><a href={routeToPath('chakraSanctuary')} onClick={go('chakraSanctuary')} className="footer-link hover:text-amber-300 transition-colors">Chakra Sanctuary</a></li>
                            <li><a href={routeToPath('meditationZone')} onClick={go('meditationZone')} className="footer-link hover:text-amber-300 transition-colors">Meditation Zone</a></li>
                            <li><a href={routeToPath('cosmos')} onClick={go('cosmos')} className="footer-link hover:text-amber-300 transition-colors">Cosmic Alignment</a></li>
                        </ul>
                    </div>

                    <div>
                        <h4 className="text-amber-200 font-bold text-xs uppercase tracking-widest mb-3">Community & Seva</h4>
                        <ul className="space-y-2 text-[#E8DFC9]/80 text-xs">
                            <li><a href={routeToPath('restorationSanctuary')} onClick={go('restorationSanctuary')} className="footer-link hover:text-amber-300 transition-colors">Temple Restoration</a></li>
                            <li><a href={routeToPath('satsang')} onClick={go('satsang')} className="footer-link hover:text-amber-300 transition-colors">Satsang Community</a></li>
                            <li><a href={routeToPath('stateSanctuary')} onClick={go('stateSanctuary')} className="footer-link hover:text-amber-300 transition-colors">State Sanctuary</a></li>
                            <li><a href={routeToPath('explore')} onClick={go('explore')} className="footer-link hover:text-amber-300 transition-colors">Explore all sections</a></li>
                        </ul>
                    </div>
                </div>

                <div className="pt-8 text-center text-xs text-[#E8DFC9]/60 font-serif">
                    <p>&copy; {new Date().getFullYear()} Dharma Setu. Bridging Devotion and the Divine. All Rights Reserved.</p>
                    <p className="mt-2 flex items-center justify-center gap-4">
                        <a href={routeToPath('privacy')} onClick={go('privacy')} className="footer-link hover:text-amber-300 transition-colors">Privacy Policy</a>
                        <span aria-hidden="true" className="opacity-40">&middot;</span>
                        <a href="mailto:privacy@dharmasetu.com" className="footer-link hover:text-amber-300 transition-colors">Contact</a>
                    </p>
                </div>
            </div>
        </footer>
    );
};

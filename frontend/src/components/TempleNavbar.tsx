import React, { useState } from 'react';
import { PRIMARY_NAV, routeToPath, navigate } from '../routes';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { useToast } from '../contexts/ToastContext';
import { useContentVersion } from '../contexts/ContentVersion';
import { templeAudio } from '../utils/templeAudio';
import { DharmaLogo, BrandWordmark, BRAND_TAGLINE } from './DharmaLogo';
import { SacredIcon } from './sacred';
import { Icon } from './Icon';

interface TempleNavbarProps {
    onNavigate: (path: string) => void;
}

/**
 * Standalone site bar for full-bleed pages. Matches the global Header and the
 * Home hero bar: brand, live sections, one account action. No sound effects.
 * (Old content view restores the tagline, Home and How It Works links, and the temple bell.)
 */
export const TempleNavbar: React.FC<TempleNavbarProps> = ({ onNavigate }) => {
    const { currentUser } = useAuth();
    const { openModal } = useModal();
    const { addToast } = useToast();
    const { isOld } = useContentVersion();
    const firstName = currentUser?.name?.split(' ')[0];
    const [isMuted, setIsMuted] = useState(false);

    const handleRingBell = () => {
        templeAudio.playTempleBell();
        addToast('घण्टानाद: May auspicious energy fill your space and dispel all negativities.', 'success');
    };

    const handleToggleAudio = () => {
        const muted = templeAudio.toggleMute();
        setIsMuted(muted);
        addToast(muted ? 'Temple chimes muted' : 'Temple chimes active: ring the brass bell anytime for sacred resonance.', 'info');
    };

    return (
        <nav aria-label="Main" className="sticky top-0 z-40 w-full border-b border-ds-border bg-ds-parchment">
            <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
                <a
                    href="/"
                    onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); onNavigate('/'); }}
                    aria-label="Dharma Setu home"
                    className="flex items-center gap-3 rounded-md"
                >
                    <DharmaLogo size="md" />
                    {isOld ? (
                        <span className="flex flex-col gap-1">
                            <BrandWordmark height={20} className="hidden sm:inline-block" />
                            <span className="hidden text-[11px] font-semibold uppercase tracking-[0.22em] text-ds-gold-ink sm:block">
                                {BRAND_TAGLINE}
                            </span>
                        </span>
                    ) : (
                        <BrandWordmark height={20} className="hidden sm:inline-block" />
                    )}
                </a>

                <div className="hidden items-center gap-1 md:flex">
                    {PRIMARY_NAV.filter(item => isOld || item.route !== 'home').map(item => (
                        <a
                            key={item.route}
                            href={routeToPath(item.route)}
                            onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate(item.route); }}
                            className="rounded-md px-3 py-2 text-[15px] font-medium text-ds-text-muted transition-colors hover:text-ds-maroon"
                        >
                            {item.label}
                        </a>
                    ))}
                    {isOld && (
                        <button
                            type="button"
                            onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                            className="cursor-pointer rounded-md px-3 py-2 text-[15px] font-medium text-ds-text-muted transition-colors hover:text-ds-maroon"
                        >
                            How It Works
                        </button>
                    )}
                </div>

                {isOld ? (
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={handleRingBell}
                            title="Ring the temple bell"
                            aria-label="Ring the temple bell"
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-ds-border bg-white text-ds-gold-ink transition-colors hover:text-ds-maroon"
                        >
                            <SacredIcon name="bell" size={20} />
                        </button>
                        <button
                            type="button"
                            onClick={handleToggleAudio}
                            title={isMuted ? 'Unmute chimes' : 'Mute chimes'}
                            aria-label={isMuted ? 'Unmute chimes' : 'Mute chimes'}
                            aria-pressed={isMuted}
                            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-ds-text-muted transition-colors hover:text-ds-maroon"
                        >
                            <Icon name={isMuted ? 'volume-off' : 'volume-on'} className="h-4 w-4" />
                        </button>
                        {currentUser ? (
                            <button type="button" onClick={() => onNavigate('/settings')} className="btn-primary btn-sm">
                                {firstName || 'Profile'}
                                <SacredIcon name="kamal" size={16} />
                            </button>
                        ) : (
                            <button type="button" onClick={() => openModal('login')} className="btn-primary btn-sm">
                                Get Started
                            </button>
                        )}
                    </div>
                ) : currentUser ? (
                    <button type="button" onClick={() => onNavigate('/settings')} className="btn-secondary btn-sm">
                        {firstName ? `Profile · ${firstName}` : 'Profile'}
                    </button>
                ) : (
                    <button type="button" onClick={() => openModal('login')} className="btn-secondary btn-sm">
                        Sign in
                    </button>
                )}
            </div>
        </nav>
    );
};

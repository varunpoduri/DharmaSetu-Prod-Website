import React from 'react';
import { PRIMARY_NAV, routeToPath, navigate } from '../routes';
import { useAuth } from '../contexts/AuthContext';
import { useModal } from '../contexts/ModalContext';
import { DharmaLogo, BrandWordmark } from './DharmaLogo';

interface TempleNavbarProps {
    onNavigate: (path: string) => void;
}

/**
 * Standalone site bar for full-bleed pages. Matches the global Header and the
 * Home hero bar: brand, live sections, one account action. No sound effects.
 */
export const TempleNavbar: React.FC<TempleNavbarProps> = ({ onNavigate }) => {
    const { currentUser } = useAuth();
    const { openModal } = useModal();
    const firstName = currentUser?.name?.split(' ')[0];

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
                    <BrandWordmark height={20} className="hidden sm:inline-block" />
                </a>

                <div className="hidden items-center gap-1 md:flex">
                    {PRIMARY_NAV.filter(item => item.route !== 'home').map(item => (
                        <a
                            key={item.route}
                            href={routeToPath(item.route)}
                            onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); navigate(item.route); }}
                            className="rounded-md px-3 py-2 text-[15px] font-medium text-ds-text-muted transition-colors hover:text-ds-maroon"
                        >
                            {item.label}
                        </a>
                    ))}
                </div>

                {currentUser ? (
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

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { navigate, routeToPath } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';
import { SacredIcon } from './sacred';

export const COOKIE_CONSENT_KEY = 'dharma-cookie-consent';
export type CookieChoice = 'accepted' | 'declined';
export const COOKIE_CONSENT_EVENT = 'dharmasetu:cookie-consent';

/** The visitor's stored choice, or null if they have not chosen yet. Old 'true' values count as accepted. */
export const getCookieChoice = (): CookieChoice | null => {
    try {
        const v = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (v === 'accepted' || v === 'true') return 'accepted';
        if (v === 'declined') return 'declined';
    } catch { /* storage unavailable */ }
    return null;
};

interface CookieConsentProps {
    /** Keep the bar out of the way while another first-visit dialog is open. */
    hidden?: boolean;
}

/** Slim bar at the foot of the page with an equal-weight Decline and Accept. */
export const CookieConsent = ({ hidden = false }: CookieConsentProps) => {
    const [choice, setChoice] = useState<CookieChoice | null>(() => getCookieChoice());
    const [ready, setReady] = useState(false);
    const reduceMotion = useReducedMotion();
    const { isOld } = useContentVersion();

    // Appear a moment after the page settles rather than on top of the first paint.
    useEffect(() => {
        const timer = setTimeout(() => setReady(true), 600);
        return () => clearTimeout(timer);
    }, []);

    const decide = (value: CookieChoice) => {
        try { localStorage.setItem(COOKIE_CONSENT_KEY, value); } catch { /* storage unavailable */ }
        setChoice(value);
        window.dispatchEvent(new CustomEvent(COOKIE_CONSENT_EVENT, { detail: value }));
    };

    const visible = ready && !hidden && choice === null;

    return (
        <AnimatePresence>
            {visible && (
                <motion.section
                    aria-label="Cookie preferences"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="fixed inset-x-0 bottom-[60px] z-[90] border-t border-ds-gold/40 bg-ds-darkpink text-ds-parchment md:bottom-0"
                >
                    <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6">
                        <p className="text-[13px] leading-snug text-ds-parchment/90">
                            {isOld ? (
                                <>
                                    <SacredIcon name="kamal" size={16} className="mr-1.5 inline-block -mt-0.5 text-ds-gold" />
                                    This sacred platform uses cookies to preserve your spiritual preferences, daily sankalpas, and authentic experience.{' '}
                                </>
                            ) : (
                                <>We use essential cookies to remember your language and preferences. Optional analytics cookies help us improve the site.{' '}</>
                            )}
                            <a
                                href={routeToPath('privacy')}
                                className="font-semibold text-ds-gold underline underline-offset-4 hover:text-ds-ivory"
                                onClick={e => {
                                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                                    e.preventDefault();
                                    navigate('privacy');
                                }}
                            >
                                {isOld ? 'Learn More' : 'Privacy policy'}
                            </a>
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                            <button type="button" onClick={() => decide('declined')} className="btn-ghost-dark btn-sm flex-1 sm:flex-none">
                                Decline
                            </button>
                            <button type="button" onClick={() => decide('accepted')} className="btn-on-dark btn-sm flex-1 sm:flex-none">
                                Accept
                            </button>
                        </div>
                    </div>
                </motion.section>
            )}
        </AnimatePresence>
    );
};

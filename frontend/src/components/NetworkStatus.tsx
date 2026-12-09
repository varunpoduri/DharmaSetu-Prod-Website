import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import { useContentVersion } from '../contexts/ContentVersion';

/** Thin bar at the top of the page when the connection drops or returns. */
export const NetworkStatus = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [showBanner, setShowBanner] = useState(false);
    const reduceMotion = useReducedMotion();
    const { isOld } = useContentVersion();

    useEffect(() => {
        let hideTimer: ReturnType<typeof setTimeout> | undefined;
        const handleOnline = () => {
            setIsOnline(true);
            setShowBanner(true);
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => setShowBanner(false), 3000);
        };
        const handleOffline = () => {
            clearTimeout(hideTimer);
            setIsOnline(false);
            setShowBanner(true);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            clearTimeout(hideTimer);
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <AnimatePresence>
            {showBanner && (
                <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
                    transition={{ duration: 0.2, ease: 'easeOut' }}
                    className={`fixed inset-x-0 top-0 z-[200] flex items-center justify-center gap-2 border-b px-4 py-2 text-sm font-medium ${
                        isOnline
                            ? 'border-ds-border bg-ds-parchment text-ds-success'
                            : 'border-ds-error/30 bg-ds-error-bg text-ds-error'
                    }`}
                >
                    <Icon name={isOnline ? 'wifi' : 'wifi-off'} className="h-4 w-4" />
                    {isOld
                        ? (isOnline ? 'Back online' : 'You are offline. Some features may not work.')
                        : (isOnline ? 'You are back online.' : 'You are offline. Some sections may not load until the connection returns.')}
                </motion.div>
            )}
        </AnimatePresence>
    );
};

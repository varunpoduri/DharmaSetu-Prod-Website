import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';

const MAX_ENERGY = 100;
const REFILL_DURATION_MS = 6 * 60 * 60 * 1000; // 6 hours

export const AmritCollector = () => {
    const [energy, setEnergy] = useState(0);
    const [isFull, setIsFull] = useState(false);
    const [showRewardParticles, setShowRewardParticles] = useState(false);
    const { addToast } = useToast();

    useEffect(() => {
        // Load last collected time from local storage
        const lastCollectedStr = localStorage.getItem('amrit_last_collected');
        const lastCollectedTime = lastCollectedStr ? parseInt(lastCollectedStr, 10) : Date.now() - (REFILL_DURATION_MS * 0.9); // Default to 90% full for new users

        const updateEnergy = () => {
            const now = Date.now();
            const elapsed = now - lastCollectedTime;

            let percentFull = (elapsed / REFILL_DURATION_MS) * 100;
            if (percentFull >= 100) {
                percentFull = 100;
                setIsFull(true);
            } else {
                setIsFull(false);
            }

            setEnergy(Math.floor(percentFull));
        };

        updateEnergy();
        const interval = setInterval(updateEnergy, 60000); // Check every minute

        return () => clearInterval(interval);
    }, []);

    const handleCollect = () => {
        if (!isFull) {
            addToast(`Amrit is still brewing... Come back in a few hours.`, 'info');
            return;
        }

        // Collect reward
        setShowRewardParticles(true);
        addToast('+50 Dharma Coins Collected! Inner peace expanding.', 'success');

        // Reset timer
        localStorage.setItem('amrit_last_collected', Date.now().toString());
        setEnergy(0);
        setIsFull(false);

        setTimeout(() => setShowRewardParticles(false), 2000);
    };

    return (
        <div className="fixed bottom-[76px] right-4 z-30 flex flex-col items-center md:bottom-32 md:right-6">
            <AnimatePresence>
                {isFull && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.5 }}
                        className="mb-2 rounded-full bg-ds-maroon px-3 py-1 text-xs font-semibold uppercase tracking-widest text-ds-ivory shadow-ds-2"
                    >
                        Collect Now
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                type="button"
                onClick={handleCollect}
                aria-label={isFull ? 'Collect Amrit' : `Amrit is brewing, ${energy}% full`}
                className={`relative w-14 h-14 rounded-full flex items-center justify-center border-2 shadow-ds-2 transition-colors duration-300 ${isFull
                    ? 'bg-ds-parchment border-ds-gold'
                    : 'bg-white border-ds-border hover:border-ds-gold'
                    }`}
            >
                {/* Water level fill background */}
                <div
                    className="absolute bottom-0 left-0 right-0 bg-ds-gold rounded-b-full rounded-t-[40%] transition-all duration-1000 ease-in-out"
                    style={{ height: `${energy}%`, opacity: 0.55 }}
                />

                {/* Glass reflection */}
                <div className="absolute inset-0 rounded-full border-[3px] border-white/40 z-10" />

                {/* Icon mapping */}
                <Icon
                    name="droplet"
                    className={`w-7 h-7 relative z-20 transition-colors ${isFull ? 'text-ds-maroon' : 'text-ds-text-muted'}`}
                />

                {showRewardParticles && (
                    <div className="absolute inset-0 z-30 pointer-events-none">
                        {[...Array(8)].map((_, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 1, scale: 0.5, x: 0, y: 0 }}
                                animate={{
                                    opacity: 0,
                                    scale: 1.5,
                                    x: (Math.random() - 0.5) * 100,
                                    y: (Math.random() - 0.5) * 100 - 50
                                }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className="absolute top-1/2 left-1/2 w-3 h-3 bg-ds-gold rounded-full"
                            />
                        ))}
                    </div>
                )}
            </button>

            {/* Quick progress bar below */}
            <div className="w-12 h-1.5 bg-ds-border rounded-full mt-2 overflow-hidden">
                <div
                    className={`h-full transition-all duration-1000 ${isFull ? 'bg-ds-gold' : 'bg-ds-maroon'}`}
                    style={{ width: `${energy}%` }}
                />
            </div>
            {!isFull && (
                <span className="mt-1 text-xs font-semibold uppercase tracking-wider text-ds-text-muted">{energy}%</span>
            )}
        </div>
    );
};

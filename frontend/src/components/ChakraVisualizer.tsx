import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { SacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

/**
 * A faint lotus that drifts upward. Decorative only; hidden when reduced motion is requested.
 * "Old" (content comparison) restores the original, more visible effect: a turning lotus that
 * fades up to 30% with a random size, drawn as the gold SacredIcon instead of an emoji.
 */
export const FloatingLotus = ({ delay: d }: { delay: number }) => {
    const { isOld } = useContentVersion();
    const oldMotion = useMemo(() => ({
        x: `${Math.random() * 100}%`,
        scale: 0.5 + Math.random() * 0.5,
        turn: 360 * (Math.random() > 0.5 ? 1 : -1),
        duration: 15 + Math.random() * 10,
    }), []);

    if (isOld) {
        return (
            <motion.div
                className="absolute pointer-events-none select-none text-ds-gold motion-reduce:hidden"
                aria-hidden="true"
                initial={{ x: oldMotion.x, y: '110%', rotate: 0, scale: oldMotion.scale }}
                animate={{ y: '-10%', rotate: oldMotion.turn, opacity: [0.1, 0.3, 0.1] }}
                transition={{ duration: oldMotion.duration, delay: d, repeat: Infinity, ease: 'linear' }}
            >
                <SacredIcon name="kamal" size={28} />
            </motion.div>
        );
    }

    return (
        <motion.div
            className="absolute pointer-events-none select-none text-ds-gold motion-reduce:hidden"
            aria-hidden="true"
            initial={{ x: `${(d * 37) % 100}%`, y: '110%', opacity: 0 }}
            animate={{ y: '-10%', opacity: [0, 0.06, 0] }}
            transition={{ duration: 24, delay: d, repeat: Infinity, ease: 'linear' }}
        >
            <SacredIcon name="kamal" size={28} />
        </motion.div>
    );
};

/**
 * A soft, slowly breathing gold halo. Decorative only.
 * "Old" restores the original larger glowing orb (in brand gold rather than amber/orange).
 */
export const BreathingOrb = () => {
    const { isOld } = useContentVersion();

    if (isOld) {
        return (
            <motion.div
                aria-hidden="true"
                className="absolute h-48 w-48 rounded-full bg-gradient-to-br from-ds-gold/20 to-ds-maroon/5 blur-3xl motion-reduce:hidden"
                animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                style={{ top: '20%', left: '50%', transform: 'translateX(-50%)' }}
            />
        );
    }

    return (
        <motion.div
            aria-hidden="true"
            className="absolute h-48 w-48 rounded-full border border-ds-gold/40 motion-reduce:hidden"
            animate={{ scale: [1, 1.04, 1], opacity: [0.25, 0.45, 0.25] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            style={{ top: '20%', left: '50%', transform: 'translateX(-50%)' }}
        />
    );
};

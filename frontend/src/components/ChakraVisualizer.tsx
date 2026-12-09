import React from 'react';
import { motion } from 'motion/react';
import { SacredIcon } from './sacred';

/** A faint lotus that drifts upward. Decorative only; hidden when reduced motion is requested. */
export const FloatingLotus = ({ delay: d }: { delay: number }) => (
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

/** A soft, slowly breathing gold halo. Decorative only. */
export const BreathingOrb = () => (
    <motion.div
        aria-hidden="true"
        className="absolute h-48 w-48 rounded-full border border-ds-gold/40 motion-reduce:hidden"
        animate={{ scale: [1, 1.04, 1], opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ top: '20%', left: '50%', transform: 'translateX(-50%)' }}
    />
);

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { OrnamentDivider } from './sacred';

interface SplashScreenProps {
  onFinished: () => void;
}

/** How long the mark stays before the site appears. Kept short: this is a greeting, not a gate. */
const HOLD_MS = 1600;

/**
 * First-visit greeting: the gold Dharma Setu mark on dark pink, a quiet fade,
 * then the site. Plays once per browser; any click or key continues at once.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  const [leaving, setLeaving] = useState(false);
  const done = useRef(false);
  const reduceMotion = useReducedMotion();

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    // Fallback in case exit animations are paused (background tab): never strand the visitor.
    setTimeout(onFinished, 700);
  }, [onFinished]);

  useEffect(() => {
    const timer = setTimeout(finish, reduceMotion ? 600 : HOLD_MS);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape' || e.key === ' ') finish();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [finish, reduceMotion]);

  return (
    <AnimatePresence onExitComplete={onFinished}>
      {!leaving && (
        <motion.div
          key="splash"
          role="dialog"
          aria-label="Dharma Setu"
          onClick={finish}
          className="fixed inset-0 z-[9999] flex cursor-pointer select-none flex-col items-center justify-center bg-ds-darkpink px-6 text-center"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.45, ease: 'easeOut' }}
        >
          <motion.img
            src="/brand/dharmasetu-logo-gold.webp"
            alt="Dharma Setu"
            width={150}
            height={182}
            draggable={false}
            className="h-auto w-[132px] sm:w-[150px]"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.6, ease: 'easeOut' }}
          />
          <motion.div
            className="mt-7 flex flex-col items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : 0.35 }}
          >
            <OrnamentDivider width={180} tone="light" />
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.28em] text-ds-gold">
              Sanatana Dharma, online
            </p>
          </motion.div>
          <button
            type="button"
            onClick={e => { e.stopPropagation(); finish(); }}
            className="btn-ghost-dark btn-sm absolute bottom-8"
          >
            Continue
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};


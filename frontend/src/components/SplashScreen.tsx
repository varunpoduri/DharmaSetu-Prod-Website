import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { OrnamentDivider, SacredIcon } from './sacred';
import { templeAudio } from '../utils/templeAudio';
import { useContentVersion } from '../contexts/ContentVersion';

interface SplashScreenProps {
  onFinished: () => void;
}

/** How long the mark stays before the site appears. Kept short: this is a greeting, not a gate. */
const HOLD_MS = 1600;

/**
 * First-visit greeting: the gold Dharma Setu mark on dark pink, a quiet fade,
 * then the site. Plays once per browser; any click or key continues at once.
 */
const NewSplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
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


/* ─────────────────────────────────────────────────────────────────────────────
   Restored original splash (shown only with Content: Old). Same 3.8 s progress,
   temple bell on entry, drifting embers and sacred emblem as before the redesign,
   recoloured to the brand palette (gold #E7C056 on dark pink) with no emoji.
   ───────────────────────────────────────────────────────────────────────────── */

const drawEase = [0.16, 1, 0.3, 1] as const;
const GOLD = '#E7C056';
const IVORY = '#FFFDF9';

// Soft golden embers drifting upward (temple deepam and camphor flame glow)
interface EmberParticle {
  id: number;
  left: number;
  bottom: number;
  size: number;
  duration: number;
  delay: number;
  xOffset: number;
  opacity: number;
}

const SacredEmber: React.FC<{ ember: EmberParticle }> = ({ ember }) => (
  <motion.div
    className="absolute rounded-full pointer-events-none"
    style={{
      left: `${ember.left}%`,
      bottom: `${ember.bottom}%`,
      width: ember.size,
      height: ember.size,
      background: `radial-gradient(circle, ${IVORY} 20%, ${GOLD} 70%, transparent 100%)`,
      boxShadow: `0 0 ${ember.size * 2}px rgba(231, 192, 86, 0.8)`,
    }}
    initial={{ y: 0, x: 0, opacity: 0 }}
    animate={{
      y: -420,
      x: [0, ember.xOffset, -ember.xOffset, 0],
      opacity: [0, ember.opacity, ember.opacity * 0.7, 0],
    }}
    transition={{ duration: ember.duration, delay: ember.delay, repeat: Infinity, ease: 'easeInOut' }}
  />
);

/** One stroke of the traced emblem: a gold line with an ivory core. */
const TracedLine: React.FC<{ x1: number; y1: number; x2: number; y2: number; duration: number; delay?: number }> = ({
  x1, y1, x2, y2, duration, delay = 0,
}) => (
  <>
    {[{ stroke: GOLD, w: 8 }, { stroke: IVORY, w: 3.2 }].map(({ stroke, w }) => (
      <motion.line
        key={stroke}
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={stroke}
        strokeWidth={w}
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration, delay, ease: drawEase }}
      />
    ))}
  </>
);

/**
 * SacredVedicEmblem: golden tejas halo, rotating Surya Chakra with 16 rays,
 * counter-rotating eight-petal lotus, traced Swastika and four blooming bindus.
 */
export const SacredVedicEmblem: React.FC<{ size?: number }> = ({ size = 210 }) => (
  <div className="relative flex items-center justify-center select-none" style={{ width: size, height: size }}>
    {/* Golden aura (tejas) */}
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{
        width: size * 1.18,
        height: size * 1.18,
        background: 'radial-gradient(circle, rgba(231,192,86,0.36) 0%, rgba(231,192,86,0.18) 50%, transparent 72%)',
        filter: 'blur(18px)',
      }}
      animate={{ scale: [0.94, 1.14, 0.94], opacity: [0.65, 0.98, 0.65] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    />

    {/* Rotating Surya Chakra: 16 solar rays */}
    <motion.svg
      viewBox="0 0 200 200"
      className="absolute inset-0 w-full h-full pointer-events-none"
      animate={{ rotate: 360 }}
      transition={{ duration: 45, repeat: Infinity, ease: 'linear' }}
    >
      <circle cx="100" cy="100" r="95" fill="none" stroke={GOLD} strokeWidth="1.2" strokeOpacity="0.45" strokeDasharray="3 5" />
      <circle cx="100" cy="100" r="88" fill="none" stroke={GOLD} strokeWidth="1.5" strokeOpacity="0.65" />
      <circle cx="100" cy="100" r="76" fill="none" stroke={GOLD} strokeWidth="1" strokeOpacity="0.4" strokeDasharray="6 6" />
      {Array.from({ length: 16 }).map((_, i) => (
        <g key={i} transform={`rotate(${i * 22.5} 100 100)`}>
          <line x1="100" y1="5" x2="100" y2="15" stroke={GOLD} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.85" />
          <circle cx="100" cy="3.5" r="1.5" fill={IVORY} />
        </g>
      ))}
    </motion.svg>

    {/* Counter-rotating Ashta-Dala Padma (eight-petal lotus) */}
    <motion.svg
      viewBox="0 0 200 200"
      className="absolute inset-0 w-full h-full pointer-events-none"
      animate={{ rotate: -360 }}
      transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.path
          key={i}
          d="M 100 48 C 88 64 86 80 100 88 C 114 80 112 64 100 48 Z"
          fill="rgba(231, 192, 86, 0.08)"
          stroke={GOLD}
          strokeWidth="1.4"
          strokeOpacity="0.65"
          transform={`rotate(${i * 45} 100 100)`}
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.1 * i, ease: drawEase }}
        />
      ))}
    </motion.svg>

    {/* Central Swastika tracing */}
    <svg viewBox="0 0 100 100" className="relative z-10 w-[58%] h-[58%] drop-shadow-[0_0_20px_rgba(231,192,86,0.9)]">
      <TracedLine x1={50} y1={16} x2={50} y2={84} duration={0.65} />
      <TracedLine x1={16} y1={50} x2={84} y2={50} duration={0.65} delay={0.25} />
      <TracedLine x1={50} y1={16} x2={80} y2={16} duration={0.45} delay={0.5} />
      <TracedLine x1={84} y1={50} x2={84} y2={80} duration={0.45} delay={0.65} />
      <TracedLine x1={50} y1={84} x2={20} y2={84} duration={0.45} delay={0.8} />
      <TracedLine x1={16} y1={50} x2={16} y2={20} duration={0.45} delay={0.95} />

      {/* Four bindus: Dharma, Artha, Kama, Moksha */}
      {[
        [33, 33, 1.15],
        [67, 33, 1.25],
        [67, 67, 1.35],
        [33, 67, 1.45],
      ].map(([cx, cy, delay]) => (
        <motion.g
          key={`${cx}-${cy}`}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18, delay }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        >
          <circle cx={cx} cy={cy} r="4.5" fill={GOLD} />
          <circle cx={cx} cy={cy} r="2.5" fill={IVORY} />
        </motion.g>
      ))}

      {/* Central Jyoti bindu */}
      <motion.circle
        cx="50"
        cy="50"
        r="3"
        fill={IVORY}
        animate={{ scale: [1, 1.4, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50px 50px' }}
      />
    </svg>
  </div>
);

const OldSplashScreen: React.FC<SplashScreenProps> = ({ onFinished }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleEnter = useCallback(() => {
    if (isExiting) return;
    try {
      templeAudio.playTempleBell();
    } catch {
      // Audio autoplay policy fallback
    }
    setIsExiting(true);
    setTimeout(() => {
      onFinished();
    }, 550);
  }, [isExiting, onFinished]);

  // Gentle 3.8 s progress bar with automatic entrance
  useEffect(() => {
    const startTime = Date.now();
    const duration = 3800;
    const interval = setInterval(() => {
      const pct = Math.min(((Date.now() - startTime) / duration) * 100, 100);
      setProgress(pct);
      if (pct >= 100) {
        clearInterval(interval);
        handleEnter();
      }
    }, 40);
    return () => clearInterval(interval);
  }, [handleEnter]);

  // 22 ambient golden embers
  const embers: EmberParticle[] = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: Math.random() * 96 + 2,
        bottom: Math.random() * 20,
        size: Math.random() * 3.5 + 2,
        duration: Math.random() * 3 + 4,
        delay: Math.random() * 3,
        xOffset: (Math.random() - 0.5) * 35,
        opacity: Math.random() * 0.45 + 0.35,
      })),
    [],
  );

  return (
    <AnimatePresence>
      {!isExiting && (
        <motion.div
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-between bg-ds-darkpink text-ds-ivory select-none touch-none overflow-hidden"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: 'blur(10px)' }}
          transition={{ duration: 0.55, ease: drawEase }}
        >
          {/* Sanctum radiance */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(circle at 50% 42%, rgba(231,192,86,0.2) 0%, rgba(107,23,23,0.45) 45%, #2A0316 100%)',
            }}
          />

          {/* Floating golden embers */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {embers.map(ember => (
              <SacredEmber key={ember.id} ember={ember} />
            ))}
          </div>

          {/* Top bar: invocation and Skip */}
          <header className="relative z-20 w-full flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8">
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="flex items-center gap-2"
            >
              <span className="font-deva text-xs sm:text-sm tracking-[0.25em] text-ds-gold font-semibold">
                ॥ ॐ श्री गणेशाय नमः ॥
              </span>
            </motion.div>
            <button
              type="button"
              onClick={handleEnter}
              className="btn-ghost-dark btn-sm uppercase tracking-[0.2em]"
              aria-label="Skip to main sanctuary"
            >
              Skip
            </button>
          </header>

          {/* Central presentation */}
          <main className="relative z-10 flex flex-col items-center text-center px-4 max-w-xl my-auto">
            <motion.div
              className="relative mb-5 sm:mb-6"
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: drawEase }}
            >
              <SacredVedicEmblem size={210} />
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}>
              <h1 className="font-heading text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-ds-gold">
                Dharma Setu
              </h1>
              <div className="flex items-center justify-center gap-3 mt-2">
                <div className="w-8 sm:w-14 h-px bg-ds-gold/60" />
                <span className="text-xs sm:text-sm tracking-[0.22em] text-ds-gold uppercase font-semibold">
                  धर्म सेतु  •  Sanatana Digital Sanctuary
                </span>
                <div className="w-8 sm:w-14 h-px bg-ds-gold/60" />
              </div>
            </motion.div>

            <motion.div
              className="mt-4 sm:mt-5 px-4"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              <p className="font-heading text-lg sm:text-2xl font-medium tracking-wide text-ds-ivory leading-snug">
                “The distance between you and the Divine is now zero.”
              </p>
              <p className="mt-1.5 font-deva text-xs sm:text-sm italic text-ds-gold/90 tracking-widest">
                तव च ईश्वरस्य च मध्ये दूरी शून्या जाता
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.65 }}
              className="mt-6 sm:mt-7"
            >
              <button type="button" onClick={handleEnter} className="btn-on-dark btn-lg gap-2.5 uppercase tracking-widest">
                <SacredIcon name="diya" size={18} />
                <span>Enter Sanctuary • प्रवेश करें</span>
              </button>
            </motion.div>
          </main>

          {/* Progress bar and motto */}
          <footer className="relative z-20 w-full max-w-md px-6 pb-6 sm:pb-8 flex flex-col items-center gap-2">
            <div className="w-full h-1 bg-black/30 rounded-full overflow-hidden border border-ds-gold/25">
              <div className="h-full bg-ds-gold rounded-full" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex items-center gap-2 text-xs tracking-widest text-ds-gold/80 uppercase">
              <span className="font-deva">धर्मो रक्षति रक्षितः</span>
              <span>•</span>
              <span>Gateway to Sacred India</span>
            </div>
          </footer>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * Splash entry point. "New" is the redesigned short greeting; "Old" restores the
 * original 3.8 s sanctuary splash for owner comparison.
 */
export const SplashScreen: React.FC<SplashScreenProps> = props => {
  const { isOld } = useContentVersion();
  return isOld ? <OldSplashScreen {...props} /> : <NewSplashScreen {...props} />;
};

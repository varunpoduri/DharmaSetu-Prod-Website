// This file is repurposed to house the new "Bhakti Chanting Zone" feature for all ages.
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { I18nContent, Chant, User } from '../types';
import { CHANTS_DATA, CHANTING_BADGES_DATA } from '../constants';
import { CHANTS_OLD_COPY } from '../config';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../services/apiService';
import { useTTS } from '../hooks/useTTS';
import { SacredIcon, IconMedallion } from './sacred';
import { pluralize } from '../utils/pluralize';
import { useContentVersion } from '../contexts/ContentVersion';

type ViewMode = 'kids' | 'sadhana';
type KidsMode = 'chantAlong' | 'repeatLearn' | 'spellingPractice';
type ChantState = 'idle' | 'guru' | 'user' | 'recording' | 'playing';

// --- Shared design tokens (parchment and maroon house style) ---
const FOCUS_RING = 'ignore-theme-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6B1717] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9]';
const CARD = 'bg-[#FFFDF9] border border-[#E8DFC9] rounded-3xl shadow-[0_1px_2px_rgba(59,15,15,0.04),0_12px_32px_-18px_rgba(107,23,23,0.18)]';
const EYEBROW = 'text-xs uppercase tracking-[0.2em] font-semibold text-[#7A5A1E]';
const BTN_PRIMARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#6B1717] hover:bg-[#801C1C] text-[#FFFDF9] font-serif font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#6B1717] ${FOCUS_RING}`;
const BTN_SECONDARY = `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-[#FFFDF9] hover:bg-[#F7EFE0] text-[#6B1717] border border-[#D9C9A3] font-serif font-semibold transition-colors ${FOCUS_RING}`;
const DEVANAGARI: React.CSSProperties = { fontFamily: "'Noto Serif Devanagari', 'Noto Sans Devanagari', 'Nirmala UI', 'Mangal', serif" };
// Muted success / error tones from the brand guide (forms and feedback only)
const SUCCESS = '#4F6B3A';
const ERROR = '#8B1E1E';
/** Local calendar date as YYYY-MM-DD. */
const localDate = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
/** First line of a chant's original script (for compact labels). */
const firstLine = (text: string) => text.split('\n')[0];
/** The Hanuman Chalisa is in Awadhi; everything else here is Sanskrit. */
const scriptLang = (chant: Chant) => (chant.category === 'Chalisa' ? 'awa' : 'sa');

// --- Segmented control (used for every mode switch on this page) ---
function Segmented<T extends string>({ label, value, onChange, options, className = '' }: {
    label: string;
    value: T;
    onChange: (v: T) => void;
    options: { value: T; label: React.ReactNode }[];
    className?: string;
}) {
    return (
        <div role="group" aria-label={label} className={`grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-2xl bg-[#F3EAD8] border border-[#E8DFC9] ${className}`}>
            {options.map(o => {
                const active = o.value === value;
                return (
                    <button
                        key={o.value}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChange(o.value)}
                        className={`min-h-[44px] px-3 sm:px-5 py-2 rounded-xl text-sm font-serif font-semibold leading-tight text-center transition-colors ${active ? 'bg-[#6B1717] text-[#FFFDF9] shadow-sm' : 'text-[#5C4A3A] hover:bg-[#FFFDF9]/80 hover:text-[#3B0F0F]'} ${FOCUS_RING}`}
                    >
                        {o.label}
                    </button>
                );
            })}
        </div>
    );
}

// --- Confetti Burst Effect ---
const ConfettiBurst = ({ active }: { active: boolean }) => {
    if (!active) return null;
    const particles = Array.from({ length: 30 }, (_, i) => {
        const colors = ['#E7C056', '#6B1717', '#7A5C17', '#801C1C', '#E7C056', '#422B1C'];
        const color = colors[i % colors.length];
        const angle = (i / 30) * 360;
        const distance = 60 + Math.random() * 100;
        const x = Math.cos((angle * Math.PI) / 180) * distance;
        const y = Math.sin((angle * Math.PI) / 180) * distance;
        const size = 4 + Math.random() * 8;
        const delay = Math.random() * 0.3;
        return (
            <div key={i} className="absolute rounded-full" style={{
                width: size, height: size, backgroundColor: color,
                left: '50%', top: '50%',
                animation: `confetti-fly 1s ease-out ${delay}s forwards`,
                transform: 'translate(-50%, -50%) scale(1)',
                '--tx': `${x}px`, '--ty': `${y}px`,
            } as React.CSSProperties} />
        );
    });
    return <div className="absolute inset-0 pointer-events-none z-50 motion-reduce:hidden" aria-hidden="true">{particles}</div>;
};

// --- Star Reward ---
const StarReward = ({ count }: { count: number }) => (
    <div className="flex items-center gap-1" role="img" aria-label={`${count} of 3 stars`}>
        {Array.from({ length: 3 }, (_, i) => (
            <SacredIcon key={i} name="sparkle" size={20} className={`transition-colors duration-500 ${i < count ? 'text-ds-gold-ink' : 'text-[#D8CBB0]'}`} />
        ))}
    </div>
);

// --- XP Progress Bar ---
const XPBar = ({ xp, level }: { xp: number; level: number }) => {
    const xpForLevel = level * 50;
    const current = xp % xpForLevel;
    const progress = Math.min(current / xpForLevel * 100, 100);
    return (
        <div className="w-full sm:max-w-xs">
            <div className="flex items-center justify-between text-sm mb-1.5">
                <span className="text-[#3B0F0F] font-semibold flex items-center gap-1.5">
                    <SacredIcon name="sparkle" size={16} className="text-ds-gold-ink" /> Level {level}
                </span>
                <span className="text-[#5C4A3A]">{current}/{xpForLevel} XP</span>
            </div>
            <div
                className="h-2.5 bg-[#F3EAD8] rounded-full overflow-hidden border border-[#E8DFC9]"
                role="progressbar"
                aria-label={`Level ${level} progress`}
                aria-valuemin={0}
                aria-valuemax={xpForLevel}
                aria-valuenow={current}
            >
                <div className="h-full bg-ds-maroon rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${progress}%` }} />
            </div>
        </div>
    );
};

// --- Difficulty Badge (restored; shown under "Old" in the content comparison) ---
const DifficultyBadge = ({ difficulty }: { difficulty?: string }) => {
    const config = {
        easy: { label: 'Easy', cls: 'bg-[#EEF3E8] text-[#4F6B3A] border-[#4F6B3A]/30' },
        medium: { label: 'Medium', cls: 'bg-[#FBF3DC] text-ds-gold-ink border-ds-gold/60' },
        hard: { label: 'Hard', cls: 'bg-[#F6E4E1] text-[#8B1E1E] border-[#8B1E1E]/30' },
    };
    const c = config[(difficulty as keyof typeof config) || 'easy'] || config.easy;
    return <span className={`inline-block shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full border ${c.cls}`}>{c.label}</span>;
};

// --- Streak Flame ---
const StreakFlame = ({ streak }: { streak: number }) => {
    const { isOld } = useContentVersion();
    if (streak < 2) return null;
    return (
        <div className="flex items-center gap-1.5 bg-[#FBF3DC] px-3 py-1.5 rounded-full border border-ds-gold/60">
            <SacredIcon name="diya" size={16} className="text-ds-gold-ink" />
            <span className="text-ds-gold-ink font-semibold text-sm">{isOld ? `${streak}-day streak` : `${streak} days in a row`}</span>
        </div>
    );
};

// --- Spelling Practice Game ---
const SpellingPractice = ({ chant, onComplete }: { chant: Chant; onComplete: () => void; t: I18nContent }) => {
    const { speak } = useTTS();
    const { isOld } = useContentVersion();
    const [currentLineIdx, setCurrentLineIdx] = useState(0);
    const [currentWordIdx, setCurrentWordIdx] = useState(0);
    const [userInput, setUserInput] = useState('');
    const [showHint, setShowHint] = useState(false);
    const [attempts, setAttempts] = useState(0);
    const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
    const [lineComplete, setLineComplete] = useState(false);
    const [stars, setStars] = useState(3);
    const [showConfetti, setShowConfetti] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const phonetic = chant.phonetic || chant.mantra.map(line => line.split(' '));
    const words = chant.mantra[currentLineIdx]?.split(' ') || [];
    const currentWord = words[currentWordIdx] || '';
    const currentPhonetic = phonetic[currentLineIdx]?.[currentWordIdx] || '';

    useEffect(() => {
        inputRef.current?.focus();
        setIsCorrect(null);
        setUserInput('');
        setShowHint(false);
        setAttempts(0);
        setStars(3);
    }, [currentLineIdx, currentWordIdx]);

    const normalizeText = (text: string) => text.toLowerCase().replace(/[,.'"\s]/g, '').trim();

    const checkAnswer = () => {
        if (!userInput.trim()) return;
        const normalized = normalizeText(userInput);
        const expected = normalizeText(currentWord);

        if (normalized === expected) {
            setIsCorrect(true);
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 1200);

            setTimeout(() => {
                if (currentWordIdx + 1 < words.length) {
                    setCurrentWordIdx(prev => prev + 1);
                } else if (currentLineIdx + 1 < chant.mantra.length) {
                    setLineComplete(true);
                    setTimeout(() => {
                        setCurrentLineIdx(prev => prev + 1);
                        setCurrentWordIdx(0);
                        setLineComplete(false);
                    }, 1500);
                } else {
                    setLineComplete(true);
                    setTimeout(() => onComplete(), 1500);
                }
            }, 800);
        } else {
            setIsCorrect(false);
            setAttempts(prev => prev + 1);
            setStars(prev => Math.max(1, prev - 1));
            if (attempts >= 1) setShowHint(true);
            setTimeout(() => {
                setIsCorrect(null);
                setUserInput('');
                inputRef.current?.focus();
            }, 1000);
        }
    };

    const totalWords = chant.mantra.reduce((a, l) => a + l.split(' ').length, 0);

    return (
        <div className="flex flex-col items-center gap-5 relative">
            <ConfettiBurst active={showConfetti} />
            <style>{`
                @keyframes confetti-fly {
                    0% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
                    100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) scale(0); opacity: 0; }
                }
                @media (prefers-reduced-motion: no-preference) {
                    @keyframes word-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-4px)} }
                    @keyframes shake { 0%,100%{transform:translateX(0)} 25%{transform:translateX(-6px)} 75%{transform:translateX(6px)} }
                    .sp-word-current { animation: word-bounce 1.6s ease-in-out infinite; }
                    .sp-shake { animation: shake 0.4s ease-in-out; }
                }
            `}</style>

            {/* Progress */}
            <div className="w-full max-w-md">
                <div className="flex items-center justify-between text-sm mb-2">
                    <span className="text-[#5C4A3A]">Line {currentLineIdx + 1} of {chant.mantra.length}</span>
                    <StarReward count={stars} />
                </div>
                <div className="h-2 bg-[#F3EAD8] rounded-full overflow-hidden" aria-hidden="true">
                    <div className="h-full bg-[#6B1717] rounded-full transition-all duration-500"
                        style={{ width: `${((currentLineIdx * words.length + currentWordIdx) / totalWords) * 100}%` }} />
                </div>
            </div>

            {/* Current line with word highlighting */}
            <div className="bg-[#FAF5ED] rounded-2xl p-5 border border-[#E8DFC9] w-full max-w-md">
                <p className={`${EYEBROW} mb-3 text-center`}>Spell each word</p>
                <div className="flex flex-wrap gap-2 justify-center">
                    {words.map((word, idx) => (
                        <span key={idx} className={`text-lg md:text-xl font-serif px-2 py-1 rounded-lg transition-colors duration-300 ${idx < currentWordIdx ? 'text-[#4F6B3A] bg-[#EEF3E8] line-through decoration-[#4F6B3A]/50' :
                            idx === currentWordIdx ? 'sp-word-current text-[#3B0F0F] bg-[#FBF3DC] border border-ds-gold' :
                                'text-[#6E5B4A]'
                            }`}>
                            {idx <= currentWordIdx ? word : <span aria-label="hidden word">{'•'.repeat(word.length)}</span>}
                        </span>
                    ))}
                </div>
            </div>

            {/* Input area */}
            {!lineComplete ? (
                <div className="w-full max-w-md space-y-3">
                    {showHint && (
                        <div className="bg-[#FBF3DC] border border-ds-gold/60 rounded-xl p-3 flex items-center gap-3">
                            <SacredIcon name="diya" size={22} className="text-ds-gold-ink shrink-0" />
                            <div>
                                <p className="text-ds-gold-ink text-sm font-semibold">Pronunciation hint</p>
                                <p className="text-[#3B0F0F] font-serif text-lg">{currentPhonetic}</p>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-2">
                        <label htmlFor="spelling-input" className="sr-only">Type word {currentWordIdx + 1}</label>
                        <input
                            id="spelling-input"
                            ref={inputRef}
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && checkAnswer()}
                            placeholder={`Type "${currentWord.substring(0, 2)}..." here`}
                            className={`flex-1 min-w-0 bg-white border-2 rounded-xl px-4 py-3 text-lg text-[#3B0F0F] placeholder:text-[#8C7A68] outline-none transition-colors ${isCorrect === true ? 'border-[#4F6B3A]' :
                                isCorrect === false ? 'sp-shake border-[#8B1E1E]' :
                                    'border-[#E8DFC9] focus:border-[#6B1717]'
                                }`}
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                        />
                        <button type="button" onClick={checkAnswer} aria-label="Check spelling" className={`${BTN_PRIMARY} px-5`}>
                            <Icon name="check" className="w-5 h-5" />
                        </button>
                    </div>

                    <p role="status" className="min-h-[1.75rem] text-center font-semibold">
                        {isCorrect === true && <span style={{ color: SUCCESS }}>{isOld ? 'Correct, well done!' : 'Correct, well done.'}</span>}
                        {isCorrect === false && <span style={{ color: ERROR }}>Not quite. Try again.</span>}
                    </p>

                    <div className="flex justify-center gap-2">
                        <button type="button" onClick={() => setShowHint(true)}
                            className={`text-sm text-[#6B1717] font-semibold px-3 py-2 rounded-full hover:bg-[#F7EFE0] ${FOCUS_RING}`}>
                            <SacredIcon name="diya" size={16} className="inline -mt-0.5 mr-1" /> Show hint
                        </button>
                        <button type="button" onClick={() => {
                            speak(currentWord, { lang: 'hi-IN', rate: 0.7, pitch: 1.1 });
                        }}
                            className={`text-sm text-[#6B1717] font-semibold px-3 py-2 rounded-full hover:bg-[#F7EFE0] ${FOCUS_RING}`}>
                            <Icon name="volume-on" className="inline w-4 h-4 -mt-0.5 mr-1" /> Listen to the word
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center space-y-2" role="status">
                    <IconMedallion icon="sparkle" size="sm" className="mx-auto" />
                    <p className="font-semibold text-xl" style={{ color: SUCCESS }}>{isOld ? 'Line complete!' : 'Line complete'}</p>
                    <div className="flex justify-center"><StarReward count={stars} /></div>
                </div>
            )}
        </div>
    );
};

// --- Mala ring (the japa counter's visual) ---
const MALA_SIZES = [11, 21, 51, 108, 1008];

const MalaRing = ({ count, target }: { count: number; target: number }) => {
    const beads = Math.min(target, 108);
    const lit = count === 0 ? 0 : (count % beads === 0 ? beads : count % beads);
    const C = 160;
    const R = 132;
    const slots = beads + 2; // two slots of space are left for the meru bead
    const step = 360 / slots;
    const beadR = Math.min(10, ((2 * Math.PI * R) / slots) * 0.42);
    const arcR = 112;
    const circ = 2 * Math.PI * arcR;
    const progress = Math.min(count / target, 1);

    return (
        <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full" aria-hidden="true" focusable="false">
            {/* Overall progress arc */}
            <circle cx={C} cy={C} r={arcR} fill="none" stroke="#EFE4CC" strokeWidth={4} />
            <circle
                cx={C} cy={C} r={arcR} fill="none" stroke="#7A5C17" strokeWidth={4} strokeLinecap="round"
                strokeDasharray={`${circ * progress} ${circ}`}
                transform={`rotate(-90 ${C} ${C})`}
                style={{ transition: 'stroke-dasharray 300ms ease-out' }}
            />
            {/* Thread */}
            <circle cx={C} cy={C} r={R} fill="none" stroke="#CDBF9F" strokeWidth={1} />
            {/* Beads */}
            {Array.from({ length: beads }, (_, i) => {
                const a = ((-90 + (i + 1.5) * step) * Math.PI) / 180;
                const isLit = i < lit;
                const isCurrent = i === lit - 1;
                return (
                    <circle
                        key={i}
                        cx={C + Math.cos(a) * R}
                        cy={C + Math.sin(a) * R}
                        r={isCurrent ? beadR * 1.25 : beadR}
                        fill={isCurrent ? '#6B1717' : isLit ? '#E7C056' : '#F3EAD8'}
                        stroke={isLit ? '#7A5C17' : '#CDBF9F'}
                        strokeWidth={1}
                    />
                );
            })}
            {/* Meru bead and tassel */}
            <path
                d={`M${C} ${C - R - 8} L${C - 6} ${C - R - 24} M${C} ${C - R - 8} L${C} ${C - R - 26} M${C} ${C - R - 8} L${C + 6} ${C - R - 24}`}
                stroke="#6B1717" strokeWidth={2} strokeLinecap="round" fill="none"
            />
            <circle cx={C} cy={C - R} r={9} fill="#6B1717" stroke="#E7C056" strokeWidth={2} />
            {/* Centre disc */}
            <circle cx={C} cy={C} r={98} className="fill-[#6B1717] group-hover:fill-[#801C1C] transition-colors" />
            <circle cx={C} cy={C} r={91} fill="none" stroke="#E7C056" strokeOpacity={0.6} strokeWidth={1} />
        </svg>
    );
};

// --- Japa Mala Component for Sadhana Mode ---
const JapaMala = ({ chant, onComplete, t }: { chant: Chant; onComplete: () => void; t: I18nContent }) => {
    const { isOld } = useContentVersion();
    const [japaCount, setJapaCount] = useState(0);
    const [targetCount, setTargetCount] = useState(108);
    const beadRef = useRef<HTMLButtonElement>(null);
    // Mirrors japaCount so bead feedback can run outside the state updater (StrictMode runs updaters twice).
    const japaCountRef = useRef(0);
    const { addToast } = useToast();
    const [isListening, setIsListening] = useState(false);
    const recognitionRef = useRef<any>(null);

    // Total repetitions counted in completed malas (stored on this device; the header reads the same key)
    const [totalRepetitions, setTotalRepetitions] = useState(() => {
        try { const s = localStorage.getItem('dd-punya-balance'); return s ? parseInt(s, 10) : 0; } catch { return 0; }
    });
    const [malasCompleted, setMalasCompleted] = useState(() => {
        try { const s = localStorage.getItem('dd-malas-completed'); return s ? parseInt(s, 10) : 0; } catch { return 0; }
    });

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'hi-IN';

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[event.results.length - 1][0].transcript.trim();
                if (transcript.length > 0) advanceBeadRef.current();
            };

            recognitionRef.current.onerror = () => {
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                if (recognitionRef.current && recognitionRef.current.isListeningFlag) {
                    try {
                        recognitionRef.current.start();
                    } catch (e) { }
                }
            };
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.isListeningFlag = false;
                recognitionRef.current.stop();
            }
        };
    }, [targetCount]);

    useEffect(() => {
        if (recognitionRef.current) {
            recognitionRef.current.isListeningFlag = isListening;
            if (isListening) {
                try {
                    recognitionRef.current.start();
                } catch (e) { }
            } else {
                recognitionRef.current.stop();
            }
        }
    }, [isListening]);

    const toggleListening = () => {
        if (!recognitionRef.current) {
            addToast("Speech recognition is not supported in this browser.", "error");
            return;
        }
        setIsListening(!isListening);
    };

    const handleBeadPress = useCallback(() => {
        if (japaCountRef.current >= targetCount) return;
        japaCountRef.current += 1;
        // Side effects run once per press, outside the state updater.
        beadRef.current?.classList.add('bead-press-anim');
        setTimeout(() => beadRef.current?.classList.remove('bead-press-anim'), 150);
        playBeadClick();
        if (window.navigator && window.navigator.vibrate) {
            window.navigator.vibrate(15);
        }
        setJapaCount(japaCountRef.current);
    }, [targetCount]);
    const advanceBeadRef = useRef(handleBeadPress);
    useEffect(() => { advanceBeadRef.current = handleBeadPress; }, [handleBeadPress]);
    useEffect(() => { japaCountRef.current = japaCount; }, [japaCount]);

    // Space anywhere on the page counts a bead, unless focus is on another control
    // (buttons and the counter itself handle Space/Enter natively).
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code !== 'Space' || japaCount >= targetCount) return;
            const el = e.target as HTMLElement | null;
            if (el && el.closest && el.closest('input, textarea, select, button, a, summary, [contenteditable="true"], [role="button"]')) return;
            e.preventDefault();
            handleBeadPress();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleBeadPress, japaCount, targetCount]);

    const handleComplete = () => {
        if (japaCount >= targetCount) {
            onComplete();
            setJapaCount(0);
            setIsListening(false);

            const newTotal = totalRepetitions + targetCount;
            setTotalRepetitions(newTotal);
            const newMalas = malasCompleted + 1;
            setMalasCompleted(newMalas);
            try {
                localStorage.setItem('dd-punya-balance', String(newTotal));
                localStorage.setItem('dd-malas-completed', String(newMalas));
                // A full round of 108 or more marks today's japa as done in Daily Sadhana
                if (targetCount >= 108) localStorage.setItem('dharmasetu_japa_done', localDate());
            } catch { /* storage unavailable */ }
            window.dispatchEvent(new Event('punyaUpdated'));

            // Old: the Punya reward toast (1 bead = 1 Punya; the balance is the same stored total)
            addToast(isOld
                ? `Japa Mala Completed! Earned +${targetCount} Punya. (Total: ${newTotal})`
                : `Mala complete: ${targetCount} repetitions.`, 'success');
        }
    };

    const isDone = japaCount >= targetCount;

    return (
        <div className="flex flex-col items-center">
            <style>{`
                @media (prefers-reduced-motion: no-preference) {
                    .bead-press-anim { animation: bead-press 0.18s cubic-bezier(0.4, 0, 0.2, 1); }
                    @keyframes bead-press {
                        0%, 100% { transform: scale(1); }
                        50% { transform: scale(0.97); }
                    }
                }
            `}</style>

            <p className="text-sm text-[#5C4A3A] text-center mb-4">
                Chanting <span lang={scriptLang(chant)} style={DEVANAGARI} className="text-[#6B1717] font-semibold">{firstLine(chant.sanskrit)}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>{chant.title}
            </p>

            <div className="w-full max-w-sm mb-5">
                <p className={`${EYEBROW} text-center mb-2`}>Beads in this round</p>
                <Segmented
                    label="Beads in this round"
                    value={String(targetCount)}
                    onChange={(v) => { setTargetCount(Number(v)); setJapaCount(0); }}
                    options={MALA_SIZES.map(n => ({ value: String(n), label: n }))}
                />
            </div>

            <button
                ref={beadRef}
                type="button"
                onClick={handleBeadPress}
                aria-label="Count one japa"
                aria-describedby="japa-hint"
                className={`group relative w-[min(78vw,320px)] aspect-square rounded-full touch-manipulation select-none cursor-pointer ${FOCUS_RING}`}
            >
                <MalaRing count={japaCount} target={targetCount} />
                <span className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none" aria-hidden="true">
                    <span className="font-cormorant font-bold text-6xl sm:text-7xl leading-none text-[#FFFDF9] lining-nums tabular-nums">{japaCount}</span>
                    <span className="mt-1 text-sm text-[#F3EAD8] tracking-wide">of {targetCount}</span>
                    {!isDone && <span className="mt-2 text-xs uppercase tracking-[0.2em] text-ds-gold">Tap to count</span>}
                    {isDone && <span className="mt-2 text-xs uppercase tracking-[0.2em] text-ds-gold">Round complete</span>}
                </span>
            </button>
            <p className="sr-only" aria-live="polite" aria-atomic="true">{japaCount} of {targetCount}</p>

            <p id="japa-hint" className="text-sm text-[#5C4A3A] mt-4 text-center">
                Tap the mala or press <kbd className="bg-[#F3EAD8] px-1.5 py-0.5 rounded border border-[#E8DFC9] font-sans text-xs text-[#3B0F0F]">Space</kbd> to count.
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3 w-full max-w-sm text-center">
                <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] px-3 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.15em] text-[#7A5A1E] font-semibold">Malas completed</dt>
                    <dd className="font-cormorant text-3xl font-bold text-[#3B0F0F] lining-nums tabular-nums">{malasCompleted}</dd>
                </div>
                <div className="rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] px-3 py-2.5">
                    <dt className="text-xs uppercase tracking-[0.15em] text-[#7A5A1E] font-semibold">{isOld ? 'Punya' : 'Repetitions'}</dt>
                    <dd className="font-cormorant text-3xl font-bold text-[#3B0F0F] lining-nums tabular-nums">{totalRepetitions.toLocaleString('en-IN')}</dd>
                </div>
            </dl>

            <div className="mt-5 flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setJapaCount(0)} disabled={japaCount === 0} className={`${BTN_SECONDARY} disabled:opacity-50 disabled:cursor-not-allowed`}>
                    <Icon name="refresh-cw" className="w-4 h-4" /> Reset count
                </button>
                <button
                    type="button"
                    onClick={toggleListening}
                    aria-pressed={isListening}
                    className={isListening
                        ? `inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-full bg-ds-maroon text-ds-ivory border border-ds-maroon font-serif font-semibold ${FOCUS_RING}`
                        : BTN_SECONDARY}
                >
                    <Icon name="microphone" className={`w-4 h-4 ${isOld && isListening ? 'motion-safe:animate-pulse' : ''}`} />
                    {isListening ? 'Listening — tap to stop' : 'Count by voice'}
                </button>
            </div>

            <div className="mt-5 w-full max-w-sm text-center">
                <button type="button" onClick={handleComplete} disabled={!isDone} className={`${BTN_PRIMARY} w-full text-base`}>
                    <Icon name="check-circle" className="w-5 h-5" /> {t.completeMala}
                </button>
                <p className="mt-2 text-sm text-[#5C4A3A]">
                    {isDone ? 'Round complete. Save it to your sadhana.' : (isOld ? `${t.japaMalaProgress}: ${targetCount - japaCount} to go.` : `${targetCount - japaCount} to go.`)}
                </p>
            </div>
        </div>
    );
};

const AnimatedDeity = ({ chant, currentUser }: { chant: Chant; currentUser: User | null; }) => {
    const [customImage, setCustomImage] = useState<string | null>(null);
    const { addToast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        setCustomImage(null);
        if (currentUser) {
            api.getUserPreferences(currentUser.id, currentUser.token).then(prefs => {
                if (prefs.chantImages && prefs.chantImages[chant.id]) {
                    setCustomImage(prefs.chantImages[chant.id]);
                }
            });
        }
    }, [chant.id, currentUser]);

    const imgSrc = customImage || chant.deityImage;

    const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!currentUser) return;
        const file = event.target.files?.[0];
        if (file) {
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
                addToast(`Invalid file. Max 2MB JPG, PNG, or WebP.`, 'error');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = async () => {
                try {
                    await api.updateUserChantImage(currentUser.id, chant.id, reader.result as string, currentUser.token);
                    setCustomImage(reader.result as string);
                    addToast(`${chant.deity} image updated.`, 'success');
                } catch (error) {
                    addToast(error instanceof Error ? error.message : 'Could not save image.', 'error');
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileUpload = () => {
        if (!currentUser) {
            addToast('Login to customize images.', 'info');
            return;
        }
        fileInputRef.current?.click();
    };

    return (
        <div className="group relative w-40 h-40 md:w-52 md:h-52 mb-4 rounded-full bg-[#FAF5ED] border border-[#E8DFC9] p-2 animate-deity-breathe">
            <img
                src={imgSrc}
                alt={chant.deity}
                className="w-full h-full object-contain rounded-full"
                style={{ filter: 'drop-shadow(0 6px 14px rgba(107,23,23,0.18))' }}
            />
            <input type="file" ref={fileInputRef} onChange={handleImageUpload} className="hidden" accept="image/png, image/jpeg, image/webp" disabled={!currentUser} />
            <button type="button" onClick={triggerFileUpload} className={`absolute inset-0 flex items-center justify-center bg-[#3B0F0F]/55 text-[#FFFDF9] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity rounded-full disabled:cursor-not-allowed ${FOCUS_RING}`} aria-label={`Upload custom image for ${chant.deity}`} disabled={!currentUser} title={!currentUser ? 'Login to upload an image' : `Upload custom image for ${chant.deity}`}>
                <Icon name="upload" className="w-10 h-10" />
            </button>
        </div>
    );
};


/** A soft wooden bead click, synthesized locally with Web Audio (no external sound file). */
let beadAudioCtx: AudioContext | null = null;
const playBeadClick = () => {
    try {
        const Ctx = window.AudioContext || (window as any).webkitAudioContext;
        if (!Ctx) return;
        beadAudioCtx = beadAudioCtx || new Ctx();
        const ctx = beadAudioCtx;
        if (ctx.state === 'suspended') void ctx.resume();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.exponentialRampToValueAtTime(320, now + 0.06);
        filter.type = 'bandpass';
        filter.frequency.value = 900;
        filter.Q.value = 3;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.35, now + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
        osc.connect(filter).connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    } catch {
        /* audio unavailable: counting still works */
    }
};

export const ChantingZone = ({ t }: { t: I18nContent }) => {
    const { isOld } = useContentVersion();
    const [viewMode, setViewMode] = useState<ViewMode>('sadhana');
    const [selectedChantBase, setSelectedChant] = useState<Chant>(CHANTS_DATA[0]);
    // Old / New comparison: Old shows the original title, category, story and difficulty
    const viewChant = useCallback((c: Chant): Chant => (isOld && CHANTS_OLD_COPY[c.id] ? { ...c, ...CHANTS_OLD_COPY[c.id] } : c), [isOld]);
    const selectedChant = useMemo(() => viewChant(selectedChantBase), [viewChant, selectedChantBase]);

    const { currentUser } = useAuth();
    const { addToast } = useToast();

    // Kids Zone State
    const [kidsMode, setKidsMode] = useState<KidsMode>('chantAlong');
    const [chantCount, setChantCount] = useState(() => { try { const s = localStorage.getItem('dd-chant-count'); return s ? parseInt(s, 10) : 0; } catch { return 0; } });
    const [kidsXP, setKidsXP] = useState(() => { try { const s = localStorage.getItem('dd-kids-xp'); return s ? parseInt(s, 10) : 0; } catch { return 0; } });
    const [kidsLevel, setKidsLevel] = useState(() => { try { const s = localStorage.getItem('dd-kids-level'); return s ? parseInt(s, 10) : 1; } catch { return 1; } });
    const [kidsStreak, setKidsStreak] = useState(() => { try { const s = localStorage.getItem('dd-kids-streak'); return s ? parseInt(s, 10) : 0; } catch { return 0; } });
    const [lastChantDate, setLastChantDate] = useState(() => { try { return localStorage.getItem('dd-kids-last-date') || ''; } catch { return ''; } });
    const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
    const [chantState, setChantState] = useState<ChantState>('idle');
    const [currentLine, setCurrentLine] = useState(0);
    const [showLevelUp, setShowLevelUp] = useState(false);

    // Sadhana Mode State
    const [sadhanaTab, setSadhanaTab] = useState<'mala' | 'recite'>('mala');
    const [reciteActiveLine, setReciteActiveLine] = useState(0);
    const [reciteRecording, setReciteRecording] = useState<string | null>(null);
    const [isReciteRecording, setIsReciteRecording] = useState(false);
    const [reciteSpelling, setReciteSpelling] = useState<Record<number, boolean>>({});
    const reciteMediaRef = useRef<MediaRecorder | null>(null);

    // Shared Refs
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);
    const audioUrlRef = useRef<string | null>(null);
    const { speak, stop: stopAllAudio, isSpeaking, isSupported: ttsSupported } = useTTS();

    // --- API Integration ---
    const handleCompleteSadhana = async () => {
        // Progress is kept on this device; signed-in devotees also sync it to their account.
        if (!currentUser) {
            if (isOld) addToast("Please log in to save your progress.", 'info');
            return;
        }
        try {
            await api.completeSpiritualTask(currentUser.id, 'chant', currentUser.token);
            if (isOld) addToast(t.malaCompletedMessage, 'success');
        } catch (err) {
            if (err instanceof Error) addToast(`Saved on this device. Could not sync: ${err.message}`, 'info');
        }
    };

    // --- Gamification: XP & Level System ---
    const addXP = useCallback((amount: number) => {
        setKidsXP(prev => {
            const newXP = prev + amount;
            const xpForLevel = kidsLevel * 50;
            if (newXP >= xpForLevel) {
                setKidsLevel(l => {
                    const newLevel = l + 1;
                    localStorage.setItem('dd-kids-level', String(newLevel));
                    setShowLevelUp(true);
                    setTimeout(() => setShowLevelUp(false), 3000);
                    return newLevel;
                });
            }
            localStorage.setItem('dd-kids-xp', String(newXP));
            return newXP;
        });
    }, [kidsLevel]);

    // --- Streak Tracking ---
    const updateStreak = useCallback(() => {
        const today = new Date().toDateString();
        if (lastChantDate === today) return;

        const yesterday = new Date(Date.now() - 86400000).toDateString();
        if (lastChantDate === yesterday) {
            setKidsStreak(prev => {
                const newStreak = prev + 1;
                localStorage.setItem('dd-kids-streak', String(newStreak));
                return newStreak;
            });
        } else if (lastChantDate !== today) {
            setKidsStreak(1);
            localStorage.setItem('dd-kids-streak', '1');
        }
        setLastChantDate(today);
        localStorage.setItem('dd-kids-last-date', today);
    }, [lastChantDate]);

    // --- Kids Mode Badge Logic ---
    useEffect(() => {
        localStorage.setItem('dd-chant-count', String(chantCount));
        const newlyUnlocked = CHANTING_BADGES_DATA.filter(badge => chantCount >= badge.chantCount && !unlockedBadges.includes(badge.id));
        if (newlyUnlocked.length > 0) {
            setUnlockedBadges(prev => [...prev, ...newlyUnlocked.map(b => b.id)]);
            newlyUnlocked.forEach(badge => addToast(`${t.achievementUnlocked} ${t[badge.nameKey as keyof I18nContent]}!`, 'success'));
        }
    }, [chantCount, unlockedBadges, addToast, t]);

    const speakLocal = useCallback((text: string, onEnd: () => void) => {
        speak(text, { lang: 'hi-IN', rate: 0.8, pitch: 1.2, onEnd });
    }, [speak]);

    const handleKidChantCompletion = useCallback(() => {
        setChantState('idle');
        setChantCount(prev => prev + 1);
        addXP(10);
        updateStreak();
    }, [addXP, updateStreak]);

    const startChantAlong = useCallback(() => {
        setChantState('guru');
        setCurrentLine(0);
    }, []);

    useEffect(() => {
        if (kidsMode !== 'chantAlong' || chantState !== 'guru' || currentLine >= selectedChant.mantra.length) {
            return;
        }

        speakLocal(selectedChant.mantra[currentLine], () => {
            setChantState('user');
            setTimeout(() => {
                if (currentLine + 1 < selectedChant.mantra.length) {
                    setCurrentLine(prev => prev + 1);
                    setChantState('guru');
                } else {
                    handleKidChantCompletion();
                }
            }, 3000);
        });
    }, [kidsMode, chantState, currentLine, selectedChant.mantra, speak, handleKidChantCompletion]);

    const startRepeatLearn = () => {
        setChantState('guru');
        speakLocal(selectedChant.mantra.join(' '), () => setChantState('user'));
    };

    const startRecording = async () => {
        if (chantState !== 'user') return;
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            mediaRecorderRef.current = new MediaRecorder(stream);
            audioChunksRef.current = [];
            mediaRecorderRef.current.ondataavailable = e => audioChunksRef.current.push(e.data);
            mediaRecorderRef.current.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: mediaRecorderRef.current?.mimeType });
                if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
                audioUrlRef.current = URL.createObjectURL(audioBlob);
                stream.getTracks().forEach(track => track.stop());
                setChantState('playing');
            };
            mediaRecorderRef.current.start();
            setChantState('recording');
        } catch (err) {
            addToast("Microphone access is needed.", 'error');
            setChantState('user');
        }
    };
    const stopRecording = () => mediaRecorderRef.current?.stop();
    const playRecording = () => {
        if (audioUrlRef.current) {
            const audio = new Audio(audioUrlRef.current);
            audio.play();
            audio.onended = handleKidChantCompletion;
        }
    };

    const handleMainButtonClick = () => {
        if (chantState !== 'idle') {
            stopAllAudio();
            setChantState('idle');
            return;
        }
        if (kidsMode === 'chantAlong') startChantAlong();
        if (kidsMode === 'repeatLearn') startRepeatLearn();
    };

    const handleChantSelection = (chant: Chant) => {
        stopAllAudio();
        if (mediaRecorderRef.current?.state === 'recording') mediaRecorderRef.current.stop();
        setSelectedChant(chant);
        setChantState('idle');
        setCurrentLine(0);
        setReciteSpelling({});
        setReciteRecording(null);
        setReciteActiveLine(0);
    };

    const handleSpellingComplete = () => {
        setChantCount(prev => prev + 1);
        addXP(25); // More XP for spelling practice
        updateStreak();
        addToast(isOld ? 'Amazing! You spelled the whole mantra correctly! +25 XP' : 'You spelled the whole mantra correctly.', 'success');
    };

    // Play/stop the whole chant (text-to-speech)
    const toggleListenFull = () => {
        if (isSpeaking) {
            stopAllAudio();
            if (chantState === 'guru') setChantState('idle');
            return;
        }
        speak(selectedChant.mantra.join('. '), { lang: 'hi-IN', rate: 0.65, pitch: 1.0 });
    };

    const chantStatusText = () => {
        switch (chantState) {
            case 'guru': return isOld ? `${selectedChant.deity} is chanting...` : 'Listen carefully…';
            case 'user': return t.yourTurn;
            case 'recording': return t.recording;
            case 'playing': return t.greatJob;
            default: return isOld ? `Chant with ${selectedChant.deity}!` : 'Press play and chant along';
        }
    };

    const activeLine = viewMode === 'kids' && chantState !== 'idle' ? currentLine : reciteActiveLine;
    const isMalaLayout = viewMode === 'sadhana' && sadhanaTab === 'mala';

    // --- Chant picker ---
    const chantPicker = (
        <nav aria-labelledby="chant-picker-heading" className="min-w-0">
            <div className="flex items-baseline justify-between mb-3 px-1">
                <h2 id="chant-picker-heading" className="font-cormorant text-2xl font-bold text-[#3B0F0F]">Choose a chant</h2>
                <span className="text-sm text-[#5C4A3A]">{pluralize(CHANTS_DATA.length, 'chant')}</span>
            </div>
            <ul className="flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory scroll-px-4 lg:scroll-px-0 -mx-4 px-4 pb-2 lg:mx-0 lg:px-0 lg:pb-0">
                {CHANTS_DATA.map(base => {
                    const c = viewChant(base);
                    const active = selectedChant.id === c.id;
                    return (
                        <li key={c.id} className="snap-start shrink-0 w-[232px] lg:w-auto">
                            <button
                                type="button"
                                onClick={() => handleChantSelection(base)}
                                aria-pressed={active}
                                className={`w-full h-full text-left flex items-center gap-3 p-3 rounded-2xl border transition-colors ${active ? 'bg-white border-[#6B1717] shadow-[inset_4px_0_0_#6B1717]' : 'bg-[#FFFDF9] border-[#E8DFC9] hover:border-[#C9B68A] hover:bg-white'} ${FOCUS_RING}`}
                            >
                                <img
                                    src={c.deityImage}
                                    alt=""
                                    loading="lazy"
                                    className={`w-12 h-12 shrink-0 rounded-full object-cover object-top bg-[#F3EAD8] border-2 ${active ? 'border-ds-gold' : 'border-[#E8DFC9]'}`}
                                />
                                <span className="min-w-0 flex-1">
                                    {isOld ? (
                                        <span className="flex items-center justify-between gap-2">
                                            <span className="font-serif font-semibold text-[15px] text-[#3B0F0F] truncate">{c.deity}</span>
                                            {c.difficulty && <DifficultyBadge difficulty={c.difficulty} />}
                                        </span>
                                    ) : (
                                        <span className="block font-serif font-semibold text-[15px] text-[#3B0F0F] truncate">{c.title}</span>
                                    )}
                                    <span lang={scriptLang(c)} style={DEVANAGARI} className="block text-base font-semibold text-[#6B1717] truncate">{firstLine(c.sanskrit)}</span>
                                    <span className="block text-[13px] text-[#5C4A3A] truncate">{isOld ? c.mantra[0] : <>{c.deity} <span aria-hidden="true">·</span> {c.category}</>}</span>
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );

    // --- Current chant panel ---
    const chantPanel = (
        <article aria-labelledby="current-chant-title" className={`${CARD} p-5 sm:p-7`}>
            <div className="flex flex-wrap items-center gap-2 mb-3">
                <p className={EYEBROW}>{selectedChant.deity} <span aria-hidden="true">·</span> {selectedChant.category}</p>
                {isOld && selectedChant.difficulty && <DifficultyBadge difficulty={selectedChant.difficulty} />}
            </div>
            <h2 id="current-chant-title" className="font-cormorant text-3xl sm:text-4xl font-bold text-[#3B0F0F]">{selectedChant.title}</h2>
            <p lang={scriptLang(selectedChant)} style={DEVANAGARI} className={`mt-3 whitespace-pre-line font-semibold text-[#6B1717] leading-normal ${selectedChant.mantra.length > 1 ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'}`}>{selectedChant.sanskrit}</p>

            <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[#E8DFC9]" />
                <span className="w-1.5 h-1.5 rotate-45 bg-ds-gold" />
                <span className="h-px flex-1 bg-[#E8DFC9]" />
            </div>

            <ol className="space-y-2" aria-label="Transliteration">
                {selectedChant.mantra.map((line, idx) => {
                    const isActive = activeLine === idx;
                    return (
                        <li key={idx} className={`flex items-start gap-3 rounded-2xl px-3 py-2.5 border transition-colors ${isActive ? 'bg-[#FBF3DC] border-ds-gold/60' : 'border-transparent'}`}>
                            <div className="flex-1 min-w-0">
                                <p className="font-serif text-lg sm:text-xl text-[#3B0F0F] leading-snug">{line}</p>
                                {selectedChant.phonetic && selectedChant.phonetic[idx] && (
                                    <p className="text-sm text-[#5C4A3A] mt-0.5 tracking-wide">{selectedChant.phonetic[idx].join(' · ')}</p>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setReciteActiveLine(idx);
                                    speak(line, { lang: 'hi-IN', rate: 0.7, pitch: 1.0 });
                                }}
                                aria-label={`Listen to line ${idx + 1}`}
                                title="Listen to correct pronunciation"
                                className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center border border-[#E8DFC9] bg-[#FFFDF9] text-[#6B1717] hover:bg-[#F7EFE0] transition-colors ${FOCUS_RING}`}
                            >
                                <Icon name="volume-on" className="w-4 h-4" />
                            </button>
                        </li>
                    );
                })}
            </ol>

            <div className="mt-5 rounded-2xl bg-[#FAF5ED] border border-[#E8DFC9] p-4">
                <h3 className={`${EYEBROW} mb-1.5`}>{isOld ? 'About this chant' : 'Source and meaning'}</h3>
                <p className="text-[#5C4A3A] leading-relaxed">{selectedChant.story}</p>
            </div>

            <button
                type="button"
                onClick={toggleListenFull}
                disabled={!ttsSupported}
                title={!ttsSupported ? 'Audio is not supported in this browser' : undefined}
                className={`${BTN_PRIMARY} mt-5 w-full sm:w-auto`}
            >
                <Icon name={isSpeaking ? 'pause' : 'play'} className="w-5 h-5" />
                {isSpeaking ? 'Stop audio' : 'Listen to the full chant'}
            </button>
        </article>
    );

    // --- Kids practice panel ---
    const kidsPanel = (
        <section aria-label={t.chantingZoneKidsMode} className={`${CARD} p-5 sm:p-7 relative overflow-hidden`}>
            {/* Stats */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                <XPBar xp={kidsXP} level={kidsLevel} />
                <div className="flex flex-wrap items-center gap-2">
                    <StreakFlame streak={kidsStreak} />
                    <div className="bg-[#FAF5ED] px-3 py-1.5 rounded-full border border-[#E8DFC9] flex items-center gap-1.5">
                        <Icon name="om" className="w-4 h-4 text-[#6B1717]" />
                        <span className="text-[#3B0F0F] font-semibold">{chantCount}</span>
                        <span className="text-[#5C4A3A] text-sm">chants</span>
                    </div>
                </div>
            </div>

            {/* Encouragement */}
            <div className="mb-6 rounded-2xl p-4 border border-ds-gold/60 bg-[#FBF3DC] flex items-center gap-4">
                <IconMedallion icon={isOld ? (kidsStreak >= 7 ? 'mukuta' : kidsStreak >= 3 ? 'sparkle' : 'diya') : (kidsStreak >= 3 ? 'mukuta' : 'diya')} size="sm" />
                <div className="flex-1 min-w-0">
                    {isOld ? (<>
                    <p className="text-[#3B0F0F] font-semibold text-sm">
                        {kidsStreak === 0 ? 'Awaken Your Inner Voice — Begin Your Japa Today!' :
                            kidsStreak >= 7 ? `${kidsStreak}-Day Master Streak!` :
                                kidsStreak >= 3 ? `${kidsStreak}-Day Streak — Keep Going!` :
                                    `Day ${kidsStreak} — You're Doing Great!`}
                    </p>
                    <p className="text-[#5C4A3A] text-sm mt-0.5">
                        {chantCount === 0 ? 'Chant any sacred mantra to unlock divine blessings and earn your first Punya.' :
                            chantCount < 5 ? 'Complete 5 chants to earn your first badge!' :
                                chantCount < 25 ? `${25 - chantCount} more to unlock the Devotee badge!` :
                                    chantCount < 50 ? `${50 - chantCount} more to unlock the Scholar badge!` :
                                        `Level ${kidsLevel} — ${(kidsLevel * 100) - kidsXP} XP to next level!`}
                    </p>
                    </>) : (<>
                    <p className="text-[#3B0F0F] font-semibold text-sm">
                        {kidsStreak === 0 ? 'Begin with one chant today' :
                            kidsStreak === 1 ? 'You chanted today. Come back tomorrow.' :
                                `${kidsStreak} days in a row. Keep going.`}
                    </p>
                    <p className="text-[#5C4A3A] text-sm mt-0.5">
                        {(() => {
                            const next = CHANTING_BADGES_DATA.find(b => chantCount < b.chantCount);
                            if (!next) return 'You have earned every badge. Well done.';
                            const remaining = next.chantCount - chantCount;
                            return `${pluralize(remaining, 'more chant')} to earn the ${String(t[next.nameKey as keyof I18nContent])} badge.`;
                        })()}
                    </p>
                    </>)}
                </div>
                {isOld && (
                    <div className="shrink-0 bg-[#FFFDF9] rounded-xl px-3 py-2 border border-[#E8DFC9] text-center">
                        <p className="text-[#3B0F0F] font-bold text-lg leading-none">{Math.min(chantCount, 3)}/3</p>
                        <p className="text-[#5C4A3A] text-xs uppercase tracking-wider mt-1">Today</p>
                    </div>
                )}
            </div>

            <Segmented
                label="Kids activity"
                value={kidsMode}
                onChange={(v) => { stopAllAudio(); setChantState('idle'); setKidsMode(v); }}
                className="mb-6"
                options={[
                    { value: 'chantAlong', label: <span className="inline-flex items-center gap-1.5"><SacredIcon name="nada" size={16} />{t.chantAlongMode}</span> },
                    { value: 'repeatLearn', label: <span className="inline-flex items-center gap-1.5"><SacredIcon name="mala" size={16} />{t.repeatLearnMode}</span> },
                    { value: 'spellingPractice', label: <span className="inline-flex items-center gap-1.5"><SacredIcon name="scroll" size={16} />{isOld ? 'Spelling Practice' : 'Spelling'}</span> },
                ]}
            />

            {kidsMode === 'spellingPractice' ? (
                <div>
                    <div className="text-center mb-5">
                        <h3 className="font-cormorant text-2xl font-bold text-[#3B0F0F]">{selectedChant.title}</h3>
                        <p className="text-[#5C4A3A] text-sm">{isOld ? 'Practice spelling each word of the mantra. +25 XP per completed mantra.' : 'Type each word of the mantra in order.'}</p>
                    </div>
                    <SpellingPractice chant={selectedChant} onComplete={handleSpellingComplete} t={t} />
                </div>
            ) : (
                <div className="flex flex-col items-center text-center">
                    <AnimatedDeity chant={selectedChant} currentUser={currentUser} />

                    <p role="status" className="mb-5 text-[#3B0F0F] font-serif text-lg bg-[#FAF5ED] px-5 py-1.5 rounded-full border border-[#E8DFC9]">{chantStatusText()}</p>

                    <div className="flex flex-wrap items-center justify-center gap-3">
                        {kidsMode === 'chantAlong' && (
                            <button type="button" onClick={handleMainButtonClick} className={`${BTN_PRIMARY} text-lg px-8`}>
                                {chantState === 'idle'
                                    ? <><Icon name="play" className="w-5 h-5" /> {t.chantNow}</>
                                    : <><Icon name="stop-circle" className="w-5 h-5" /> Stop</>}
                            </button>
                        )}

                        {kidsMode === 'repeatLearn' && (
                            chantState === 'user' ?
                                <button type="button" onClick={startRecording} className={`${BTN_PRIMARY} text-lg px-7`}><Icon name="microphone" className="w-5 h-5" /> {t.recordYourVoice}</button> :
                                chantState === 'recording' ?
                                    <button type="button" onClick={stopRecording} className={`${BTN_SECONDARY} text-lg px-7`}><Icon name="stop-circle" className="w-5 h-5" /> {t.stopRecording}</button> :
                                    chantState === 'playing' ?
                                        <button type="button" onClick={playRecording} className={`${BTN_PRIMARY} text-lg px-7`}><Icon name="play" className="w-5 h-5" /> {t.playYourChant}</button> :
                                        <button type="button" onClick={handleMainButtonClick} className={`${BTN_PRIMARY} text-lg px-8`}>
                                            {chantState === 'idle'
                                                ? <><Icon name="volume-on" className="w-5 h-5" /> Listen first</>
                                                : <><Icon name="stop-circle" className="w-5 h-5" /> Stop</>}
                                        </button>
                        )}
                    </div>
                </div>
            )}

            {/* Badges */}
            <div className="mt-8 pt-6 border-t border-[#E8DFC9]">
                <h3 className={`${EYEBROW} mb-4 text-center`}>{t.badgeCollection}</h3>
                <ul className="flex justify-center gap-5">
                    {CHANTING_BADGES_DATA.map(badge => {
                        const earned = chantCount >= badge.chantCount;
                        const name = String(t[badge.nameKey as keyof I18nContent]);
                        return (
                            <li key={badge.id} className="flex flex-col items-center gap-1.5 w-20 text-center" title={`${name}: ${t[badge.descriptionKey as keyof I18nContent]}`}>
                                <span className={earned ? '' : 'opacity-50'}>
                                    <IconMedallion icon={badge.icon === 'lotus' ? 'kamal' : badge.icon === 'bell' ? 'bell' : 'diya'} size="md" tone={earned ? 'gold' : 'mocha'} />
                                </span>
                                <span className={`text-xs leading-tight ${earned ? 'text-[#3B0F0F] font-semibold' : 'text-[#5C4A3A]'}`}>
                                    {name}<span className="sr-only">{earned ? ' (earned)' : ` (locked, ${badge.chantCount} chants)`}</span>
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );

    // --- Sadhana practice panel ---
    const sadhanaPanel = (
        <section aria-label={t.sadhanaModeTitle} className={`${CARD} p-5 sm:p-7`}>
            <div className="text-center mb-5">
                <h2 className="font-cormorant text-2xl sm:text-3xl font-bold text-[#3B0F0F]">{t.sadhanaModeTitle}</h2>
                <p className="text-[#5C4A3A] text-sm mt-1">{t.sadhanaModeSubtitle}</p>
            </div>

            <Segmented
                label="Sadhana practice"
                value={sadhanaTab}
                onChange={setSadhanaTab}
                className="mb-6 max-w-sm mx-auto"
                options={[
                    { value: 'mala', label: 'Japa Mala' },
                    { value: 'recite', label: 'Recite & Verify' },
                ]}
            />

            {sadhanaTab === 'mala' && (
                <JapaMala chant={selectedChant} onComplete={handleCompleteSadhana} t={t} />
            )}

            {sadhanaTab === 'recite' && (
                <div className="space-y-5">
                    {/* Record your chanting */}
                    <div className="rounded-2xl p-5 border border-[#E8DFC9] bg-[#FAF5ED] space-y-3">
                        <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F] flex items-center gap-2">
                            <Icon name="microphone" className="w-5 h-5 text-[#6B1717]" /> Record your chanting
                        </h3>
                        <p className="text-[#5C4A3A] text-sm">Record yourself chanting, then play it back and compare it with "Listen to the full chant".</p>

                        <div className="flex flex-wrap gap-2">
                            {!reciteRecording && !isReciteRecording ? (
                                <button
                                    type="button"
                                    onClick={async () => {
                                        try {
                                            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                                            const mr = new MediaRecorder(stream);
                                            const chunks: Blob[] = [];
                                            mr.ondataavailable = e => chunks.push(e.data);
                                            mr.onstop = () => {
                                                const blob = new Blob(chunks, { type: mr.mimeType });
                                                setReciteRecording(URL.createObjectURL(blob));
                                                stream.getTracks().forEach(t => t.stop());
                                            };
                                            reciteMediaRef.current = mr;
                                            mr.start();
                                            setIsReciteRecording(true);
                                        } catch { addToast('Microphone access required to record your chanting.', 'error'); }
                                    }}
                                    className={BTN_SECONDARY}
                                >
                                    <Icon name="microphone" className="w-4 h-4" /> Start recording
                                </button>
                            ) : null}

                            {isReciteRecording && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        reciteMediaRef.current?.stop();
                                        setIsReciteRecording(false);
                                    }}
                                    className={BTN_PRIMARY}
                                >
                                    <Icon name="stop-circle" className="w-4 h-4" /> Stop recording
                                </button>
                            )}

                            {reciteRecording && !isReciteRecording && (
                                <>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const audio = new Audio(reciteRecording);
                                            audio.play();
                                        }}
                                        className={BTN_PRIMARY}
                                    >
                                        <Icon name="play" className="w-4 h-4" /> Play my recording
                                    </button>
                                    <button type="button" onClick={() => setReciteRecording(null)} className={BTN_SECONDARY}>
                                        <Icon name="refresh-cw" className="w-4 h-4" /> Record again
                                    </button>
                                </>
                            )}
                        </div>

                        {reciteRecording && !isReciteRecording && (
                            <p role="status" className="bg-[#EEF3E8] border border-[#4F6B3A]/25 rounded-xl p-3 text-[#4F6B3A] text-sm">
                                Recording saved. Listen to the full chant, then play your recording to compare.
                            </p>
                        )}
                    </div>

                    {/* Spelling verification */}
                    <div className="rounded-2xl p-5 border border-[#E8DFC9] bg-[#FAF5ED] space-y-4">
                        <h3 className="font-cormorant text-xl font-bold text-[#3B0F0F] flex items-center gap-2">
                            <Icon name="edit" className="w-5 h-5 text-[#6B1717]" /> Check your spelling
                        </h3>
                        <p className="text-[#5C4A3A] text-sm">Type each line of the chant from memory.</p>

                        {selectedChant.mantra.map((line, idx) => (
                            <div key={idx} className="space-y-1">
                                <label htmlFor={`recite-line-${idx}`} className="text-xs uppercase tracking-[0.15em] font-semibold text-[#7A5A1E]">Line {idx + 1}</label>
                                <input
                                    id={`recite-line-${idx}`}
                                    type="text"
                                    placeholder={`Type line ${idx + 1}...`}
                                    className={`w-full bg-white border-2 rounded-xl px-4 py-2.5 text-[#3B0F0F] placeholder:text-[#8C7A68] outline-none transition-colors ${reciteSpelling[idx] === undefined ? 'border-[#E8DFC9] focus:border-[#6B1717]' :
                                        reciteSpelling[idx] ? 'border-[#4F6B3A]' :
                                            'border-[#8B1E1E]'
                                        }`}
                                    onChange={(e) => {
                                        const val = e.target.value.toLowerCase().replace(/[,.'"\s]/g, '').trim();
                                        const expected = line.toLowerCase().replace(/[,.'"\s]/g, '').trim();
                                        setReciteSpelling(prev => ({ ...prev, [idx]: val === expected }));
                                    }}
                                    autoComplete="off" autoCorrect="off" spellCheck={false}
                                />
                                {reciteSpelling[idx] !== undefined && (
                                    <p className="text-sm flex items-center gap-1.5" style={{ color: reciteSpelling[idx] ? SUCCESS : ERROR }}>
                                        <Icon name={reciteSpelling[idx] ? 'check-circle' : 'alert-circle'} className="w-4 h-4 shrink-0" />
                                        {reciteSpelling[idx] ? (isOld ? 'Correct!' : 'Correct') : `Expected: "${line}"`}
                                    </p>
                                )}
                            </div>
                        ))}

                        {Object.keys(reciteSpelling).length === selectedChant.mantra.length && Object.values(reciteSpelling).every(Boolean) && (
                            <div role="status" className="bg-[#EEF3E8] border border-[#4F6B3A]/25 rounded-xl p-4 text-center space-y-1">
                                <Icon name="check-circle" className="w-6 h-6 mx-auto text-[#4F6B3A]" />
                                <p className="text-[#4F6B3A] font-semibold">{isOld ? 'Perfect! All lines spelled correctly.' : 'All lines spelled correctly.'}</p>
                                {isOld && <p className="text-[#5C4A3A] text-sm">Your knowledge of this sloka's spelling is verified.</p>}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );

    return (
        <div className="min-h-full bg-[#FAF5ED] text-[#3B0F0F] font-serif lining-nums px-4 pt-8 pb-32 md:px-8 md:py-12">
            {/* Level Up Celebration */}
            {showLevelUp && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#3B0F0F]/40 backdrop-blur-sm p-4" onClick={() => setShowLevelUp(false)}>
                    <div role="status" className={`${CARD} text-center space-y-2 px-10 py-8`}>
                        <IconMedallion icon="mukuta" size="lg" className="mx-auto" />
                        {isOld ? (<>
                            <p className="font-cormorant text-4xl font-bold text-[#6B1717]">Level up!</p>
                            <p className="text-xl text-[#3B0F0F]">You reached level {kidsLevel}</p>
                            <p className="text-[#5C4A3A]">Keep chanting for more rewards.</p>
                        </>) : (<>
                            <p className="font-cormorant text-4xl font-bold text-[#6B1717]">Level {kidsLevel}</p>
                            <p className="text-[#5C4A3A]">Well done. Keep practising every day.</p>
                        </>)}
                    </div>
                </div>
            )}

            <div className="max-w-6xl mx-auto">
                <header className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-5">
                    <div>
                        <p className={`${EYEBROW} flex items-center gap-2`}>
                            <Icon name="om" className="w-4 h-4 text-[#6B1717]" /> Meditation Zone
                        </p>
                        <h1 className="font-cormorant text-4xl md:text-5xl font-bold text-[#3B0F0F] mt-1">{t.chantingZoneTitle}</h1>
                        <p className="text-[#5C4A3A] mt-2 max-w-xl">Pick a chant, read what it means, and count your japa on the mala.</p>
                    </div>
                    <Segmented
                        label="Who is chanting"
                        value={viewMode}
                        onChange={(v) => { stopAllAudio(); setChantState('idle'); setViewMode(v); }}
                        className="w-full md:w-auto md:min-w-[300px]"
                        options={[
                            { value: 'sadhana', label: t.chantingZoneSadhanaMode },
                            { value: 'kids', label: t.chantingZoneKidsMode },
                        ]}
                    />
                </header>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
                    <div className="min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
                        {chantPicker}
                    </div>

                    <div className={`min-w-0 ${isMalaLayout ? 'grid grid-cols-1 gap-6 xl:grid-cols-2 xl:items-start' : 'space-y-6'}`}>
                        {chantPanel}
                        {viewMode === 'kids' ? kidsPanel : sadhanaPanel}
                    </div>
                </div>
            </div>
        </div>
    );
};

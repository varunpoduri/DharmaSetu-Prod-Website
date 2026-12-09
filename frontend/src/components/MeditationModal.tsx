import React, { useState, useEffect, useRef } from 'react';
import { I18nContent } from '../types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface MeditationModalProps {
    onClose: () => void;
    onComplete: () => void;
    t: I18nContent;
}

const MEDITATION_DURATION_SECONDS = 300; // 5 minutes

export const MeditationModal = ({ onClose, onComplete, t }: MeditationModalProps) => {
    const { isOld } = useContentVersion();
    const [timeRemaining, setTimeRemaining] = useState(MEDITATION_DURATION_SECONDS);
    const [isActive, setIsActive] = useState(false);
    const [isMuted, setIsMuted] = useState(true); // Muted by default so it's not disturbing
    const modalRef = useRef<HTMLDivElement>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    useFocusTrap(modalRef);

    const DIVINE_OM_URL = 'https://actions.google.com/sounds/v1/foley/singing_bowl_strike_and_resonance.ogg';

    useEffect(() => {
        audioRef.current = new Audio(DIVINE_OM_URL);
        audioRef.current.loop = true;
        audioRef.current.volume = 0.5;

        return () => {
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.muted = isMuted;
        }
    }, [isMuted]);

    useEffect(() => {
        let interval: number | null = null;
        if (isActive && timeRemaining > 0) {
            interval = window.setInterval(() => {
                setTimeRemaining(time => time - 1);
            }, 1000);

            // Play Om music
            if (audioRef.current && audioRef.current.paused) {
                audioRef.current.play().catch(() => { /* autoplay blocked: the timer still runs */ });
            }
        } else if (timeRemaining === 0) {
            if (audioRef.current) audioRef.current.pause();
            onComplete();
        } else if (!isActive) {
            if (audioRef.current) audioRef.current.pause();
        }

        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isActive, timeRemaining, onComplete]);

    const toggleTimer = () => setIsActive(!isActive);
    const toggleMute = () => setIsMuted(!isMuted);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    };

    const progress = ((MEDITATION_DURATION_SECONDS - timeRemaining) / MEDITATION_DURATION_SECONDS) * 100;

    return (
        <div
            className="fixed inset-0 bg-[#2A1810]/60 z-[60] flex items-center justify-center p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="meditation-title"
                className="relative flex w-full max-w-md flex-col items-center rounded-2xl border border-ds-border bg-ds-ivory p-8 text-center shadow-[0_24px_60px_-24px_rgba(66,43,28,0.45)]"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Turn sound on' : 'Turn sound off'}
                    aria-pressed={!isMuted}
                    className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-ds-maroon hover:bg-ds-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon"
                >
                    <Icon name={isMuted ? 'volume-off' : 'volume-on'} className="h-5 w-5" />
                </button>

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-ds-text-muted hover:bg-ds-parchment hover:text-ds-maroon focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon"
                >
                    <Icon name="x" className="h-5 w-5" />
                </button>

                <IconMedallion icon="meditation" size="lg" className="mb-4" />
                <h2 id="meditation-title" className="font-cormorant text-3xl font-semibold text-ds-text">{isOld ? 'A Moment of Peace' : 'A moment of stillness'}</h2>
                <p className="mt-1 mb-8 text-ds-text-muted">{isOld ? 'Close your eyes, breathe deeply.' : 'Sit comfortably, close your eyes and breathe slowly for five minutes.'}</p>

                <div className="relative mb-8 flex h-48 w-48 items-center justify-center">
                    <svg className="absolute h-full w-full" viewBox="0 0 100 100" aria-hidden="true">
                        <circle stroke="#F1E8D6" strokeWidth="3" fill="transparent" r="45" cx="50" cy="50" />
                        <circle
                            stroke="#6B1717"
                            strokeWidth="3"
                            strokeDasharray={2 * Math.PI * 45}
                            strokeDashoffset={(2 * Math.PI * 45) * (1 - progress / 100)}
                            strokeLinecap="round"
                            fill="transparent"
                            r="45"
                            cx="50"
                            cy="50"
                            style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 1s linear' }}
                        />
                    </svg>
                    <span className="font-cormorant text-5xl font-semibold tabular-nums text-ds-text" role="timer">{formatTime(timeRemaining)}</span>
                </div>

                {!isActive && timeRemaining === MEDITATION_DURATION_SECONDS ? (
                    <button
                        type="button"
                        onClick={toggleTimer}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-ds-maroon px-8 py-2.5 text-sm font-semibold text-ds-ivory hover:bg-[#801C1C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2"
                    >
                        <Icon name="play" className="h-4 w-4" /> {t.startMeditation}
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={toggleTimer}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-ds-border bg-white px-8 py-2.5 text-sm font-semibold text-ds-maroon hover:bg-ds-parchment focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2"
                    >
                        <Icon name={isActive ? 'pause' : 'play'} className="h-4 w-4" /> {isActive ? 'Pause' : 'Resume'}
                    </button>
                )}
            </div>
        </div>
    );
};

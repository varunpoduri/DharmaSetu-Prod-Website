import React from 'react';
import { CrowdLevel } from '../types';
import { SacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface CrowdLevelIndicatorProps {
    level: CrowdLevel;
    size: 'small' | 'large';
    /** Use on dark photographs (card image overlays). */
    onDark?: boolean;
}

/**
 * Crowd data in the catalogue is the usual footfall, not a live count,
 * so it is always labelled "Typical crowd". One maroon scale, four steps.
 */
export const CROWD_SCALE: Record<CrowdLevel, { label: string; steps: number; opacity: number; advice: string }> = {
    Low: { label: 'Light', steps: 1, opacity: 0.3, advice: 'Usually calm. A good time for an unhurried darshan.' },
    Medium: { label: 'Moderate', steps: 2, opacity: 0.55, advice: 'Usually a steady flow of devotees.' },
    High: { label: 'Busy', steps: 3, opacity: 0.8, advice: 'Usually busy. Allow extra time for the queue.' },
    'Very High': { label: 'Very busy', steps: 4, opacity: 1, advice: 'Usually very busy, especially on festivals and weekends. Plan for long queues.' },
};

/** Pre-redesign (Old) labels and advisories, shown when the Old content version is selected. */
const OLD_CROWD_TEXT: Record<CrowdLevel, { text: string; advice: string }> = {
    Low: { text: 'Low', advice: "It's a great time for a peaceful visit." },
    Medium: { text: 'Medium', advice: 'Expect a moderate number of devotees.' },
    High: { text: 'High', advice: 'The temple is busy. Please plan accordingly.' },
    'Very High': { text: 'Very High', advice: 'Extreme crowding. Plan your visit carefully.' },
};

const Scale = ({ steps, onDark }: { steps: number; onDark?: boolean }) => (
    <span aria-hidden="true" className="inline-flex items-end gap-[2px]">
        {[1, 2, 3, 4].map(i => (
            <span
                key={i}
                className={`w-[3px] rounded-sm ${i <= steps ? (onDark ? 'bg-ds-gold' : 'bg-ds-maroon') : onDark ? 'bg-white/30' : 'bg-ds-border'}`}
                style={{ height: `${4 + i * 2}px` }}
            />
        ))}
    </span>
);

export const CrowdLevelIndicator = ({ level, size, onDark }: CrowdLevelIndicatorProps) => {
    const { isOld } = useContentVersion();
    const config = CROWD_SCALE[level] || CROWD_SCALE.Low;
    const oldText = OLD_CROWD_TEXT[level] || OLD_CROWD_TEXT.Low;

    if (size === 'small') {
        return (
            <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    onDark ? 'border-white/25 bg-[#1E0711]/70 text-ds-ivory' : 'border-ds-border bg-white text-ds-text'
                }`}
                title={isOld ? `Crowd Level: ${oldText.text}` : 'Typical crowd, based on usual footfall'}
            >
                <Scale steps={config.steps} onDark={onDark} />
                <span>{isOld ? oldText.text : `Typical crowd: ${config.label.toLowerCase()}`}</span>
            </span>
        );
    }

    return (
        <div className="flex items-start gap-3">
            <SacredIcon name="sangha" size={22} className="mt-0.5 shrink-0 text-ds-gold-ink" />
            <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ds-text-muted">{isOld ? 'Crowd Level' : 'Typical crowd'}</p>
                <p className="mt-0.5 flex items-center gap-2 font-semibold text-ds-text">
                    <Scale steps={config.steps} />
                    {isOld ? oldText.text : config.label}
                </p>
                <p className="mt-1 text-sm text-ds-text-muted">{isOld ? oldText.advice : config.advice}</p>
            </div>
        </div>
    );
};

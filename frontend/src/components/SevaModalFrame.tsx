import React, { useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { IconMedallion, type SacredIconName } from './sacred';

/**
 * Shared frame for every booking, donation and seva modal (WP3):
 * a dark-pink header band with a gold rule, a parchment body and one footer row.
 * Keeping the shell in one place is what makes the modals look like one family.
 */

/** "₹2,100" — Indian digit grouping, no decimals. */
export const formatINR = (amount: number | null | undefined): string =>
    `₹${Math.round(Number(amount) || 0).toLocaleString('en-IN')}`;

/** "90 min" -> "90 minutes", "120 min" -> "2 hours", "Approx 1.5 hours" stays as written. */
export const formatDuration = (raw: string | null | undefined): string => {
    if (!raw) return '';
    const m = raw.trim().match(/^(\d+)\s*(?:min|mins|minutes)$/i);
    if (!m) return raw.trim().replace(/^approx\.?\s*/i, 'About ').replace(/^min\.?\s+/i, 'At least ').replace(/(\d)-(\d)/g, '$1–$2');
    const mins = parseInt(m[1], 10);
    if (mins % 60 === 0) {
        const h = mins / 60;
        return `${h} ${h === 1 ? 'hour' : 'hours'}`;
    }
    if (mins <= 90) return `${mins} minutes`;
    const h = Math.floor(mins / 60);
    return `${h} ${h === 1 ? 'hour' : 'hours'} ${mins % 60} minutes`;
};

/** "06:00 - 07:00" -> "6:00 am – 7:00 am". Unknown formats are returned unchanged. */
export const formatSlot = (slot: string | null | undefined): string => {
    if (!slot) return '';
    const fmt = (t: string) => {
        const m = t.trim().match(/^(\d{1,2}):(\d{2})$/);
        if (!m) return t.trim();
        const h = parseInt(m[1], 10);
        const suffix = h >= 12 ? 'pm' : 'am';
        return `${((h + 11) % 12) + 1}:${m[2]} ${suffix}`;
    };
    const parts = slot.split(/\s*-\s*/);
    return parts.length === 2 ? `${fmt(parts[0])} – ${fmt(parts[1])}` : slot;
};

/** Shared form-control classes in the brand palette, with a visible focus ring. */
export const FIELD_CLASS =
    'w-full rounded-xl border border-ds-border bg-white px-3.5 py-2.5 text-[15px] text-ds-text placeholder:text-[#8A7A6A] transition-colors focus:border-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/25';
export const LABEL_CLASS = 'mb-1.5 block text-sm font-semibold text-ds-text';
export const HINT_CLASS = 'mt-1 text-xs text-ds-text-muted';

/** Selectable option (time slot, amount, tier). */
export const choiceClass = (selected: boolean, disabled = false) =>
    `rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40 ${
        disabled
            ? 'cursor-not-allowed border-ds-border bg-ds-parchment text-[#A89A88]'
            : selected
                ? 'border-ds-maroon bg-ds-maroon text-white'
                : 'border-ds-border bg-white text-ds-text hover:border-[#CDBB8E] hover:bg-ds-parchment'
    }`;

export const BACK_LINK_CLASS =
    'inline-flex items-center gap-1 rounded-md text-sm font-semibold text-ds-maroon hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40';

// ---------------------------------------------------------------------------

interface SevaStepperProps {
    steps: string[];
    current: number;
}

/** Numbered steps (the order is real: each step unlocks the next). */
export const SevaStepper = ({ steps, current }: SevaStepperProps) => (
    <div className="border-b border-ds-border bg-ds-parchment px-5 py-3 sm:px-7">
        <p className="text-xs font-semibold text-ds-text-muted sm:hidden">
            Step {current + 1} of {steps.length}: <span className="text-ds-text">{steps[current]}</span>
        </p>
        <ol className="hidden items-center gap-2 sm:flex" aria-label="Booking steps">
            {steps.map((label, i) => {
                const done = i < current;
                const active = i === current;
                return (
                    <li key={label} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={active ? 'step' : undefined}>
                        <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-bold ${
                                done
                                    ? 'border-ds-maroon bg-ds-maroon text-white'
                                    : active
                                        ? 'border-ds-maroon bg-white text-ds-maroon'
                                        : 'border-ds-border bg-white text-[#9A8A78]'
                            }`}
                        >
                            {done ? <Icon name="check" className="h-3 w-3" /> : i + 1}
                        </span>
                        <span className={`whitespace-nowrap text-xs font-semibold ${active ? 'text-ds-text' : 'text-ds-text-muted'}`}>{label}</span>
                        {i < steps.length - 1 && <span aria-hidden="true" className={`h-px flex-1 ${done ? 'bg-ds-maroon/50' : 'bg-ds-border'}`} />}
                    </li>
                );
            })}
        </ol>
    </div>
);

// ---------------------------------------------------------------------------

interface SummaryRow {
    label: string;
    value: React.ReactNode;
}

/** Label / value list used on confirmation steps. */
export const SummaryList = ({ rows, total }: { rows: SummaryRow[]; total?: { label: string; value: React.ReactNode } }) => (
    <div className="overflow-hidden rounded-xl border border-ds-border bg-white">
        <dl className="divide-y divide-ds-border">
            {rows.filter(r => r.value !== undefined && r.value !== null && r.value !== '').map(({ label, value }) => (
                <div key={label} className="flex gap-4 px-4 py-2.5 text-sm">
                    <dt className="w-24 shrink-0 text-ds-text-muted">{label}</dt>
                    <dd className="min-w-0 flex-1 font-medium text-ds-text">{value}</dd>
                </div>
            ))}
        </dl>
        {total && (
            <div className="flex items-baseline justify-between border-t border-ds-border bg-ds-parchment px-4 py-3">
                <span className="text-sm font-semibold text-ds-text">{total.label}</span>
                <span className="font-cormorant text-2xl font-semibold text-ds-text">{total.value}</span>
            </div>
        )}
    </div>
);

// ---------------------------------------------------------------------------

interface SevaCalendarProps {
    month: Date;
    onMonthChange: (month: Date) => void;
    selected: Date | null;
    onSelect: (date: Date) => void;
    /** Return true to disable a day (past days are always disabled). */
    isDisabled?: (date: Date) => boolean;
    /** Optional small marker under a day number, e.g. typical crowd. */
    renderMarker?: (date: Date) => React.ReactNode;
    /** Optional accessible description per day. */
    describeDay?: (date: Date) => string | undefined;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const SevaCalendar = ({ month, onMonthChange, selected, onSelect, isDisabled, renderMarker, describeDay }: SevaCalendarProps) => {
    const today = useMemo(() => {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
    }, []);
    const year = month.getFullYear();
    const m = month.getMonth();
    const firstDay = new Date(year, m, 1).getDay();
    const daysInMonth = new Date(year, m + 1, 0).getDate();
    const canGoBack = year > today.getFullYear() || (year === today.getFullYear() && m > today.getMonth());
    const label = month.toLocaleString('en-IN', { month: 'long', year: 'numeric' });

    return (
        <div>
            <div className="mb-3 flex items-center justify-between">
                <button
                    type="button"
                    onClick={() => onMonthChange(new Date(year, m - 1, 1))}
                    disabled={!canGoBack}
                    aria-label="Previous month"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ds-border text-ds-maroon hover:bg-ds-parchment disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40"
                >
                    <Icon name="chevron-left" className="h-4 w-4" />
                </button>
                <p className="font-cormorant text-xl font-semibold text-ds-text" aria-live="polite">{label}</p>
                <button
                    type="button"
                    onClick={() => onMonthChange(new Date(year, m + 1, 1))}
                    aria-label="Next month"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-ds-border text-ds-maroon hover:bg-ds-parchment focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40"
                >
                    <Icon name="chevron-right" className="h-4 w-4" />
                </button>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={label}>
                {WEEKDAYS.map(d => (
                    <div key={d} className="pb-1 text-[11px] font-semibold text-ds-text-muted" aria-hidden="true">{d.slice(0, 2)}</div>
                ))}
                {Array.from({ length: firstDay }, (_, i) => <div key={`blank-${i}`} />)}
                {Array.from({ length: daysInMonth }, (_, i) => {
                    const day = i + 1;
                    const date = new Date(year, m, day);
                    const isPast = date < today;
                    const disabled = isPast || Boolean(isDisabled?.(date));
                    const isSelected = Boolean(selected && date.toDateString() === selected.toDateString());
                    const isToday = date.getTime() === today.getTime();
                    const extra = describeDay?.(date);
                    return (
                        <button
                            key={day}
                            type="button"
                            onClick={() => onSelect(date)}
                            disabled={disabled}
                            aria-pressed={isSelected}
                            aria-label={`${date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}${extra ? `, ${extra}` : ''}`}
                            className={`relative mx-auto flex h-10 w-10 flex-col items-center justify-center rounded-full text-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/50 ${
                                disabled
                                    ? 'cursor-not-allowed text-[#B8AA98]'
                                    : isSelected
                                        ? 'bg-ds-maroon font-semibold text-white'
                                        : 'text-ds-text hover:bg-ds-parchment'
                            } ${isToday && !isSelected ? 'font-semibold ring-1 ring-ds-gold' : ''}`}
                        >
                            {day}
                            {!disabled && renderMarker ? <span className="absolute bottom-1">{renderMarker(date)}</span> : null}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

// ---------------------------------------------------------------------------

export interface SevaModalFrameProps {
    titleId: string;
    title: React.ReactNode;
    eyebrow?: React.ReactNode;
    subtitle?: React.ReactNode;
    icon?: SacredIconName;
    onClose: () => void;
    /** Optional stepper row under the header. */
    steps?: string[];
    currentStep?: number;
    footer?: React.ReactNode;
    size?: 'md' | 'lg';
    children: React.ReactNode;
}

export const SevaModalFrame = ({
    titleId,
    title,
    eyebrow,
    subtitle,
    icon = 'diya',
    onClose,
    steps,
    currentStep = 0,
    footer,
    size = 'md',
    children,
}: SevaModalFrameProps) => {
    const panelRef = useRef<HTMLDivElement>(null);
    useFocusTrap(panelRef);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    // Portal to <body> so page-level stacking contexts (animated <main>, the mobile dock) never cover the dialog.
    const dialog = (
        <div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-[#1E0711]/60 p-0 sm:items-center sm:p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={panelRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                onClick={e => e.stopPropagation()}
                className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-ds-border bg-ds-ivory text-ds-text shadow-[0_24px_60px_-20px_rgba(30,7,17,0.45)] sm:rounded-2xl ${
                    size === 'lg' ? 'sm:max-w-2xl' : 'sm:max-w-lg'
                }`}
            >
                <header className="relative shrink-0 bg-ds-darkpink px-5 pb-5 pt-5 sm:px-7">
                    <div className="flex items-start gap-4 pr-10">
                        <IconMedallion icon={icon} tone="darkpink" size="sm" className="mt-0.5 shrink-0" />
                        <div className="min-w-0">
                            {eyebrow ? (
                                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ds-gold">{eyebrow}</p>
                            ) : null}
                            <h2 id={titleId} className="font-cormorant text-2xl font-semibold leading-tight text-ds-ivory sm:text-[1.75rem]">
                                {title}
                            </h2>
                            {subtitle ? <p className="mt-1 text-sm text-[#EADFCB]">{subtitle}</p> : null}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-[#EADFCB] transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold"
                    >
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-ds-gold to-transparent" />
                </header>

                {steps && steps.length > 1 ? <SevaStepper steps={steps} current={currentStep} /> : null}

                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-7">{children}</div>

                {footer ? <div className="shrink-0 border-t border-ds-border bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-7">{footer}</div> : null}
            </div>
        </div>
    );
    return typeof document !== 'undefined' ? createPortal(dialog, document.body) : dialog;
};

export default SevaModalFrame;

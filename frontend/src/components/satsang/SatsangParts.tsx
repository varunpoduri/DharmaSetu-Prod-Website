/**
 * Shared pieces for the Satsang Community pages (circle list and circle view).
 * Brand kit only: parchment / ivory / maroon / gold-ink, Cormorant headings, SacredIcon.
 */
import React, { useId, useState } from 'react';
import { SacredIcon } from '../sacred';
import { reportSatsangContent } from '../../services/apiService';
import { useToast } from '../../contexts/ToastContext';

export const CARD = 'bg-white border border-ds-border rounded-2xl shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]';
export const EYEBROW = 'text-xs uppercase tracking-[0.2em] font-semibold text-ds-gold-ink';
export const TEXTAREA = 'ds-input w-full resize-y min-h-[88px] leading-relaxed';
export const TEXT_MAX = 2000;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString('en-IN')} ${n === 1 ? one : many}`;
export { plural };

const rtf = typeof Intl !== 'undefined' && 'RelativeTimeFormat' in Intl ? new Intl.RelativeTimeFormat('en', { numeric: 'auto' }) : null;

/** "just now", "5 minutes ago", "yesterday", or a date for anything older than a week. */
export function timeAgo(iso: string, now = Date.now()): string {
    const t = new Date(iso).getTime();
    if (!Number.isFinite(t)) return '';
    const s = Math.round((t - now) / 1000);
    const abs = Math.abs(s);
    if (abs < 45) return 'just now';
    if (!rtf) return new Date(iso).toLocaleString();
    if (abs < 3600) return rtf.format(Math.round(s / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(s / 3600), 'hour');
    if (abs < 7 * 86400) return rtf.format(Math.round(s / 86400), 'day');
    return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export const fullTime = (iso: string) => {
    const d = new Date(iso);
    return Number.isFinite(d.getTime()) ? d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '';
};

export const Timestamp: React.FC<{ iso: string; className?: string }> = ({ iso, className = '' }) => (
    <time dateTime={iso} title={fullTime(iso)} className={`text-xs text-ds-text-muted tabular-nums ${className}`}>
        {timeAgo(iso)}
    </time>
);

/** Initial-letter monogram (no stock avatars, no emoji). */
export const Monogram: React.FC<{ name: string; size?: 'sm' | 'md' }> = ({ name, size = 'md' }) => {
    const letter = (name || '?').trim().charAt(0).toUpperCase() || '?';
    const dims = size === 'sm' ? 'h-7 w-7 text-sm' : 'h-9 w-9 text-base';
    return (
        <span aria-hidden="true" className={`${dims} inline-flex shrink-0 items-center justify-center rounded-full border border-ds-gold/70 bg-ds-ivory font-cormorant font-semibold text-ds-maroon`}>
            {letter}
        </span>
    );
};

/**
 * The circle itself: seats arranged in a ring around the sangha mark. One filled seat per
 * member (up to 12), gold seats for people here right now. Driven only by real counts.
 */
export const AssemblyRing: React.FC<{ members: number; online?: number; size?: number; className?: string }> = ({ members, online = 0, size = 72, className = '' }) => {
    const seats = 12;
    const filled = Math.min(members, seats);
    const live = Math.min(online, filled);
    const dots = Array.from({ length: seats }, (_, i) => {
        const a = ((360 / seats) * i - 90) * (Math.PI / 180);
        return { x: 50 + 41 * Math.cos(a), y: 50 + 41 * Math.sin(a) };
    });
    return (
        <span className={`relative inline-flex shrink-0 items-center justify-center ${className}`} style={{ width: size, height: size }} aria-hidden="true">
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
                <circle cx="50" cy="50" r="41" fill="none" stroke="#E8DFC9" strokeWidth="1" />
                <circle cx="50" cy="50" r="30" fill="#FFFDF9" stroke="#E7C056" strokeWidth="1.2" />
                {dots.map((d, i) => {
                    const isLive = i < live;
                    const isFilled = i < filled;
                    return (
                        <circle
                            key={i}
                            cx={d.x}
                            cy={d.y}
                            r={isFilled ? 5.2 : 4.2}
                            fill={isLive ? '#E7C056' : isFilled ? '#6B1717' : '#FFFFFF'}
                            stroke={isLive ? '#7A5C17' : isFilled ? '#6B1717' : '#D9CBB0'}
                            strokeWidth="1.2"
                        />
                    );
                })}
            </svg>
            <SacredIcon name="sangha" size={Math.round(size * 0.32)} className="relative text-ds-gold-ink" />
        </span>
    );
};

/** Text area with a visible label, live character count and Ctrl/Cmd+Enter submit. */
export const Composer: React.FC<{
    label: string;
    placeholder?: string;
    submitLabel: string;
    busy?: boolean;
    onSubmit: (text: string) => Promise<boolean> | boolean;
    onTyping?: () => void;
    rows?: number;
    autoFocus?: boolean;
    onCancel?: () => void;
    hideLabel?: boolean;
}> = ({ label, placeholder, submitLabel, busy, onSubmit, onTyping, rows = 3, autoFocus, onCancel, hideLabel }) => {
    const id = useId();
    const [text, setText] = useState('');
    const remaining = TEXT_MAX - text.length;
    const canSend = text.trim().length > 0 && remaining >= 0 && !busy;

    const submit = async () => {
        if (!canSend) return;
        const ok = await onSubmit(text.trim());
        if (ok) setText('');
    };

    return (
        <form
            className="flex flex-col gap-2"
            onSubmit={(e) => {
                e.preventDefault();
                void submit();
            }}
        >
            <label htmlFor={id} className={hideLabel ? 'sr-only' : 'text-sm font-semibold text-ds-text'}>{label}</label>
            <textarea
                id={id}
                rows={rows}
                value={text}
                autoFocus={autoFocus}
                placeholder={placeholder}
                maxLength={TEXT_MAX + 200}
                aria-describedby={`${id}-count`}
                onChange={(e) => {
                    setText(e.target.value);
                    onTyping?.();
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        void submit();
                    }
                }}
                className={TEXTAREA}
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p id={`${id}-count`} className={`text-xs tabular-nums ${remaining < 0 ? 'text-ds-error font-semibold' : 'text-ds-text-muted'}`}>
                    {remaining < 0 ? `${Math.abs(remaining)} characters over the limit` : `${remaining.toLocaleString('en-IN')} characters left`}
                </p>
                <div className="flex items-center gap-2">
                    {onCancel ? (
                        <button type="button" className="btn-tertiary btn-sm" onClick={onCancel}>Cancel</button>
                    ) : null}
                    <button type="submit" className="btn-primary btn-sm" disabled={!canSend} aria-disabled={!canSend}>
                        {busy ? 'Sending…' : submitLabel}
                    </button>
                </div>
            </div>
        </form>
    );
};

/** "Report" link that opens a short inline form and records the report on the server. */
export const ReportAction: React.FC<{
    targetType: 'post' | 'reply' | 'message';
    targetId: string;
    token?: string;
    onNeedSignIn: () => void;
    className?: string;
}> = ({ targetType, targetId, token, onNeedSignIn, className = '' }) => {
    const { addToast } = useToast();
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState('');
    const [busy, setBusy] = useState(false);
    const [sent, setSent] = useState(false);
    const id = useId();

    if (sent) return <span className={`text-xs text-ds-text-muted ${className}`}>Reported</span>;

    const send = async () => {
        if (!token) return onNeedSignIn();
        setBusy(true);
        try {
            await reportSatsangContent({ targetType, targetId, reason: reason.trim() || undefined }, token);
            setSent(true);
            setOpen(false);
            addToast('Report sent. The Dharma Setu team will review it.', 'success');
        } catch (err) {
            addToast(err instanceof Error ? err.message : 'Report could not be sent. Try again.', 'error');
        } finally {
            setBusy(false);
        }
    };

    if (!open) {
        return (
            <button
                type="button"
                className={`text-xs font-semibold text-ds-text-muted underline-offset-4 hover:text-ds-maroon hover:underline ${className}`}
                onClick={() => (token ? setOpen(true) : onNeedSignIn())}
            >
                Report
            </button>
        );
    }
    return (
        <div className={`mt-2 w-full rounded-xl border border-ds-border bg-ds-parchment p-3 ${className}`}>
            <label htmlFor={id} className="text-xs font-semibold text-ds-text">What is wrong with this {targetType}? (optional)</label>
            <input
                id={id}
                className="ds-input mt-1 w-full text-sm"
                value={reason}
                maxLength={500}
                autoFocus
                onChange={(e) => setReason(e.target.value)}
                placeholder="For example: abusive, spam, off topic"
            />
            <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="btn-tertiary btn-sm" onClick={() => setOpen(false)}>Cancel</button>
                <button type="button" className="btn-secondary btn-sm" onClick={send} disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
            </div>
        </div>
    );
};

/** Centered note for empty, error and signed-out states. */
export const StateNote: React.FC<{
    icon?: React.ComponentProps<typeof SacredIcon>['name'];
    title: string;
    body?: React.ReactNode;
    action?: React.ReactNode;
    tone?: 'plain' | 'error';
    compact?: boolean;
}> = ({ icon = 'sangha', title, body, action, tone = 'plain', compact }) => (
    <div className={`flex flex-col items-center text-center ${compact ? 'gap-2 px-4 py-6' : 'gap-3 px-6 py-12'} ${tone === 'error' ? 'text-ds-error' : ''}`}>
        <span className={`inline-flex items-center justify-center rounded-full border ${tone === 'error' ? 'border-ds-error/30 bg-ds-error-bg' : 'border-ds-gold/60 bg-ds-ivory'} ${compact ? 'h-11 w-11' : 'h-14 w-14'}`}>
            <SacredIcon name={icon} size={compact ? 22 : 28} className={tone === 'error' ? 'text-ds-error' : 'text-ds-gold-ink'} />
        </span>
        <p className={`font-cormorant font-semibold ${compact ? 'text-xl' : 'text-2xl'} ${tone === 'error' ? 'text-ds-error' : 'text-ds-text'}`}>{title}</p>
        {body ? <div className="max-w-md text-sm leading-relaxed text-ds-text-muted">{body}</div> : null}
        {action ? <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div> : null}
    </div>
);

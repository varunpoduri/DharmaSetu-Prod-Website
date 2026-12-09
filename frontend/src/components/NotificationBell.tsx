import React, { useState, useRef, useEffect } from 'react';
import { useNotifications } from '../contexts/NotificationContext';
import { AppNotification } from '../types';
import { SacredIcon, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

/** One line-art icon per notification type, all in gold ink. */
const ICON_MAP: Record<AppNotification['type'], SacredIconName> = {
    booking: 'calendar-panchang',
    sankalpa: 'sankalpa',
    achievement: 'kamal',
    reminder: 'bell',
    system: 'om',
};

/** `old` restores the pre-redesign short format (5m ago, 3h ago, 2d ago). */
function timeAgo(ts: string, old = false): string {
    const diff = Date.now() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return old ? `${mins}m ago` : `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return old ? `${hrs}h ago` : `${hrs} h ago`;
    const days = Math.floor(hrs / 24);
    if (old) return `${days}d ago`;
    return days === 1 ? 'Yesterday' : `${days} days ago`;
}

export const NotificationBell: React.FC<{ className?: string }> = ({ className = '' }) => {
    const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll } = useNotifications();
    const { isOld } = useContentVersion();
    const [isOpen, setIsOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) setIsOpen(false);
        };
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKey);
        };
    }, [isOpen]);

    return (
        <div className={`relative ${className}`} ref={panelRef}>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                aria-expanded={isOpen}
                aria-haspopup="dialog"
                className="relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-ds-gold-ink transition-colors hover:bg-[#F3EAD8] hover:text-ds-maroon"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
            >
                <SacredIcon name="bell" size={22} />
                {unreadCount > 0 && (
                    <span
                        aria-hidden="true"
                        className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-ds-parchment bg-ds-maroon px-1 text-[10px] font-semibold leading-none text-ds-ivory"
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div
                    role="dialog"
                    aria-label="Notifications"
                    className="absolute right-0 top-full z-50 mt-2 flex max-h-[70vh] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-ds-2"
                >
                    <div className="flex items-center justify-between border-b border-ds-border bg-ds-parchment px-4 py-3">
                        <h3 className="font-cormorant text-lg font-semibold text-ds-text">Notifications</h3>
                        <div className="flex items-center gap-3">
                            {unreadCount > 0 && (
                                <button type="button" onClick={markAllAsRead} className="text-xs font-semibold text-ds-maroon hover:underline underline-offset-4">
                                    Mark all read
                                </button>
                            )}
                            {notifications.length > 0 && (
                                <button type="button" onClick={clearAll} className="text-xs font-semibold text-ds-text-muted hover:text-ds-maroon">
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                                <SacredIcon name="bell" size={32} className="mb-3 text-ds-gold-ink/60" />
                                <p className="text-sm font-medium text-ds-text">No notifications yet</p>
                                <p className="mt-1 text-xs text-ds-text-muted">
                                    {isOld ? "We'll notify you about bookings & updates" : 'Booking updates and reminders will appear here.'}
                                </p>
                            </div>
                        ) : (
                            notifications.map(notif => (
                                <button
                                    type="button"
                                    key={notif.id}
                                    onClick={() => markAsRead(notif.id)}
                                    className={`flex w-full items-start gap-3 border-b border-ds-border/60 px-4 py-3 text-left transition-colors hover:bg-ds-parchment ${!notif.read ? 'bg-[#FBF6EC]' : ''}`}
                                >
                                    <SacredIcon name={ICON_MAP[notif.type] ?? 'om'} size={20} className="mt-0.5 shrink-0 text-ds-gold-ink" />
                                    <div className="min-w-0 flex-1">
                                        <p className={`text-sm leading-tight ${!notif.read ? 'font-semibold text-ds-text' : 'text-ds-text'}`}>{notif.title}</p>
                                        <p className="mt-0.5 line-clamp-2 text-xs text-ds-text-muted">{notif.message}</p>
                                        <p className="mt-1 text-xs text-ds-text-muted">{timeAgo(notif.timestamp, isOld)}</p>
                                    </div>
                                    {!notif.read && <span aria-label="Unread" className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-ds-maroon" />}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

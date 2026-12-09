import React, { useEffect } from 'react';

const FOCUSABLE = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([type="hidden"])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])',
].join(',');

const getFocusable = (root: HTMLElement): HTMLElement[] =>
    Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        el => el.getAttribute('aria-hidden') !== 'true' && el.getClientRects().length > 0
    );

interface FocusTrapOptions {
    /** Selector (inside the container) for the element to focus on open. Defaults to the first focusable element. */
    initialFocus?: string;
}

/**
 * Keeps keyboard focus inside `containerRef` while `active` is true:
 * focuses the first item (or `initialFocus`) on activation, wraps Tab / Shift+Tab,
 * and returns focus to whatever was focused before (e.g. the menu button) on deactivation/unmount.
 *
 * Backwards compatible with the older `useFocusTrap(modalRef)` call used by modals.
 */
export const useFocusTrap = (
    containerRef: React.RefObject<HTMLElement | null>,
    active: boolean = true,
    options: FocusTrapOptions = {}
) => {
    const { initialFocus } = options;

    useEffect(() => {
        if (!active) return;
        const previouslyFocused = document.activeElement as HTMLElement | null;

        // setTimeout (not rAF) so it also runs in background tabs; waits for the container to mount.
        const timer = setTimeout(() => {
            const root = containerRef.current;
            if (!root) return;
            const target = (initialFocus && root.querySelector<HTMLElement>(initialFocus)) || getFocusable(root)[0];
            target?.focus({ preventScroll: true });
        }, 0);

        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Tab') return;
            const root = containerRef.current;
            if (!root) return;
            const current = document.activeElement as HTMLElement | null;
            const focusIsInside = !!current && root.contains(current);
            const focusIsNowhere = !current || current === document.body;
            // Leave focus alone if it is inside some other widget (e.g. a nested modal with its own trap).
            if (!focusIsInside && !focusIsNowhere) return;

            const items = getFocusable(root);
            if (items.length === 0) {
                e.preventDefault();
                return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            if (!focusIsInside) {
                e.preventDefault();
                (e.shiftKey ? last : first).focus();
            } else if (e.shiftKey && current === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && current === last) {
                e.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        return () => {
            clearTimeout(timer);
            document.removeEventListener('keydown', onKeyDown);
            if (previouslyFocused && previouslyFocused !== document.body && document.contains(previouslyFocused)) {
                previouslyFocused.focus({ preventScroll: true });
            }
        };
    }, [containerRef, active, initialFocus]);
};

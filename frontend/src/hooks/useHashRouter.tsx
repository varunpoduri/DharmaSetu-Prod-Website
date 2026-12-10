import { useState, useEffect, useRef } from 'react';
import { View } from '../types';
import { pathToRoute, hashToRoute, routeToPath, NAVIGATE_EVENT } from '../routes';

interface Route {
    view: View;
    id: string | null;
}

/**
 * Path-based router (kept under its old name so existing imports keep working).
 *
 * Pages live at real addresses such as `/dharma-mart`. Legacy hash links
 * (`#/mart`), which many components still set, are converted to the matching
 * path with `history.replaceState`, so the back button and crawlers both see
 * clean URLs.
 */
const readLocation = (): Route => {
    const fromHash = hashToRoute(window.location.hash);
    const route = fromHash ?? pathToRoute(window.location.pathname);
    return { view: route.view as View, id: route.id };
};

/** Rewrite the address bar to the canonical path for the current route. */
const canonicalise = () => {
    const route = readLocation();
    const path = routeToPath(route.view, route.id);
    const hasLegacyHash = hashToRoute(window.location.hash) !== null;
    if (hasLegacyHash || path !== window.location.pathname) {
        // Keep a plain in-page anchor (`#how-it-works`) so App can scroll to that section.
        const anchor = hasLegacyHash ? '' : window.location.hash;
        window.history.replaceState(window.history.state, '', path + window.location.search + anchor);
    }
};

export const useHashRouter = (): Route => {
    const [route, setRoute] = useState<Route>(() => {
        canonicalise();
        return readLocation();
    });
    const prevViewRef = useRef(route.view);

    useEffect(() => {
        const update = () => {
            canonicalise();
            const next = readLocation();
            setRoute(prev => (prev.view === next.view && prev.id === next.id ? prev : next));

            // Scroll main content to top when the view changes
            if (prevViewRef.current !== next.view) {
                const main = document.getElementById('main-content');
                if (main) {
                    main.scrollTo({ top: 0, behavior: 'instant' });
                } else {
                    window.scrollTo({ top: 0, behavior: 'instant' });
                }
            }
            prevViewRef.current = next.view;
        };

        const onHashChange = () => {
            // Ignore in-page anchors such as the "skip to content" link.
            if (hashToRoute(window.location.hash) === null) return;
            update();
        };

        window.addEventListener('hashchange', onHashChange);
        window.addEventListener('popstate', update);
        window.addEventListener(NAVIGATE_EVENT, update);
        return () => {
            window.removeEventListener('hashchange', onHashChange);
            window.removeEventListener('popstate', update);
            window.removeEventListener(NAVIGATE_EVENT, update);
        };
    }, []);

    return route;
};

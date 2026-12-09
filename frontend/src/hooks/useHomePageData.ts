import { useState, useEffect, useCallback, useRef } from 'react';
import * as api from '../services/apiService';
import { Language, RemoteSeva } from '../types';
import { dataCache } from '../services/dataCache';

/**
 * Data for the Home page. Home only shows content from live modules, so it
 * loads just the Paroksha Seva catalogue. Each key carries its own loading
 * and error flag so a section can show a skeleton, an error with retry, or
 * an empty state independently.
 */
interface HomePageData {
    sevas: RemoteSeva[];
}

type Flags = Record<keyof HomePageData, boolean>;
export type SectionErrors = Flags;

const NO_ERRORS: Flags = { sevas: false };
const ALL_LOADING: Flags = { sevas: true };
const NONE_LOADING: Flags = { sevas: false };

const getInitialState = (): { data: HomePageData; loading: Flags } => {
    const sevas = dataCache.peek<RemoteSeva>('remote_sevas') || [];
    return { data: { sevas }, loading: { sevas: sevas.length === 0 } };
};

export const useHomePageData = (language: Language) => {
    const [initialState] = useState(getInitialState);
    const [data, setData] = useState<HomePageData>(initialState.data);
    const [isLoading, setIsLoading] = useState<Flags>(initialState.loading);
    const [errors, setErrors] = useState<Flags>(NO_ERRORS);
    const hasLoadedRef = useRef(initialState.data.sevas.length > 0);

    const fetchData = useCallback(async (isSilent = false) => {
        if (!isSilent && !hasLoadedRef.current) setIsLoading(ALL_LOADING);
        const keys: (keyof HomePageData)[] = ['sevas'];
        const results = await Promise.allSettled([api.getRemoteSevas(language)]);
        const nextErrors = { ...NO_ERRORS };
        const fulfilled: Partial<HomePageData> = {};
        results.forEach((result, i) => {
            const key = keys[i];
            if (result.status === 'fulfilled') {
                fulfilled[key] = result.value;
            } else {
                nextErrors[key] = true;
                console.error(`Failed to load home section "${key}":`, result.reason);
            }
        });
        // Keep previously loaded data for sections that failed this time.
        setData(prev => ({ ...prev, ...fulfilled }));
        setErrors(nextErrors);
        if (results.some(r => r.status === 'fulfilled')) hasLoadedRef.current = true;
        setIsLoading(NONE_LOADING);
    }, [language]);

    useEffect(() => {
        // With cached data, refresh in the background without a skeleton flicker.
        fetchData(hasLoadedRef.current);

        const handleDataUpdate = (e: Event) => {
            const key = (e as CustomEvent).detail?.key;
            if (key === 'remote_sevas') fetchData(true);
        };
        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        return () => window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
    }, [fetchData]);

    /** Re-fetch; failed sections show their skeleton again while retrying. */
    const retry = useCallback(() => {
        setIsLoading(prev => {
            const next = { ...prev };
            (Object.keys(errors) as (keyof HomePageData)[]).forEach(k => { if (errors[k]) next[k] = true; });
            return next;
        });
        setErrors(NO_ERRORS);
        fetchData(true);
    }, [fetchData, errors]);

    return { data, isLoading, errors, retry };
};

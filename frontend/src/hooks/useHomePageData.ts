import { useState, useEffect, useCallback, useRef } from 'react';
import * as api from '../services/apiService';
import { Temple, Pooja, Yatra, Book, MajorEvent, Testimonial, Language, Pandit } from '../types';
import { dataCache } from '../services/dataCache';

interface HomePageData {
    temples: Temple[];
    poojas: Pooja[];
    yatras: Yatra[];
    books: Book[];
    events: MajorEvent[];
    testimonials: Testimonial[];
    pandits: Pandit[];
}

interface LoadingStates {
    temples: boolean;
    poojas: boolean;
    yatras: boolean;
    books: boolean;
    events: boolean;
    testimonials: boolean;
    pandits: boolean;
}

export type SectionErrors = Record<keyof HomePageData, boolean>;

const NO_ERRORS: SectionErrors = { temples: false, poojas: false, yatras: false, books: false, events: false, testimonials: false, pandits: false };

const getInitialDataAndLoading = (): { data: HomePageData; loading: LoadingStates } => {
    const temples = dataCache.peek<Temple>('temples') || [];
    const poojas = dataCache.peek<Pooja>('poojas') || [];
    const yatras = dataCache.peek<Yatra>('yatras') || [];
    const books = dataCache.peek<Book>('books') || [];
    const events = dataCache.peek<MajorEvent>('events') || [];
    const pandits = dataCache.peek<Pandit>('pandits') || [];

    const hasAny = temples.length > 0;

    return {
        data: {
            temples,
            poojas,
            yatras,
            books,
            events,
            testimonials: [],
            pandits,
        },
        loading: {
            temples: temples.length === 0,
            poojas: poojas.length === 0,
            yatras: yatras.length === 0,
            books: books.length === 0,
            events: events.length === 0,
            testimonials: !hasAny,
            pandits: pandits.length === 0,
        }
    };
};

export const useHomePageData = (language: Language) => {
    const [initialState] = useState(getInitialDataAndLoading);
    const [data, setData] = useState<HomePageData>(initialState.data);
    const [isLoading, setIsLoading] = useState<LoadingStates>(initialState.loading);
    const [errors, setErrors] = useState<SectionErrors>(NO_ERRORS);
    const hasLoadedRef = useRef(initialState.data.temples.length > 0);

    const fetchData = useCallback(async (isSilent = false) => {
        if (!isSilent && !hasLoadedRef.current) {
            setIsLoading({
                temples: true,
                poojas: true,
                yatras: true,
                books: true,
                events: true,
                testimonials: true,
                pandits: true,
            });
        }
        const keys: (keyof HomePageData)[] = ['temples', 'poojas', 'yatras', 'books', 'events', 'testimonials', 'pandits'];
        const results = await Promise.allSettled<unknown>([
            api.getTemples(language),
            api.getPoojas(language),
            api.getYatras(language),
            api.getBooks(language),
            api.getMajorEvents(language),
            api.getTestimonials(),
            api.getPandits(language)
        ]);
        const nextErrors = { ...NO_ERRORS };
        const fulfilled: Partial<HomePageData> = {};
        results.forEach((result, i) => {
            const key = keys[i];
            if (result.status === 'fulfilled') {
                (fulfilled as Record<string, unknown>)[key] = result.value;
            } else {
                nextErrors[key] = true;
                console.error(`Failed to load home section "${key}":`, result.reason);
            }
        });
        // Keep previously loaded data for sections that failed this time.
        setData(prev => ({ ...prev, ...fulfilled }));
        setErrors(nextErrors);
        if (results.some(r => r.status === 'fulfilled')) hasLoadedRef.current = true;
        setIsLoading({ temples: false, poojas: false, yatras: false, books: false, events: false, testimonials: false, pandits: false });
    }, [language]);

    useEffect(() => {
        // If data is already in cache, perform background fetch without skeleton flicker
        fetchData(hasLoadedRef.current);

        const handleDataUpdate = (e: Event) => {
            const customEvent = e as CustomEvent;
            const relevantKeys = ['temples', 'poojas', 'yatras', 'books', 'events', 'pandits'];
            if (relevantKeys.includes(customEvent.detail?.key)) {
                fetchData(true);
            }
        };

        window.addEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);

        return () => {
            window.removeEventListener(api.DATA_UPDATED_EVENT, handleDataUpdate);
        };
    }, [fetchData]);

    // Re-fetch; failed sections show their skeleton again while retrying.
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

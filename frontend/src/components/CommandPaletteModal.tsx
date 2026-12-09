import React, { useState, useEffect, useRef } from 'react';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { SearchResults, Language } from '../types';
import { SacredIcon } from './sacred';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useContentVersion } from '../contexts/ContentVersion';

interface CommandPaletteModalProps {
    onClose: () => void;
    language: Language;
}

const GROUP_HEADING = 'mb-2 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-ds-gold-ink';
const RESULT_ROW = 'group flex w-full items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left transition-colors hover:border-ds-border hover:bg-white';

export const CommandPaletteModal = ({ onClose, language }: CommandPaletteModalProps) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<SearchResults | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef, true, { initialFocus: 'input' });
    const { isOld } = useContentVersion();

    useEffect(() => {
        inputRef.current?.focus();
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEscape);
        return () => window.removeEventListener('keydown', handleEscape);
    }, [onClose]);

    useEffect(() => {
        if (!query.trim()) {
            setResults(null);
            setIsLoading(false);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setIsLoading(true);
            try {
                const res = await api.searchAll(query, language, { crowd: [], deity: [], distance: 0 }, null);
                setResults(res);
            } catch (error) {
                console.error('Search failed:', error);
            } finally {
                setIsLoading(false);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [query, language]);

    const navigateTo = (path: string) => {
        window.location.hash = path;
        onClose();
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            navigateTo(`search/${query.trim()}`);
        }
    };

    const noResults = !isLoading && results && results.temples.length === 0 && results.books.length === 0 && results.events.length === 0;

    return (
        <div
            className="fixed inset-0 z-[100] flex h-full w-full items-start justify-center overflow-y-auto bg-[#2A0816]/55 p-4 pt-[12vh] animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                className="w-full max-w-2xl overflow-hidden rounded-2xl border border-ds-border bg-ds-ivory shadow-ds-2"
                onClick={e => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Search Dharma Setu"
            >
                <div className="flex items-center gap-2 border-b border-ds-border px-4">
                    <Icon name="search" className="h-5 w-5 shrink-0 text-ds-gold-ink" />
                    <form onSubmit={handleFormSubmit} className="flex-1" role="search">
                        <label htmlFor="command-search" className="sr-only">Search</label>
                        <input
                            id="command-search"
                            ref={inputRef}
                            type="search"
                            className="w-full border-none bg-transparent px-2 py-4 text-lg text-ds-text placeholder:text-[#8A7868] focus:outline-none focus:ring-0"
                            placeholder={isOld ? 'Search Temples, Texts, Events... (Press Enter to view all)' : 'Search temples, texts and events'}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                    </form>
                    <div className="flex items-center gap-2">
                        {isLoading && <span className="text-xs text-ds-text-muted" role="status">Searching</span>}
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-md border border-ds-border bg-white px-2 py-1 text-xs font-medium text-ds-text-muted hover:text-ds-text"
                            aria-label="Close search"
                        >
                            {isOld ? 'ESC' : 'Esc'}
                        </button>
                    </div>
                </div>

                {query && (
                    <div className="max-h-[50vh] overflow-y-auto bg-ds-parchment p-2">
                        {noResults ? (
                            <div className="p-8 text-center text-ds-text-muted">
                                <p>{isOld ? 'No results found for' : 'No results for'} &ldquo;{query}&rdquo;.</p>
                                <p className="mt-1 text-sm">{isOld ? 'Press Enter to do a full search.' : 'Press Enter to search every section.'}</p>
                            </div>
                        ) : (
                            <div className="space-y-4 p-2">
                                {results?.temples.length ? (
                                    <div>
                                        <h3 className={GROUP_HEADING}>{isOld ? 'Temples & Spaces' : 'Temples'}</h3>
                                        <div className="space-y-1">
                                            {results.temples.slice(0, 4).map(t => (
                                                <button key={t.id} type="button" onClick={() => navigateTo(`templeDetail/${t.id}`)} className={RESULT_ROW}>
                                                    <span className="flex min-w-0 items-center gap-3">
                                                        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-ds-border">
                                                            <img src={t.imageUrl} alt="" className="h-full w-full object-cover" />
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="line-clamp-1 font-semibold text-ds-text group-hover:text-ds-maroon">{t.name}</span>
                                                            <span className="line-clamp-1 text-xs text-ds-text-muted">{t.location}</span>
                                                        </span>
                                                    </span>
                                                    <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-ds-text-muted group-hover:text-ds-maroon" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}

                                {results?.books.length ? (
                                    <div>
                                        <h3 className={`${GROUP_HEADING} mt-4`}>Dharma Gurukul</h3>
                                        <div className="space-y-1">
                                            {results.books.slice(0, 3).map(b => (
                                                <button key={b.id} type="button" onClick={() => navigateTo(`bookReader/${b.contentKey}`)} className={RESULT_ROW}>
                                                    <span className="flex min-w-0 items-center gap-3">
                                                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-ds-border bg-white text-ds-gold-ink">
                                                            <SacredIcon name="book-open-ornate" size={20} />
                                                        </span>
                                                        <span className="line-clamp-1 font-semibold text-ds-text group-hover:text-ds-maroon">{b.name}</span>
                                                    </span>
                                                    <Icon name="chevron-right" className="h-4 w-4 shrink-0 text-ds-text-muted group-hover:text-ds-maroon" />
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                )}

                {query && results && (
                    <div className="border-t border-ds-border bg-ds-ivory p-2">
                        <button type="button" onClick={(e) => handleFormSubmit(e as unknown as React.FormEvent)} className="btn-secondary w-full">
                            <Icon name="search" className="h-4 w-4" />
                            See all results for &ldquo;{query}&rdquo;
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

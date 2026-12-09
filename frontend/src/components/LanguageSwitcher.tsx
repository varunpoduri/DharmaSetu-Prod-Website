import React from 'react';
import { Language } from '../types';
import { useContentVersion } from '../contexts/ContentVersion';

interface LanguageSwitcherProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
}

/** Each language is labelled in its own script, never with a flag or symbol. */
const LANGUAGES = [
    { id: Language.EN, label: 'EN', oldLabel: 'EN', name: 'English', lang: 'en' },
    { id: Language.HI, label: 'हिं', oldLabel: 'HI', name: 'हिन्दी (Hindi)', lang: 'hi' },
    { id: Language.TE, label: 'తె', oldLabel: 'TE', name: 'తెలుగు (Telugu)', lang: 'te' },
];

export const LanguageSwitcher = ({ currentLang, setLang }: LanguageSwitcherProps) => {
    const { isOld } = useContentVersion();
    return (
    <div
        role="group"
        aria-label="Choose language"
        className="inline-flex items-center gap-0.5 rounded-full border border-ds-border bg-white p-0.5"
    >
        {LANGUAGES.map(lang => {
            const isActive = currentLang === lang.id;
            return (
                <button
                    key={lang.id}
                    type="button"
                    lang={lang.lang}
                    onClick={() => setLang(lang.id)}
                    aria-pressed={isActive}
                    title={lang.name}
                    // Active: ivory on maroon (~11:1). Inactive: body ink on white (~8:1).
                    className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full px-2.5 text-[13px] font-semibold transition-colors ${
                        isActive ? 'bg-ds-maroon text-ds-ivory' : 'text-ds-text-muted hover:bg-ds-parchment hover:text-ds-text'
                    }`}
                >
                    <span aria-hidden="true">{isOld ? lang.oldLabel : lang.label}</span>
                    <span className="sr-only">{lang.name}</span>
                </button>
            );
        })}
    </div>
);
};

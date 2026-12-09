
import React from 'react';
import { Language } from '../types';

interface LanguageSwitcherProps {
    currentLang: Language;
    setLang: (lang: Language) => void;
}

export const LanguageSwitcher = ({ currentLang, setLang }: LanguageSwitcherProps) => {
    const languages = [
        { id: Language.EN, label: 'EN', name: 'English' },
        { id: Language.HI, label: 'HI', name: 'हिन्दी (Hindi)' },
        { id: Language.TE, label: 'TE', name: 'తెలుగు (Telugu)' },
    ];

    return (
        <div
            role="group"
            aria-label="Choose language"
            className="flex items-center bg-[#F3EAD8] border border-[#E8DFC9] rounded-full p-1 shadow-inner"
        >
            {languages.map(lang => {
                const isActive = currentLang === lang.id;
                return (
                    <button
                        key={lang.id}
                        type="button"
                        onClick={() => setLang(lang.id)}
                        aria-pressed={isActive}
                        title={lang.name}
                        // Active: white on maroon #6B1717 (~11:1). Inactive: #3B0F0F on cream (~14:1).
                        className={`px-3 py-1 text-sm font-bold rounded-full transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717] ${
                            isActive
                                ? 'bg-[#6B1717] text-white shadow'
                                : 'text-[#3B0F0F] hover:bg-[#E8DFC9]'
                        }`}
                    >
                        {lang.label}
                        <span className="sr-only"> – {lang.name}</span>
                    </button>
                );
            })}
        </div>
    );
};

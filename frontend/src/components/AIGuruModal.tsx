import React, { useEffect, useRef } from 'react';
import { I18nContent, Temple, Book, Pooja } from '../types';
import { AIGuru } from './AIGuru';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { IconMedallion } from './sacred';
import { navigate } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';

interface AIGuruModalProps {
    onClose: () => void;
    t: I18nContent;
    temple?: Temple;
    book?: Book;
    pooja?: Pooja;
    pillar?: any;
}

export const AIGuruModal = ({ onClose, t, temple, book, pooja, pillar }: AIGuruModalProps) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef, true, { initialFocus: '#ai-guru-input' });
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const { isOld } = useContentVersion();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    let title = isOld ? 'Ask Deva-GPT' : 'Ask the AI Guru';
    if (temple) title = `Ask about ${temple.name}`;
    if (book) title = `Ask about ${book.name}`;
    if (pooja) title = `Ask about ${pooja.name}`;
    if (pillar) title = pillar.title;

    const handlePoojaBooking = (poojaToBook: Pooja) => {
        if (!currentUser) {
            openModal('login');
        } else {
            // Close the current AI modal before opening the new one
            onClose();
            // Need a slight delay to allow the state to update properly
            setTimeout(() => {
                openModal('poojaBooking', { pooja: poojaToBook });
            }, 100);
        }
    };

    const handleBuyItem = () => {
        onClose();
        navigate('mart');
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ds-mocha/50 p-0 sm:p-4 animate-fade-in"
            onClick={onClose}
        >
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="ai-guru-modal-title"
                aria-describedby="ai-guru-modal-desc"
                className="relative flex h-[100dvh] w-full max-w-2xl flex-col overflow-hidden border border-ds-border bg-ds-parchment text-ds-text shadow-2xl sm:h-[90vh] sm:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex shrink-0 items-center gap-4 border-b border-ds-border bg-white px-5 py-4 sm:px-6">
                    <IconMedallion icon="guru" size="sm" />
                    <div className="min-w-0 flex-1">
                        <h2 id="ai-guru-modal-title" className="truncate font-cormorant text-2xl font-semibold leading-tight text-ds-text">
                            {title}
                        </h2>
                        {isOld && (
                            <div className="my-0.5 flex items-center gap-1.5" aria-hidden="true">
                                <span className="h-px w-5 bg-ds-gold/60" />
                                <span className="font-deva text-xs text-ds-gold-ink">ॐ</span>
                                <span className="h-px w-5 bg-ds-gold/60" />
                            </div>
                        )}
                        <p id="ai-guru-modal-desc" className="text-xs text-ds-text-muted">
                            Questions on scripture, festivals, rituals and temples
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="btn-unstyled ignore-theme-hover flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ds-text-muted transition-colors hover:bg-ds-parchment hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                    >
                        <Icon name="x" className="h-5 w-5" />
                    </button>
                </header>
                <div className="relative min-h-0 flex-grow">
                    <AIGuru t={t} temple={temple} book={book} pooja={pooja} pillar={pillar} onBookPooja={handlePoojaBooking} onBuyItem={handleBuyItem} />
                </div>
            </div>
        </div>
    );
};

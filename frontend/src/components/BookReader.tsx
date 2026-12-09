import React, { useState, useEffect, useRef } from 'react';
import { Book, I18nContent, BookContent, BookVerse, Language } from '../types';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Icon } from './Icon';
import { DharmaLoader } from './DharmaLoader';
import { IconMedallion } from './sacred';
import { navigate } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';

interface BookReaderProps {
    bookId: string;
    t: I18nContent;
    language: Language;
}

type Tab = 'sanskrit' | 'english';

export const BookReader = ({ bookId, t, language }: BookReaderProps) => {
    const { isOld } = useContentVersion();
    const [book, setBook] = useState<Book | null>(null);
    const [content, setContent] = useState<BookContent | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<Tab>('sanskrit');
    const [activeChapter, setActiveChapter] = useState<number | null>(null);
    const chapterRefs = useRef<Record<number, HTMLDivElement | null>>({});
    const { addToast } = useToast();

    useEffect(() => {
        let isCancelled = false;

        const loadContent = async () => {
            if (!bookId) {
                if (!isCancelled) setError("No book specified.");
                if (!isCancelled) setIsLoading(false);
                return;
            }
            if (!isCancelled) setIsLoading(true);
            if (!isCancelled) setError(null);

            try {
                const bookMeta = await api.getBookByContentKey(bookId, language);
                if (isCancelled) return;

                if (!bookMeta) {
                    throw new Error("Book metadata not found.");
                }
                setBook(bookMeta);

                if (!bookMeta.contentKey) {
                    throw new Error("This book does not have readable content.");
                }

                const bookContent = await api.getBookContent(bookMeta.contentKey);
                if (isCancelled) return;

                setContent(bookContent);
            } catch (err) {
                if (isCancelled) return;
                const msg = err instanceof Error ? err.message : "Failed to load book content.";
                setError(msg);
                addToast(msg, 'error');
            } finally {
                if (!isCancelled) {
                    setIsLoading(false);
                }
            }
        };

        loadContent();

        return () => {
            isCancelled = true;
        };
    }, [bookId, addToast, language]);

    const onBack = () => window.history.back();

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#FAF5ED] flex flex-col items-center justify-center">
                {isOld
                    ? <DharmaLoader text="Unrolling Sacred Scripture..." subtext="पवित्र ग्रंथ उद्घाटना..." fullScreen={false} size="lg" />
                    : <DharmaLoader text="Loading the text" fullScreen={false} size="lg" />}
            </div>
        );
    }

    if (error || !book) {
        return (
            <div className="min-h-screen bg-[#FAF5ED] flex items-center justify-center px-4">
                <div className="max-w-md w-full bg-[#FFFDF9] border border-[#E8DFC9] p-8 rounded-3xl shadow-md text-center space-y-6">
                    <IconMedallion icon="palm-leaf-manuscript" size="md" className="mx-auto" />
                    <div>
                        <h2 className="font-cormorant text-3xl font-semibold text-[#3B0F0F] mb-2">{isOld ? 'Scripture Not Found' : 'This text could not be opened'}</h2>
                        <p className="text-[#5C4A3A] text-sm leading-relaxed">{error || (isOld ? 'This scripture could not be loaded. It may not have content available yet.' : 'It may not be available yet. Try another text from the library.')}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <button type="button" onClick={onBack} className="btn-secondary flex-1 px-5 py-2.5 text-sm">
                            Go Back
                        </button>
                        <button type="button" onClick={() => navigate('knowledge')} className="btn-primary flex-1 px-5 py-2.5 text-sm">
                            Browse Library
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const renderVerse = (verse: BookVerse) => (
        <div key={verse.verse} className="py-5 border-b border-[#E8DFC9]/70 last:border-b-0 group/verse">
            <div className="flex items-start gap-4">
                <span className="flex-shrink-0 min-w-8 h-8 px-1.5 rounded-full bg-[#FAF5ED] border border-[#E7C056]/60 flex items-center justify-center text-xs font-semibold text-[#7A5C17]">
                    {verse.verse}
                </span>
                <div className="flex-grow">
                    <p lang={activeTab === 'sanskrit' ? 'sa' : undefined} className={`whitespace-pre-line ${activeTab === 'sanskrit'
                        ? 'font-sans text-xl sm:text-2xl leading-loose text-[#3B0F0F]'
                        : 'text-base leading-relaxed text-[#5C4A3A]'}`}>
                        {activeTab === 'sanskrit' ? verse.sanskrit : verse.translation}
                    </p>
                </div>
            </div>
        </div>
    );

    const scrollToChapter = (chapterNum: number) => {
        setActiveChapter(chapterNum);
        chapterRefs.current[chapterNum]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const renderChapterContent = () => {
        if (!content || !content.chapters || content.chapters.length === 0) {
            return (
                <div className="text-center py-20 bg-[#FFFDF9] rounded-3xl border border-dashed border-[#E8DFC9]">
                    <IconMedallion icon="palm-leaf-manuscript" size="md" className="mx-auto mb-4" />
                    <p className={`text-[#5C4A3A]${isOld ? ' italic' : ''}`}>{isOld ? "This scripture's verses are currently being verified by the scholars..." : 'The verses of this text are being prepared and checked. Please return soon.'}</p>
                </div>
            );
        }

        const chapters = content.chapters;

        return (
            <div>
                {/* Chapter Navigation */}
                {chapters.length > 1 && (
                    <div className="mb-8 flex flex-wrap gap-2 justify-center">
                        {chapters.map((chapter: any) => (
                            <button
                                key={chapter.chapter}
                                onClick={() => scrollToChapter(chapter.chapter)}
                                type="button"
                                aria-current={activeChapter === chapter.chapter ? 'true' : undefined}
                                className={`btn-unstyled ignore-theme-hover h-9 px-4 rounded-full text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717] ${activeChapter === chapter.chapter ? 'bg-[#6B1717] text-white' : 'bg-white text-[#3B0F0F] border border-[#E8DFC9] hover:border-[#E7C056]'}`}
                            >
                                Ch. {chapter.chapter}
                            </button>
                        ))}
                    </div>
                )}

                <div className="space-y-10">
                    {chapters.map((chapter: any) => (
                        <div key={chapter.chapter} ref={el => { chapterRefs.current[chapter.chapter] = el; }} className="animate-fade-in-up scroll-mt-24">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-[1px] flex-grow bg-gradient-to-r from-transparent to-[#E7C056]/70"></div>
                                <h2 className="font-cormorant text-2xl md:text-3xl font-semibold text-[#3B0F0F] px-4 text-center">
                                    Chapter {chapter.chapter}: {chapter.title}
                                </h2>
                                <div className="h-[1px] flex-grow bg-gradient-to-l from-transparent to-[#E7C056]/70"></div>
                            </div>
                            <div className="bg-white rounded-2xl p-6 md:p-10 border border-[#E8DFC9]">
                                {chapter.verses.map((verse: any) => renderVerse(verse))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#FAF5ED] text-[#3B0F0F] pb-24 overflow-hidden relative">
            <div className="container mx-auto px-4 relative z-10 pt-8">
                <div className="max-w-4xl mx-auto">
                    <button type="button" onClick={onBack} className="btn-unstyled ignore-theme-hover mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#6B1717] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717]">
                        <Icon name="chevron-left" className="h-4 w-4" />
                        {isOld ? 'Back to Library' : 'Back to library'}
                    </button>

                    <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-10 bg-white p-6 md:p-8 rounded-2xl border border-[#E8DFC9]">
                        <IconMedallion icon="palm-leaf-manuscript" size="lg" className="shrink-0" />
                        <div className="text-center md:text-left">
                            <h1 className="font-cormorant text-4xl md:text-5xl font-semibold text-[#3B0F0F] mb-2 leading-tight">
                                {book.name}
                            </h1>
                            <p className="text-[#5C4A3A] text-base leading-relaxed max-w-2xl">{book.description}</p>
                        </div>
                    </div>

                    <div className="relative">
                        <div className="mb-8 sticky top-4 z-30 flex justify-center">
                            <div role="tablist" aria-label="Reading language" className="flex items-center bg-white rounded-full p-1 border border-[#E8DFC9] shadow-sm">
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'sanskrit'}
                                    onClick={() => setActiveTab('sanskrit')}
                                    className={`btn-unstyled ignore-theme-hover h-9 px-6 rounded-full text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717] ${activeTab === 'sanskrit' ? 'bg-[#6B1717] text-white' : 'text-[#5C4A3A] hover:text-[#3B0F0F]'}`}
                                >
                                    Sanskrit
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === 'english'}
                                    onClick={() => setActiveTab('english')}
                                    className={`btn-unstyled ignore-theme-hover h-9 px-6 rounded-full text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6B1717] ${activeTab === 'english' ? 'bg-[#6B1717] text-white' : 'text-[#5C4A3A] hover:text-[#3B0F0F]'}`}
                                >
                                    Translation
                                </button>
                            </div>
                        </div>

                        <div className="animate-fade-in relative">
                            {renderChapterContent()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

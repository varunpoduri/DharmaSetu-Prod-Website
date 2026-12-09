import React, { useState, useRef, useEffect } from 'react';
// FIX: Import Language enum for typed API calls.
import { I18nContent, Temple, Book, Pooja, ShoppingRecommendation, Language } from '../types';
import { streamDevaGptResponse } from '../services/aiService';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import * as api from '../services/apiService';
import { ProductRecommendationCard } from './ProductRecommendationCard';
import { useModal } from '../contexts/ModalContext';
import { IconMedallion } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface AIGuruProps {
    t: I18nContent;
    temple?: Temple;
    book?: Book;
    pooja?: Pooja;
    pillar?: any;
    // FIX: Add optional onBookPooja prop to handle booking from within a modal context.
    onBookPooja?: (pooja: Pooja) => void;
    onBuyItem?: () => void;
    language?: Language;
}

interface Message {
    role: 'user' | 'guru';
    text: string;
}

const CHAT_HISTORY_KEY = 'dharma-setu-chat-history';

export const AIGuru = ({ t, temple, book, pooja, pillar, onBookPooja, onBuyItem, language }: AIGuruProps) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const { openModal } = useModal();
    const { isOld } = useContentVersion();

    /** Pre-redesign greeting (Old / New switch), restored without emoji. */
    const getOldGreeting = () => {
        const name = currentUser?.name?.split(' ')[0] || 'Bhakta';
        const greetingPrefix = language === Language.TE ? 'స్వాగతం!' : language === Language.HI ? 'स्वागतम!' : 'Swagatam!';
        const sevakText = language === Language.TE ? 'నేను మీ డిజిటల్ సేవకుడిని, దేవా-జిపిటి.' : language === Language.HI ? 'मैं आपका डिजिटल सेवक, देवा-जीपीटी हूँ।' : 'I am Deva-GPT, your digital sevak.';

        if (pillar) {
            return `${greetingPrefix} I can assist you with ${pillar.title}. ${pillar.details}`;
        }
        if (temple) {
            return `${greetingPrefix} ${sevakText} Ask me anything about ${temple.name}.`;
        }
        if (book) {
            return `${greetingPrefix} ${name}ji! ${sevakText} How may I assist you with your reading of ${book.name}?`;
        }
        if (pooja) {
            return `Pranam! I can provide more details about the ${pooja.name} ritual. What would you like to know?`;
        }
        return `${greetingPrefix} ${sevakText}\n\nI can also set your **Spiritual Task Plan** in this app.\nTell me:\n1) How many minutes you want to meditate daily\n2) Whether you want to learn slokas/padyas\n3) Morning or evening preference\n\nI will generate your personalized routine.`;
    };

    const getNewGreeting = () => {
        const firstName = currentUser?.name?.split(' ')[0];
        const hello = language === Language.TE ? 'నమస్తే.' : language === Language.HI ? 'नमस्ते।' : 'Namaste.';
        if (pillar) {
            return `${hello} I can help with ${pillar.title}. ${pillar.details}`;
        }
        if (temple) {
            return `${hello} Ask me anything about ${temple.name}: its history, deity, festivals or how to visit.`;
        }
        if (book) {
            return `${hello}${firstName ? ` ${firstName},` : ''} what would you like to understand in ${book.name}?`;
        }
        if (pooja) {
            return `${hello} What would you like to know about the ${pooja.name}?`;
        }
        const intro = language === Language.TE
            ? 'గ్రంథాలు, పండుగలు, పూజలు లేదా ఆలయాల గురించి అడగండి.'
            : language === Language.HI
                ? 'शास्त्र, त्योहार, पूजा या मंदिरों के बारे में पूछें।'
                : 'Ask me about the scriptures, festivals, rituals or temples.';
        return `${hello} ${intro}\n\nI can also suggest a daily practice. Tell me how many minutes you have each day, whether you would like to learn shlokas, and whether you prefer mornings or evenings.`;
    };

    const getGreeting = () => (isOld ? getOldGreeting() : getNewGreeting());

    const [messages, setMessages] = useState<Message[]>([]);
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [recommendations, setRecommendations] = useState<ShoppingRecommendation[]>([]);
    const [allPoojas, setAllPoojas] = useState<Pooja[]>([]);
    const [userBookings, setUserBookings] = useState<any[]>([]);
    const [bookmarks, setBookmarks] = useState<any[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        api.getPoojas(Language.EN).then(setAllPoojas);
        if (currentUser?.token) {
            api.getUserBookings(currentUser.id, currentUser.token).then(setUserBookings).catch(() => addToast('Could not load your bookings for context.', 'error'));
            api.getBookmarks(currentUser.id, currentUser.token).then(setBookmarks).catch(() => addToast('Could not load your bookmarks.', 'error'));

            if (!temple && !book && !pooja && !pillar) {
                api.getChatHistory(currentUser.id, currentUser.token).then(history => {
                    if (history && history.length > 0) {
                        setMessages(history);
                    } else {
                        setMessages([{ role: 'guru', text: getGreeting() }]);
                    }
                }).catch(() => {
                    setMessages([{ role: 'guru', text: getGreeting() }]);
                });
            } else {
                setMessages([{ role: 'guru', text: getGreeting() }]);
            }
        } else {
            setMessages([{ role: 'guru', text: getGreeting() }]);
        }
    }, [currentUser, temple, book, pooja, pillar]);

    useEffect(() => {
        const container = chatContainerRef.current;
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }, [messages, isLoading]);

    useEffect(() => {
        if (!temple && !book && !pooja && !pillar && currentUser?.token && messages.length > 1) {
            api.saveChatHistory(messages, currentUser.token).catch(() => {});
        }
    }, [messages, temple, book, pooja, pillar, currentUser]);

    const handleBookmark = async (text: string) => {
        if (!currentUser?.token) {
            openModal('login');
            return;
        }
        try {
            const contextStr = temple ? `Temple: ${temple.name}` : book ? `Scripture: ${book.name}` : pooja ? `Pooja: ${pooja.name}` : 'General Chat';
            const { bookmark } = await api.saveBookmark(text, contextStr, currentUser.token);
            setBookmarks(prev => [...prev, bookmark]);
        } catch (err) {
            addToast('Failed to save bookmark', 'error');
        }
    };

    const handleQuerySubmit = async (queryString: string) => {
        if (!queryString.trim() || isLoading) return;

        setRecommendations([]); // Clear previous recommendations
        const newUserMessage: Message = { role: 'user', text: queryString };

        const historyForApi = messages
            .slice(1)
            .filter(m => m.text && m.text.trim())
            .map((m): { role: 'user' | 'model', parts: { text: string }[] } => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.text.trim() }]
            }));

        setMessages(prev => [...prev, newUserMessage, { role: 'guru', text: '' }]);
        setQuery('');
        setError('');
        setIsLoading(true);

        let accumulatedText = '';

        try {
            const onChunk = (chunk: string) => {
                accumulatedText += chunk;
                setMessages(prev => {
                    const newMessages = [...prev];
                    const lastMessage = newMessages[newMessages.length - 1];
                    if (lastMessage && lastMessage.role === 'guru') {
                        newMessages[newMessages.length - 1] = {
                            ...lastMessage,
                            text: lastMessage.text + chunk
                        };
                    }
                    return newMessages;
                });
            };

            const onComplete = () => {
                setIsLoading(false);
                const separator = '||DHARMA_SHOPPER_ACTION||';
                if (accumulatedText.includes(separator)) {
                    const parts = accumulatedText.split(separator);
                    const conversationalText = parts[0].trim();
                    const jsonPart = parts[1];

                    setMessages(prev => {
                        const newMessages = [...prev];
                        const lastMessage = newMessages[newMessages.length - 1];
                        if (lastMessage && lastMessage.role === 'guru') {
                            newMessages[newMessages.length - 1] = {
                                ...lastMessage,
                                text: conversationalText
                            };
                        }
                        return newMessages;
                    });

                    try {
                        const cleanJson = jsonPart.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                        const parsedRecs = JSON.parse(cleanJson);
                        if (Array.isArray(parsedRecs)) {
                            setRecommendations(parsedRecs);
                        }
                    } catch (e) {
                        console.error("Failed to parse AI recommendations:", e, "JSON Part:", jsonPart);
                    }
                }
            };

            await streamDevaGptResponse(
                queryString,
                historyForApi,
                { temple, book, pooja, pillar, user: currentUser, userBookings, language },
                onChunk,
                onComplete
            );
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message);
                const errorMessage: Message = { role: 'guru', text: err.message };
                setMessages(prev => [...prev.slice(0, -1), errorMessage]);
            }
            setIsLoading(false);
        }
    };

    // FIX: This local handler is for when AIGuru is used outside a modal.
    const localHandlePoojaBooking = (pooja: Pooja) => {
        if (!currentUser) {
            openModal('login');
        } else {
            openModal('poojaBooking', { pooja });
        }
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleQuerySubmit(query);
    };

    return (
        <div className="relative flex h-full flex-col overflow-hidden bg-ds-parchment">
            <div
                ref={chatContainerRef}
                className="relative flex-grow overflow-y-auto px-4 py-2 sm:px-6"
                role="log"
                aria-live="polite"
                aria-relevant="additions text"
                aria-busy={isLoading}
            >
                {messages.map((msg, index) => {
                    const isGuru = msg.role === 'guru';
                    const isStreamingThis = isLoading && isGuru && index === messages.length - 1;
                    const isSaved = (bookmarks || []).some(b => b.text === msg.text);
                    // The opening greeting follows the Old / New switch even after the chat has started.
                    const isGreeting = index === 0 && isGuru && (msg.text === getOldGreeting() || msg.text === getNewGreeting());
                    const displayText = isGreeting ? getGreeting() : msg.text;
                    return (
                        <div key={index} className={`my-4 flex items-start gap-3 ${isGuru ? 'justify-start' : 'justify-end'}`}>
                            {isGuru && (isOld ? (
                                <span className={`mt-0.5 shrink-0 rounded-full transition-shadow ${isStreamingThis ? 'ring-2 ring-ds-gold/70' : ''}`}>
                                    <IconMedallion icon="guru" size="sm" />
                                </span>
                            ) : <IconMedallion icon="guru" size="sm" className="mt-0.5" />)}
                            <div className={`group relative max-w-[85%] sm:max-w-md ${isGuru ? '' : 'order-2'}`}>
                                <span className="sr-only">{isGuru ? 'AI Guru:' : 'You:'}</span>
                                <div className={`px-4 py-3 text-[15px] leading-relaxed ${
                                    isGuru
                                        ? 'rounded-2xl rounded-tl-md border border-ds-border bg-white text-ds-text'
                                        : 'rounded-2xl rounded-tr-md bg-ds-maroon text-white'
                                }`}>
                                    <p className="whitespace-pre-wrap">
                                        {displayText}
                                        {isStreamingThis && <span aria-hidden="true" className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 bg-ds-gold-ink/60" />}
                                    </p>
                                </div>
                                {isGuru && !isLoading && (isOld || index > 0) && msg.text && (
                                    <button
                                        type="button"
                                        onClick={() => handleBookmark(displayText)}
                                        title={isOld ? 'Save this divine insight' : undefined}
                                        aria-label={isSaved ? 'Saved to your insights' : 'Save this answer'}
                                        aria-pressed={isSaved}
                                        className="btn-unstyled ignore-theme-hover mt-1 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs text-ds-text-muted transition-colors hover:text-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                                    >
                                        <Icon name={isSaved ? 'heart-filled' : 'heart'} className="h-3.5 w-3.5" />
                                        {isSaved ? 'Saved' : 'Save'}
                                    </button>
                                )}
                            </div>
                            {!isGuru && (
                                <span className="order-3 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ds-border bg-white" aria-hidden="true">
                                    <Icon name="user-circle" className="h-5 w-5 text-ds-gold-ink" />
                                </span>
                            )}
                        </div>
                    );
                })}
                {isLoading && messages[messages.length - 1]?.role === 'user' && (
                    <div className="my-4 flex items-center gap-3" role="status">
                        <IconMedallion icon="guru" size="sm" />
                        {isOld ? (
                            <>
                                <div className="rounded-2xl rounded-tl-md border border-ds-border bg-white px-4 py-3">
                                    <div className="flex items-center gap-2 px-1 py-0.5" aria-hidden="true">
                                        <span className="h-2.5 w-2.5 rounded-full bg-ds-maroon animate-typing-dot" style={{ animationDelay: '0ms' }} />
                                        <span className="h-2.5 w-2.5 rounded-full bg-ds-gold-ink animate-typing-dot" style={{ animationDelay: '180ms' }} />
                                        <span className="h-2.5 w-2.5 rounded-full bg-ds-gold animate-typing-dot" style={{ animationDelay: '360ms' }} />
                                    </div>
                                </div>
                                <span className="sr-only">Writing a reply…</span>
                            </>
                        ) : (
                            <span className="text-sm text-ds-text-muted">Writing a reply…</span>
                        )}
                    </div>
                )}
                {error && (
                    <p role="alert" className="mt-2 rounded-xl border border-[#8B1E1E]/25 bg-white p-3 text-center text-sm text-[#8B1E1E]">
                        {error}
                    </p>
                )}
                <div ref={messagesEndRef} />
            </div>

            {recommendations.length > 0 && (
                <div className="relative shrink-0 border-t border-ds-border bg-ds-ivory px-4 pt-4 sm:px-6">
                    <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">{isOld ? 'Divine Recommendations' : 'Suggested items'}</h3>
                    <div className="flex space-x-4 overflow-x-auto pb-3">
                        {recommendations.map((rec, index) => (
                            <ProductRecommendationCard
                                key={index}
                                recommendation={rec}
                                allPoojas={allPoojas}
                                t={t}
                                onBookPooja={onBookPooja || localHandlePoojaBooking}
                                onViewImage={() => openModal('imageDetail', { imageUrl: rec.imageUrl, altText: rec.itemName })}
                                onBuyItem={onBuyItem || (() => openModal('aiShopper'))}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="relative shrink-0 border-t border-ds-border bg-white px-4 pt-3 pb-4 sm:px-6">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-3">
                    <label htmlFor="ai-guru-input" className="sr-only">Your question</label>
                    <input
                        id="ai-guru-input"
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t.aiGuruPlaceholder || 'Ask a question'}
                        autoComplete="off"
                        maxLength={1000}
                        className="h-12 w-full flex-grow rounded-full border border-ds-border bg-ds-parchment px-5 text-[15px] text-ds-text outline-none transition-colors placeholder:text-ds-text-muted/70 focus:border-ds-maroon focus:bg-white focus-visible:ring-2 focus-visible:ring-ds-maroon/20 disabled:opacity-60"
                        disabled={isLoading}
                    />
                    <button
                        id="ai-guru-submit"
                        type="submit"
                        disabled={isLoading || !query.trim()}
                        aria-label="Send question"
                        className="btn-unstyled ignore-theme-hover flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ds-maroon text-white transition-colors hover:bg-[#561212] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <Icon name="arrow-right" className="h-5 w-5" />
                    </button>
                </form>
                <p className="mt-2 text-center text-[11px] leading-snug text-ds-text-muted">
                    Answers are generated by AI and can be wrong. They are not a substitute for a guru or pandit.
                </p>
            </div>
        </div>
    );
};

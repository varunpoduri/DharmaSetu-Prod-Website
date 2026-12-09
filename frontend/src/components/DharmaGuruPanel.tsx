import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Icon } from './Icon';
import { streamDharmaResponse } from '../services/dharmaEngine';
import { IconMedallion, SacredIcon, type SacredIconName } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

const QUICK_CHIPS: { label: string; icon: SacredIconName; q: string; oldQ?: string }[] = [
  { label: 'Vedas', icon: 'om', q: 'Tell me about the four Vedas' },
  { label: 'Gita', icon: 'book-open-ornate', q: 'What is the Bhagavad Gita about?' },
  { label: 'Karma', icon: 'agni', q: 'Explain the law of Karma' },
  { label: 'Yoga', icon: 'meditation', q: 'What are the eight limbs of Yoga?' },
  { label: 'Temples', icon: 'temple', q: 'What is the significance of Hindu temples?' },
  { label: 'Moksha', icon: 'sparkle', q: 'How does one attain Moksha?' },
  { label: 'Festivals', icon: 'diya', q: 'Tell me about Hindu festivals' },
  { label: 'Ayurveda', icon: 'tulsi', q: 'What is Ayurveda?' },
  { label: 'Deities', icon: 'pranam', q: 'Who are the major Hindu deities?' },
  { label: 'Mantras', icon: 'mala', q: 'What is the purpose of mantra japa?', oldQ: 'Explain the science of Mantras' },
];

const SUGGESTED_QUESTIONS = [
  'What are the four Mahavakyas of the Upanishads?',
  'Explain the concept of Dharma in daily life',
  'What is the significance of the Gayatri Mantra?',
  'Tell me about the Dashavatara of Vishnu',
    'What are the 16 Samskaras?',
  'Explain Advaita Vedanta philosophy',
  'What is the significance of Om?',
  'Tell me about Lord Shiva and his symbolism',
  'What is Bhakti Yoga?',
    'What is the Panchangam?',
];

/** Suggested questions the redesign removed; shown only with the "Old" content version. */
const OLD_EXTRA_QUESTIONS = [
  'How does Kundalini Yoga work?',
  'Explain the caste system vs Varna Dharma',
];

interface ChatMessage {
  role: 'user' | 'guru';
  text: string;
  timestamp: number;
}

export const DharmaGuruPanel = () => {
  const { isOld } = useContentVersion();
  const questions = isOld ? [...SUGGESTED_QUESTIONS, ...OLD_EXTRA_QUESTIONS] : SUGGESTED_QUESTIONS;
  const chipQ = (chip: (typeof QUICK_CHIPS)[number]) => (isOld && chip.oldQ ? chip.oldQ : chip.q);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [query, setQuery] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [suggestedQ, setSuggestedQ] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Rotate suggested question
  useEffect(() => {
    const idx = Math.floor(Math.random() * questions.length);
    setSuggestedQ(questions[idx]);
    const interval = setInterval(() => {
      setSuggestedQ(questions[Math.floor(Math.random() * questions.length)]);
    }, 12000);
    return () => clearInterval(interval);
  }, [isOld]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const handleSend = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMessage = { role: 'user', text: trimmed, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setQuery('');
    setIsStreaming(true);

    // Add empty guru message to stream into
    const guruMsg: ChatMessage = { role: 'guru', text: '', timestamp: Date.now() };
    setMessages(prev => [...prev, guruMsg]);

    try {
      await streamDharmaResponse(
        trimmed,
        (chunk) => {
          setMessages(prev => {
            const updated = [...prev];
            const last = updated[updated.length - 1];
            if (last && last.role === 'guru') {
              updated[updated.length - 1] = { ...last, text: last.text + chunk };
            }
            return updated;
          });
        },
        () => setIsStreaming(false)
      );
    } catch {
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === 'guru') {
          updated[updated.length - 1] = { ...last, text: isOld ? 'Apologies, I encountered an issue. Please try asking again.' : 'The answer could not be generated. Please try again.' };
        }
        return updated;
      });
      setIsStreaming(false);
    }
  }, [isStreaming, isOld]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSend(query);
  };

  const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';
  const chipClass = `btn-unstyled ignore-theme-hover shrink-0 rounded-full border border-ds-border bg-white px-3 py-1.5 text-xs font-medium text-ds-text transition-colors hover:border-ds-maroon hover:text-ds-maroon disabled:opacity-50 ${focusRing}`;

  // Collapsed floating button
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`btn-unstyled ignore-theme-hover fixed bottom-24 right-6 z-30 flex items-center gap-2 rounded-full border border-ds-border bg-white py-1.5 pl-1.5 pr-4 text-sm font-semibold text-ds-maroon shadow-lg md:bottom-8 md:right-8 ${focusRing}`}
        aria-label="Open Dharma Guru"
      >
        <IconMedallion icon="guru" size="sm" />
        Ask Dharma Guru
      </button>
    );
  }

  return (
    <div role="dialog" aria-label="Dharma Guru" className="fixed bottom-0 right-0 z-40 flex w-full flex-col overflow-hidden border border-ds-border bg-ds-parchment shadow-2xl md:bottom-6 md:right-6 md:max-h-[85vh] md:w-[440px] md:rounded-2xl animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-ds-border bg-white px-4 py-3">
        <div className="flex items-center gap-3">
          <IconMedallion icon="guru" size="sm" />
          <div>
            <h3 className="font-cormorant text-xl font-semibold leading-tight text-ds-text">Dharma Guru</h3>
            <p className="text-xs text-ds-text-muted">{isOld ? 'Your Sanatana Dharma Guide • 100% Local AI' : 'Answers on Sanatana Dharma'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
        {isOld && <span className="h-2 w-2 rounded-full bg-ds-success motion-safe:animate-pulse" role="img" aria-label="Online" />}
        <button type="button" onClick={() => setIsOpen(false)} aria-label="Close Dharma Guru" className={`btn-unstyled ignore-theme-hover flex h-10 w-10 items-center justify-center rounded-full text-ds-text-muted hover:bg-ds-parchment hover:text-ds-text ${focusRing}`}>
          <Icon name="x" className="h-5 w-5" />
        </button>
        </div>
      </div>

      {/* Chat body */}
      <div className="min-h-[300px] max-h-[55vh] flex-1 space-y-4 overflow-y-auto p-4 md:max-h-[50vh]" role="log" aria-live="polite">
        {messages.length === 0 && (
          <div className="space-y-5 py-4 text-center">
            <div>
              <h4 className="font-cormorant text-2xl font-semibold text-ds-text">{isOld ? 'Pranams!' : 'Namaste'}</h4>
              <p className="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-ds-text-muted">
                {isOld ? 'I can answer any question about Sanatana Dharma — scriptures, deities, philosophy, practices, and more.' : 'Ask about the scriptures, deities, philosophy and practices of Sanatana Dharma.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSend(suggestedQ)}
              className={`btn-unstyled ignore-theme-hover mx-auto block max-w-[300px] rounded-xl border border-ds-border bg-white px-4 py-3 text-left text-sm text-ds-text transition-colors hover:border-ds-maroon ${focusRing}`}
            >
              <span className="mb-0.5 block text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">{isOld && <SacredIcon name="sparkle" size={12} className="mr-1 inline-block align-[-1px]" />}{isOld ? 'Try asking:' : 'Try asking'}</span>
              {suggestedQ}
            </button>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {QUICK_CHIPS.slice(0, 6).map(chip => (
                <button key={chip.label} type="button" onClick={() => handleSend(chipQ(chip))} className={chipClass}>
                  {isOld && <SacredIcon name={chip.icon} size={14} className="mr-1 inline-block align-[-2px] text-ds-gold-ink" />}{chip.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'guru' && <IconMedallion icon="guru" size="sm" className="mt-0.5" />}
            <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'rounded-tr-md bg-ds-maroon text-white'
                : 'rounded-tl-md border border-ds-border bg-white text-ds-text'
            }`}>
              <span className="sr-only">{msg.role === 'user' ? 'You:' : 'Dharma Guru:'}</span>
              <p className="whitespace-pre-wrap">{msg.text}
                {isStreaming && msg.role === 'guru' && i === messages.length - 1 && (
                  <span aria-hidden="true" className="ml-1 inline-block h-4 w-1.5 translate-y-0.5 bg-ds-gold-ink/60" />
                )}
              </p>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {messages.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto border-t border-ds-border px-3 py-2 [scrollbar-width:none]">
          {QUICK_CHIPS.map(chip => (
            <button key={chip.label} type="button" onClick={() => handleSend(chipQ(chip))} disabled={isStreaming} className={chipClass}>
              {isOld && <SacredIcon name={chip.icon} size={14} className="mr-1 inline-block align-[-2px] text-ds-gold-ink" />}{chip.label}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="border-t border-ds-border bg-white px-4 pt-3 pb-3">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <label htmlFor="dharma-guru-input" className="sr-only">Your question</label>
          <input
            id="dharma-guru-input"
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder={isOld ? 'Ask about Sanatana Dharma...' : 'Ask about Sanatana Dharma'}
            disabled={isStreaming}
            autoComplete="off"
            className="h-11 flex-1 rounded-full border border-ds-border bg-ds-parchment px-4 text-sm text-ds-text outline-none transition-colors placeholder:text-ds-text-muted/70 focus:border-ds-maroon focus:bg-white disabled:opacity-50"
          />
          <button type="submit" disabled={isStreaming || !query.trim()} aria-label="Send question"
            className={`btn-unstyled ignore-theme-hover flex h-11 w-11 items-center justify-center rounded-full bg-ds-maroon text-white transition-colors hover:bg-[#561212] disabled:opacity-40 ${focusRing}`}>
            <Icon name="arrow-right" className="h-4 w-4" />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] leading-snug text-ds-text-muted">
          Answers are generated automatically and can be wrong. They are not a substitute for a guru or pandit.
        </p>
      </div>
    </div>
  );
};

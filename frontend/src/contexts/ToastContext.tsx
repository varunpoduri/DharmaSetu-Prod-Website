import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect, useRef } from 'react';
import { Toast } from '../components/Toast';

type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  addToast: (message: string, type: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const MAX_TOASTS = 3;

/**
 * Toasts are plain, calm text: strip any emoji callers still pass in
 * (pictographs, variation selectors, joiners, skin tones and flags).
 */
const EMOJI_PATTERN = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}\u{20E3}]/gu;
export const cleanToastMessage = (message: string): string =>
  String(message ?? '')
    .replace(EMOJI_PATTERN, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s:•\-–—]+/, '')
    .trim();

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timersRef = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    return () => {
      for (const timer of timersRef.current.values()) {
        clearTimeout(timer);
      }
      timersRef.current.clear();
    };
  }, []);

  const removeToast = useCallback((id: number) => {
    setToasts(prevToasts => prevToasts.filter(toast => toast.id !== id));
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const addToast = useCallback((rawMessage: string, type: ToastType) => {
    const message = cleanToastMessage(rawMessage);
    if (!message) return;
    const id = Date.now() + Math.random();

    const timer = setTimeout(() => removeToast(id), 5000);
    timersRef.current.set(id, timer);

    setToasts(prevToasts => {
      const isDuplicate = prevToasts.some(t => t.message === message && t.type === type);
      if (isDuplicate) {
        clearTimeout(timer);
        timersRef.current.delete(id);
        return prevToasts;
      }

      const newToast = { id, message, type };
      const updatedToasts = [...prevToasts, newToast];

      if (updatedToasts.length > MAX_TOASTS) {
        return updatedToasts.slice(updatedToasts.length - MAX_TOASTS);
      }
      return updatedToasts;
    });
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-24 left-4 right-4 z-[120] flex flex-col items-end gap-2 sm:left-auto sm:w-full sm:max-w-sm md:bottom-6 md:right-6 [&>*]:pointer-events-auto"
      >
        {toasts.map(toast => (
          <Toast key={toast.id} message={toast.message} type={toast.type} onClose={() => removeToast(toast.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (context === undefined) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
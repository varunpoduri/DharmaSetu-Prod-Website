import React from 'react';

type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
  message: string;
  type: ToastType;
  onClose: () => void;
}

/** Left rule and icon colour per toast type (brand palette only). */
const TONE: Record<ToastType, { rule: string; icon: string; label: string }> = {
  success: { rule: 'border-l-[#4F6B3A]', icon: 'text-[#4F6B3A]', label: 'Done' },
  error: { rule: 'border-l-[#8B1E1E]', icon: 'text-[#8B1E1E]', label: 'Error' },
  info: { rule: 'border-l-[#6B1717]', icon: 'text-[#6B1717]', label: 'Note' },
};

const ToastIcon = ({ type }: { type: ToastType }) => {
  const common = { xmlns: 'http://www.w3.org/2000/svg', className: 'h-5 w-5', fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': true } as const;
  switch (type) {
    case 'success':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path strokeLinecap="round" strokeLinejoin="round" d="M8 12.5l2.6 2.6L16 9.6" /></svg>;
    case 'error':
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 7.5v5.5M12 16.4v.1" /></svg>;
    default:
      return <svg {...common}><circle cx="12" cy="12" r="9" /><path strokeLinecap="round" d="M12 11v5.5M12 7.6v.1" /></svg>;
  }
};

export const Toast = ({ message, type, onClose }: ToastProps) => {
  const tone = TONE[type] ?? TONE.info;
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`flex items-start gap-3 w-full rounded-xl border border-[#E8DFC9] border-l-4 ${tone.rule} bg-[#FFFDF9] px-4 py-3 text-[#3B0F0F] shadow-[0_8px_24px_rgba(66,43,28,0.10)] animate-fade-in-right`}
    >
      <span className={`mt-0.5 shrink-0 ${tone.icon}`}>
        <ToastIcon type={type} />
        <span className="sr-only">{tone.label}: </span>
      </span>
      <p className="flex-1 text-sm leading-snug">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Dismiss notification"
        className="-mr-1 -mt-0.5 shrink-0 rounded-full p-1.5 text-[#5C4A3A] hover:bg-[#F3EAD8] hover:text-[#3B0F0F] transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );
};

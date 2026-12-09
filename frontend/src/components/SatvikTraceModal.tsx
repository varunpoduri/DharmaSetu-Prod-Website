import React, { useEffect, useRef } from 'react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { navigate } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';

/**
 * Product traceability is not built yet. This modal used to show a simulated
 * "verification passed" result with an invented lab; it now says plainly that
 * the feature is in preparation and points to the Mart.
 */
export const SatvikTraceModal = ({ onClose }: { onClose: () => void }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    const { isOld } = useContentVersion();

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ds-mocha/50 p-4 animate-fade-in" onClick={onClose}>
            <div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="trace-title"
                className="relative w-full max-w-md rounded-2xl border border-ds-border bg-white p-8 text-center shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="btn-unstyled ignore-theme-hover absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-ds-text-muted transition-colors hover:bg-ds-parchment hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                >
                    <Icon name="x" className="h-5 w-5" />
                </button>
                {isOld ? (
                    <>
                        {/* Old content. The simulated scan and its invented "Verification passed" result are not restored. */}
                        <IconMedallion icon="leaf-eco" size="lg" className="mx-auto" />
                        <h2 id="trace-title" className="mt-5 font-cormorant text-3xl font-semibold text-ds-text">Satvik-Trace</h2>
                        <p className="mt-2 text-sm leading-relaxed text-ds-text-muted">Scan QR code on Prasad or Puja items to verify purity.</p>
                        <div className="mx-auto mt-6 flex h-48 w-48 items-center justify-center rounded-2xl border-4 border-dashed border-ds-border bg-ds-parchment" aria-hidden="true">
                            <Icon name="camera" className="h-20 w-20 text-ds-border" />
                        </div>
                        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">In preparation</p>
                    </>
                ) : (
                    <>
                        <IconMedallion icon="leaf-eco" size="lg" className="mx-auto" />
                        <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">In preparation</p>
                        <h2 id="trace-title" className="mt-2 font-cormorant text-3xl font-semibold text-ds-text">Product traceability</h2>
                    </>
                )}
                <p className="mt-3 text-sm leading-relaxed text-ds-text-muted">
                    We are working on a way to show where each item in Dharma Mart comes from. It is not available yet.
                </p>
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    <button type="button" onClick={() => { onClose(); navigate('mart'); }} className="btn-primary px-6 py-2.5 text-sm">
                        Open Dharma Mart
                    </button>
                    <button type="button" onClick={onClose} className="btn-secondary px-6 py-2.5 text-sm">
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};

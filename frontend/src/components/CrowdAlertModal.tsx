import React, { useState, useEffect } from 'react';
import { I18nContent, Temple, Pooja } from '../types';
import * as aiService from '../services/aiService';
import { SevaModalFrame, formatINR } from './SevaModalFrame';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useContentVersion } from '../contexts/ContentVersion';

export interface CrowdAlertModalProps {
    onProceed: () => void;
    onExploreAlternative: () => void;
    onBookPooja: (pooja: Pooja) => void;
    originalTemple: Temple;
    alternativeTemple: Temple;
    alternativePoojas: Pooja[];
    t: I18nContent;
    isOpen: boolean;
    onClose: () => void;
}

export const CrowdAlertModal = ({
    isOpen,
    onClose,
    onProceed,
    onExploreAlternative,
    onBookPooja,
    originalTemple,
    alternativeTemple,
    alternativePoojas,
    t
}: CrowdAlertModalProps) => {
    const { isOld } = useContentVersion();
    const [comparison, setComparison] = useState('');
    const [isLoadingComparison, setIsLoadingComparison] = useState(true);

    useEffect(() => {
        if (!isOpen) return;
        let isCancelled = false;
        setIsLoadingComparison(true);
        aiService.generateTempleComparison(originalTemple, alternativeTemple)
            .then(text => { if (!isCancelled) setComparison(text); })
            .catch(() => {
                if (!isCancelled) setComparison(isOld
                    ? `Discover the unique spiritual energies of both ${originalTemple.name} and ${alternativeTemple.name}. Each holds a special place in the hearts of devotees.`
                    : `${alternativeTemple.name} is usually less crowded than ${originalTemple.name}.`);
            })
            .finally(() => { if (!isCancelled) setIsLoadingComparison(false); });
        return () => { isCancelled = true; };
    }, [isOpen, originalTemple, alternativeTemple, isOld]);

    if (!isOpen) return null;

    const footer = (
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onProceed} className="btn-secondary">
                {t.proceedAnyway || `Continue with ${originalTemple.name}`}
            </button>
            <button type="button" onClick={onExploreAlternative} className="btn-primary">
                {t.exploreAlternative || `View ${alternativeTemple.name}`}
            </button>
        </div>
    );

    return (
        <SevaModalFrame
            titleId="crowd-alert-title"
            eyebrow="Before you book"
            title={t.crowdAlertTitle || `${originalTemple.name} is usually busy`}
            subtitle={t.crowdAlertInfo}
            icon="hourglass-muhurat"
            onClose={onClose}
            footer={footer}
        >
            <div className="space-y-5">
                <div className="rounded-xl border border-ds-border bg-white p-4">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold-ink">A calmer alternative</p>
                    <p className="mt-1 font-cormorant text-2xl font-semibold text-ds-text">{alternativeTemple.name}</p>
                    <p className="text-sm text-ds-text-muted">{alternativeTemple.location}</p>
                    <div className="mt-3">
                        <CrowdLevelIndicator level={alternativeTemple.crowdLevel} size="small" />
                    </div>
                </div>

                <div className="min-h-[3rem] text-sm leading-relaxed text-ds-text-muted" aria-live="polite">
                    {isLoadingComparison ? (
                        <div className="space-y-2" role="status" aria-label="Loading comparison">
                            <div className="h-3 w-full rounded bg-ds-parchment" />
                            <div className="h-3 w-4/5 rounded bg-ds-parchment" />
                        </div>
                    ) : (
                        <p>{comparison}</p>
                    )}
                </div>

                {alternativePoojas.length > 0 && (
                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-ds-text">{isOld ? 'Available Poojas at' : 'Poojas at'} {alternativeTemple.name}</h3>
                        <ul className="divide-y divide-ds-border rounded-xl border border-ds-border bg-white">
                            {alternativePoojas.map(pooja => (
                                <li key={pooja.id} className="flex items-center justify-between gap-3 px-4 py-3">
                                    <span className="min-w-0">
                                        <span className="block truncate text-sm font-medium text-ds-text">{pooja.name}</span>
                                        <span className="block text-xs text-ds-text-muted">{formatINR(pooja.cost)}</span>
                                    </span>
                                    <button type="button" onClick={() => onBookPooja(pooja)} className="shrink-0 rounded-md text-sm font-semibold text-ds-maroon hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40">
                                        {isOld ? 'Book Now' : 'Book'}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </SevaModalFrame>
    );
};

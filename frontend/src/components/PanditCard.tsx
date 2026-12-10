import React from 'react';
import type { Pandit, I18nContent } from '../types';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { formatINR } from './SevaModalFrame';

interface PanditCardProps {
    pandit: Pandit;
    t: I18nContent;
    onBook?: (pandit: Pandit) => void;
    isAdmin?: boolean;
    onEdit?: (pandit: Pandit) => void;
    onDelete?: (id: number) => void;
}

/**
 * Pandit listing. Ratings and years of experience are not shown: they are
 * seed values, not verified records. Only name, specialisation, place,
 * services and dakshina appear until pandits are onboarded.
 */
export const PanditCard = React.memo(({ pandit, t, onBook, isAdmin, onEdit, onDelete }: PanditCardProps) => {

    const services = (pandit.services || []).map(s => (s === 'Online' ? 'Online' : 'In person'));
    return (
        <article className="relative flex h-full flex-col rounded-2xl border border-ds-border bg-white p-6 text-center shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)]">
            {isAdmin && (
                <div className="absolute right-3 top-3 z-10 flex gap-1.5">
                    <button type="button" onClick={() => onEdit && onEdit(pandit)} aria-label={`Edit ${pandit.name}`} className="flex h-8 w-8 items-center justify-center rounded-full border border-ds-border bg-white text-ds-maroon hover:bg-ds-parchment focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40">
                        <Icon name="edit" className="h-3.5 w-3.5" />
                    </button>
                    <button type="button" onClick={() => onDelete && onDelete(pandit.id)} aria-label={`Delete ${pandit.name}`} className="flex h-8 w-8 items-center justify-center rounded-full border border-ds-border bg-white text-[#8B1E1E] hover:bg-ds-parchment focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40">
                        <Icon name="trash" className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}
            <IconMedallion icon="pandit" size="lg" className="mx-auto" />
            <h3 className="mt-4 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{pandit.name}</h3>
            {pandit.specialization && <p className="mt-1 text-sm text-ds-text-muted">{pandit.specialization}</p>}
            <ul className="mb-5 mt-3 space-y-1 text-sm text-ds-text-muted">
                {pandit.location && (
                    <li className="flex items-center justify-center gap-1.5">
                        <Icon name="map-pin" className="h-4 w-4 text-ds-gold-ink" />
                        {pandit.location}
                    </li>
                )}
                {services.length > 0 && <li>{services.join(' and ')}</li>}
            </ul>
            <div className="mt-auto flex items-center justify-between gap-3 border-t border-ds-border pt-4 text-left">
                <div>
                    <p className="text-xs text-ds-text-muted">Dakshina</p>
                    <p className="font-cormorant text-2xl font-semibold text-ds-text">{formatINR(pandit.cost)}</p>
                </div>
                {onBook && (
                    <button type="button" onClick={() => onBook(pandit)} className="btn-primary">
                        {t.bookPandit || 'Book pandit'}
                    </button>
                )}
            </div>
        </article>
    );
});

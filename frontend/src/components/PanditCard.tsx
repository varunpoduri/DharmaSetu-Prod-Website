import React from 'react';
import type { Pandit, I18nContent } from '../types';
import { Icon } from './Icon';
import { IconMedallion } from './sacred';
import { formatINR } from './SevaModalFrame';
import { SacredImage } from './SacredImage';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { useContentVersion } from '../contexts/ContentVersion';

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
    const { isOld } = useContentVersion();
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
            {isOld ? (
                /* Restored (Old version): pandit photo with star rating. */
                <div className="relative -mx-6 -mt-6 mb-1 h-52 overflow-hidden rounded-t-2xl bg-ds-mocha">
                    <SacredImage
                        src={pandit.imageUrl}
                        fallbackSrc={PLACEHOLDER_IMAGE_URL}
                        alt={pandit.name}
                        itemName={pandit.name}
                        itemType="general"
                        containerClassName="w-full h-full"
                    />
                    {typeof pandit.rating === 'number' && (
                        <div className="absolute left-3 top-3 flex items-center rounded-full border border-ds-border bg-white/95 px-3 py-1 text-xs font-semibold text-ds-text shadow-sm">
                            <Icon name="star" className="mr-1 h-3.5 w-3.5 text-ds-gold-ink" />
                            {pandit.rating.toFixed(1)}
                        </div>
                    )}
                </div>
            ) : (
                <IconMedallion icon="pandit" size="lg" className="mx-auto" />
            )}
            <h3 className="mt-4 font-cormorant text-2xl font-semibold leading-tight text-ds-text">{pandit.name}</h3>
            {pandit.specialization && <p className="mt-1 text-sm text-ds-text-muted">{pandit.specialization}</p>}
            {isOld && pandit.experience !== undefined && (
                <p className="mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold text-ds-gold-ink">
                    <Icon name="shield-check" className="h-3.5 w-3.5 text-ds-maroon" />
                    <span>{pandit.experience} years of Vedic experience</span>
                </p>
            )}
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

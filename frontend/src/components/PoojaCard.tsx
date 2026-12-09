import React from 'react';
import type { Pooja, I18nContent } from '../types';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { SacredImage } from './SacredImage';
import { SacredIcon, deityToSacredIcon } from './sacred';
import { pluralize } from '../utils/pluralize';
import { formatINR, formatDuration } from './SevaModalFrame';
import { useContentVersion } from '../contexts/ContentVersion';

interface PoojaCardProps {
    pooja: Pooja;
    t: I18nContent;
    onBook: (pooja: Pooja) => void;
    onViewImage: () => void;
    onAskGuru: (pooja: Pooja) => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    panditCount?: number;
    onChangeImage?: (pooja: Pooja) => void;
}

export const PoojaCard = React.memo(({ pooja, t, onBook, onViewImage, onAskGuru, isAdmin, onEdit, onDelete, panditCount, onChangeImage }: PoojaCardProps) => {
    const { isOld } = useContentVersion();
    const poojaName = pooja?.name || (isOld ? 'Sacred Pooja' : 'Pooja');
    const fallbackImg = getItemFallbackImage(poojaName, 'pooja');
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const canAdmin = Boolean(isAdmin) || currentUser?.role === 'admin';
    const deityIcon = deityToSacredIcon((pooja as Pooja & { deity?: string }).deity?.split(/[(,&]/)[0]) ?? 'kalash';

    const stop = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); };

    const handleChangePhoto = (e: React.MouseEvent) => {
        stop(e);
        if (onChangeImage) onChangeImage(pooja);
        else openModal('changePoojaImage', { pooja });
    };

    // Restored (Old version): add the pooja as a Daily Sadhana task.
    const handleSetTask = (e: React.MouseEvent) => {
        e.stopPropagation();
        openModal('task', { item: pooja, itemType: 'Pooja', t });
    };

    const adminButton = 'flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#1E0711]/70 text-ds-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold';

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[box-shadow,border-color] duration-300 hover:border-[#D9C48E]">
            <div className="relative aspect-[16/10] overflow-hidden bg-ds-mocha">
                <SacredImage
                    src={pooja.imageUrl}
                    fallbackSrc={fallbackImg}
                    alt={poojaName}
                    itemName={poojaName}
                    itemType="pooja"
                    onClick={onViewImage}
                    className="cursor-zoom-in transition-transform duration-500 motion-safe:group-hover:scale-[1.02]"
                    containerClassName="w-full h-full"
                />
                {canAdmin && (
                    <div className="absolute right-3 top-3 z-10 flex gap-1.5">
                        <button type="button" onClick={handleChangePhoto} className={`${adminButton} hover:bg-ds-maroon`} aria-label={`Change photo of ${poojaName}`}>
                            <Icon name="camera" className="h-3.5 w-3.5" />
                        </button>
                        {onEdit && (
                            <button type="button" onClick={(e) => { stop(e); onEdit(); }} className={`${adminButton} hover:bg-ds-maroon`} aria-label={`Edit ${poojaName}`}>
                                <Icon name="edit" className="h-3.5 w-3.5" />
                            </button>
                        )}
                        {onDelete && (
                            <button type="button" onClick={(e) => { stop(e); onDelete(); }} className={`${adminButton} hover:bg-[#8B1E1E]`} aria-label={`Delete ${poojaName}`}>
                                <Icon name="trash" className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="flex flex-1 flex-col p-5">
                <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ds-gold-ink">
                    <SacredIcon name={deityIcon} size={14} />
                    {formatDuration(pooja.duration)}
                </p>
                <h3 className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{poojaName}</h3>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ds-text-muted">{isOld ? pooja.description_old ?? pooja.description : pooja.description}</p>

                <div className="mt-auto pt-5">
                    <div className="mb-4 flex items-baseline justify-between gap-3 border-t border-ds-border pt-4">
                        <p className="font-cormorant text-2xl font-semibold text-ds-text">{formatINR(pooja.cost)}</p>
                        {panditCount !== undefined && panditCount > 0 && (
                            isOld ? (
                                <p className="flex items-center gap-1.5 text-xs font-semibold text-ds-gold-ink">
                                    <SacredIcon name="pandit" size={14} />
                                    {panditCount} Pandits
                                </p>
                            ) : (
                                <p className="text-xs text-ds-text-muted">{pluralize(panditCount, 'pandit')} available</p>
                            )
                        )}
                    </div>
                    <button type="button" onClick={() => onBook(pooja)} className={`btn-primary w-full${isOld ? ' inline-flex items-center justify-center gap-2' : ''}`}>
                        {isOld && <SacredIcon name="bell" size={16} />}
                        {isOld ? (t?.bookNow || 'Book Now') : (t?.bookNow && !/^book now$/i.test(t.bookNow) ? t.bookNow : 'Book pooja')}
                    </button>
                    {isOld && (
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={handleSetTask}
                                className="btn-secondary inline-flex items-center justify-center gap-1.5 text-xs"
                                title={t?.setTask || 'Daily Sadhana Task'}
                            >
                                <SacredIcon name="hourglass-muhurat" size={14} />
                                {t?.setTask || 'Daily Sadhana Task'}
                            </button>
                            <button
                                type="button"
                                onClick={() => onAskGuru(pooja)}
                                className="btn-secondary inline-flex items-center justify-center gap-1.5 text-xs"
                                title={`Ask Guru about ${poojaName}`}
                            >
                                <SacredIcon name="guru" size={14} />
                                Ask Guru
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
});

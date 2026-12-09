import React from 'react';
import type { Temple, I18nContent } from '../types';
import { getItemFallbackImage } from '../hooks/useItemImage';
import { Icon } from './Icon';
import { CrowdLevelIndicator } from './CrowdLevelIndicator';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { VerifiedBadge } from './VerifiedBadge';
import { SacredImage } from './SacredImage';
import { Badge, SacredIcon, deityToSacredIcon } from './sacred';
import { useContentVersion } from '../contexts/ContentVersion';

interface TempleCardProps {
    temple: Temple & { distance?: number };
    t: I18nContent;
    onSelectTemple: () => void;
    onBookDarshan: () => void;
    onVirtualDarshan: () => void;
    onViewImage: () => void;
    onAskGuru: () => void;
    isInYatraPlan?: boolean;
    onToggleYatraPlan?: (temple: Temple) => void;
    isAdmin?: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    onChangeImage?: (temple: Temple) => void;
    /** 'history' makes the main button open the temple's history and sthala puranam instead of booking. */
    primaryAction?: 'darshan' | 'history';
    /** Name of the place `temple.distance` was measured from, e.g. the temple being viewed. */
    distanceFrom?: string;
}

/** Readable labels for catalogue tags; internal tags map to null and are not shown. */
const TAG_LABELS: Record<string, string | null> = {
    jyotirlinga: 'Jyotirlinga',
    'shakti peeth': 'Shakti Peetha',
    'maha shakti peeth': 'Maha Shakti Peetha',
    'char dham': 'Char Dham',
    'himalayan char dham': 'Chota Char Dham',
    panchabhoota: 'Pancha Bhoota Sthala',
    'shankar mutt': 'Shankara Matha',
    unesco: 'UNESCO World Heritage',
    jain: 'Jain tradition',
    sikh: 'Sikh tradition',
    vaishnava: null,
    shakta: null,
    cave: 'Cave temple',
    chola: 'Chola heritage',
    kakatiya: 'Kakatiya heritage',
    heritage: 'Heritage site',
};
/** Deity and generic tags repeat information shown elsewhere on the card. */
const HIDDEN_TAGS = new Set(['shiva', 'vishnu', 'krishna', 'rama', 'hanuman', 'saraswati', 'surya', 'kali', 'narasimha', 'jagannath', 'other_major', 'city-gem', 'renovated', 'modern', 'cultural', 'pilgrimage', 'telangana', 'kerala', 'river', 'peaceful', 'city', 'hill', 'hilltop', 'ancient', 'historical', 'marble', 'restoration', 'stepwell', 'somnath']);

export const humaniseTempleTag = (tag: string): string | null => {
    const key = tag.trim().toLowerCase();
    if (key in TAG_LABELS) return TAG_LABELS[key];
    if (HIDDEN_TAGS.has(key) || key.includes('_')) return null;
    return null;
};

const formatKm = (d: number) => (d < 10 ? d.toFixed(1) : Math.round(d).toLocaleString('en-IN'));

export const TempleCard = React.memo(({
    temple,
    t,
    onSelectTemple,
    onBookDarshan,
    onVirtualDarshan,
    onViewImage,
    onAskGuru,
    isInYatraPlan = false,
    onToggleYatraPlan,
    isAdmin,
    onEdit,
    onDelete,
    onChangeImage,
    primaryAction = 'darshan',
    distanceFrom,
}: TempleCardProps) => {
    const { isOld } = useContentVersion();
    const templeName = temple?.name || (isOld ? 'Sacred Temple' : 'Temple');
    const fallbackImg = getItemFallbackImage(templeName, 'temple');
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const canAdmin = Boolean(isAdmin) || currentUser?.role === 'admin';
    const deityIcon = deityToSacredIcon(temple.deity?.split(/[(,&]/)[0]) ?? 'temple';
    const tags = Array.from(new Set((temple.tags || []).map(humaniseTempleTag).filter((x): x is string => Boolean(x)))).slice(0, 2);

    const stop = (e: React.MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
    // Old content version: original raw tags (first three, shown as #tag).
    const oldTags = (temple.tags || []).slice(0, 3);
    const oldActionClass = 'flex h-9 w-9 items-center justify-center rounded-full border border-ds-border bg-ds-parchment text-ds-maroon shadow-xs transition-colors hover:border-ds-maroon hover:bg-ds-maroon hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon/40';

    const handleChangePhoto = (e: React.MouseEvent) => {
        stop(e);
        if (onChangeImage) onChangeImage(temple);
        else openModal('changeTempleImage', { temple });
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.target !== e.currentTarget) return;
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectTemple();
        }
    };

    const handlePrimary = (e: React.MouseEvent) => {
        stop(e);
        if (primaryAction === 'history') onSelectTemple();
        else onBookDarshan();
    };

    return (
        <article
            onClick={onSelectTemple}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            aria-label={templeName}
            className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-2xl border border-ds-border bg-white text-left shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[box-shadow,border-color] duration-300 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_18px_36px_-18px_rgba(66,43,28,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-maroon focus-visible:ring-offset-2"
        >
            <div className="relative aspect-[4/3] overflow-hidden bg-ds-mocha">
                <SacredImage
                    src={temple.imageUrl}
                    fallbackSrc={fallbackImg}
                    alt={templeName}
                    itemName={templeName}
                    itemType="temple"
                    onClick={(e?: React.MouseEvent) => { if (e) stop(e); onViewImage(); }}
                    className="cursor-zoom-in transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02]"
                    containerClassName="w-full h-full"
                >
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[#1E0711]/55 to-transparent" />
                </SacredImage>

                <div className="absolute left-3 top-3 z-[5]">
                    <CrowdLevelIndicator level={temple.crowdLevel} size="small" onDark />
                </div>

                <div className="absolute right-3 top-3 z-[6] flex items-center gap-1.5">
                    {temple.verificationStatus && <VerifiedBadge status={temple.verificationStatus} compact />}
                    {isOld && onToggleYatraPlan && (
                        <button
                            type="button"
                            onClick={(e) => { stop(e); onToggleYatraPlan(temple); }}
                            className={`flex h-8 w-8 items-center justify-center rounded-full border focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold ${isInYatraPlan ? 'border-ds-gold bg-ds-maroon text-white' : 'border-white/30 bg-[#1E0711]/70 text-ds-ivory hover:bg-ds-maroon'}`}
                            aria-label={isInYatraPlan ? `Remove ${templeName} from Yatra Plan` : `Add ${templeName} to Yatra Plan`}
                            aria-pressed={isInYatraPlan}
                            title={isInYatraPlan ? 'Remove from Yatra Plan' : 'Add to Yatra Plan'}
                        >
                            <Icon name="map-pin" className="h-3.5 w-3.5" />
                        </button>
                    )}
                    {canAdmin && (
                        <>
                            <button type="button" onClick={handleChangePhoto} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#1E0711]/70 text-ds-ivory hover:bg-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold" aria-label={`Change photo of ${templeName}`}>
                                <Icon name="camera" className="h-3.5 w-3.5" />
                            </button>
                            {onEdit && (
                                <button type="button" onClick={(e) => { stop(e); onEdit(); }} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#1E0711]/70 text-ds-ivory hover:bg-ds-maroon focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold" aria-label={`Edit ${templeName}`}>
                                    <Icon name="edit" className="h-3.5 w-3.5" />
                                </button>
                            )}
                            {onDelete && (
                                <button type="button" onClick={(e) => { stop(e); onDelete(); }} className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#1E0711]/70 text-ds-ivory hover:bg-[#8B1E1E] focus:outline-none focus-visible:ring-2 focus-visible:ring-ds-gold" aria-label={`Delete ${templeName}`}>
                                    <Icon name="trash" className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-5">
                <div>
                    {(temple.deity || isOld) && (
                        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ds-gold-ink">
                            <SacredIcon name={deityIcon} size={14} />
                            <span className="truncate">{temple.deity || 'Sanatana Shrine'}</span>
                        </p>
                    )}
                    <h3 className="font-cormorant text-2xl font-semibold leading-tight text-ds-text">{templeName}</h3>
                </div>

                <ul className="space-y-1.5 text-sm text-ds-text-muted">
                    <li className="flex items-start gap-2">
                        <Icon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-ds-gold-ink" />
                        <span>{temple.location || (isOld ? 'Bharat' : '')}</span>
                    </li>
                    {(temple.darshanTimings || isOld) && (
                        <li className="flex items-start gap-2">
                            <Icon name="clock" className="mt-0.5 h-4 w-4 shrink-0 text-ds-gold-ink" />
                            <span>{temple.darshanTimings || 'Timings available on arrival'}</span>
                        </li>
                    )}
                    {typeof temple.distance === 'number' && Number.isFinite(temple.distance) && (
                        <li className="flex items-start gap-2">
                            <Icon name="compass" className="mt-0.5 h-4 w-4 shrink-0 text-ds-gold-ink" />
                            <span>{formatKm(temple.distance)} km {distanceFrom ? `from ${distanceFrom}` : (isOld ? 'away from your location' : 'away')}</span>
                        </li>
                    )}
                </ul>

                {isOld ? (
                    oldTags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                            {oldTags.map((tag, i) => <Badge key={`${tag}-${i}`}>#{tag}</Badge>)}
                        </div>
                    )
                ) : tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {tags.map(tag => <Badge key={tag}>{tag}</Badge>)}
                    </div>
                )}

                <div className={`mt-auto pt-2${isOld ? ' flex items-center gap-2' : ''}`}>
                    <button
                        type="button"
                        onClick={handlePrimary}
                        className={`${primaryAction === 'history' ? 'btn-secondary' : 'btn-primary'} ${isOld ? 'min-w-0 flex-1' : 'w-full'}`}
                    >
                        {primaryAction === 'history'
                            ? (isOld ? 'History & Sthala Puranam' : 'Read history and sthala puranam')
                            : (t?.bookDarshan || (isOld ? 'Book Darshan' : 'Book darshan'))}
                    </button>
                    {isOld && (
                        <div className="flex shrink-0 items-center gap-1.5">
                            <button type="button" onClick={(e) => { stop(e); onVirtualDarshan(); }} className={oldActionClass} aria-label={`Virtual Darshan of ${templeName}`} title="VR 360° Darshan">
                                <Icon name="eye" className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={(e) => { stop(e); openModal('task', { item: temple, itemType: 'Temple', t }); }} className={oldActionClass} title={t?.setTask || 'Daily Sadhana Task'} aria-label={t?.setTask || 'Daily Sadhana Task'}>
                                <Icon name="clock" className="h-3.5 w-3.5" />
                            </button>
                            <button type="button" onClick={(e) => { stop(e); onAskGuru(); }} className={oldActionClass} aria-label={`Ask Guru about ${templeName}`} title="Ask AI Guru">
                                <SacredIcon name="guru" size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
});

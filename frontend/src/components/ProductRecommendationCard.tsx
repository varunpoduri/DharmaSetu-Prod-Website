import React from 'react';
import { ShoppingRecommendation, Pooja, I18nContent } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { SacredImage } from './SacredImage';
import { navigate } from '../routes';
import { useContentVersion } from '../contexts/ContentVersion';

interface ProductRecommendationCardProps {
    recommendation: ShoppingRecommendation;
    allPoojas: Pooja[];
    t: I18nContent;
    onBookPooja: (pooja: Pooja) => void;
    onViewImage: () => void;
    onBuyItem?: () => void;
}

export const ProductRecommendationCard = ({ recommendation, allPoojas, t, onBookPooja, onViewImage, onBuyItem }: ProductRecommendationCardProps) => {
    const { openModal } = useModal();
    const { currentUser } = useAuth();
    const { isOld } = useContentVersion();

    const handleBookClick = () => {
        if (!currentUser) {
            openModal('login');
            return;
        }
        if (recommendation.internalPoojaId) {
            const poojaToBook = allPoojas.find(p => p.id === recommendation.internalPoojaId);
            if (poojaToBook) {
                onBookPooja(poojaToBook);
            }
        }
    };

    const handleBuyClick = () => {
        if (onBuyItem) {
            onBuyItem();
        } else {
            navigate('mart');
        }
    };

    const handleImageClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
        onViewImage();
    };

    const renderButton = () => {
        if (recommendation.internalPoojaId) {
            return (
                <button
                    onClick={handleBookClick}
                    className={`btn-primary px-4 py-2 text-sm ${isOld ? 'inline-flex items-center gap-2' : ''}`}
                >
                    {isOld && <Icon name="bell" className="h-4 w-4" />}
                    {t.bookPooja}
                </button>
            );
        }
        if (recommendation.purchaseUrl) {
            return (
                 <a
                    href={recommendation.purchaseUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn-secondary px-4 py-2 text-sm ${isOld ? 'inline-flex items-center gap-2' : ''}`}
                >
                    {isOld && <Icon name="shopping-bag" className="h-4 w-4" />}
                    {isOld ? 'Buy Now' : 'Buy now'}
                </a>
            );
        }
        return (
            <button
                onClick={handleBuyClick}
                className={`btn-secondary px-4 py-2 text-sm ${isOld ? 'inline-flex items-center gap-2' : ''}`}
            >
                {isOld && <Icon name="shopping-bag" className="h-4 w-4" />}
                {isOld ? 'Buy Now' : 'View in Mart'}
            </button>
        );
    };

    return (
        <div className="group flex w-64 flex-shrink-0 flex-col overflow-hidden rounded-2xl border border-ds-border bg-white">
            <div className="relative h-40 overflow-hidden border-b border-ds-border">
                <SacredImage
                    src={recommendation.imageUrl}
                    fallbackSrc={PLACEHOLDER_IMAGE_URL}
                    alt={recommendation.itemName}
                    itemName={recommendation.itemName}
                    itemType="product"
                    onClick={handleImageClick}
                    className="object-contain p-2"
                    containerClassName="w-full h-full bg-[#FFFDF9]"
                >
                    <button
                        onClick={handleImageClick}
                        aria-label={`View image of ${recommendation.itemName}`}
                        className="btn-unstyled ignore-theme-hover absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-300 bg-ds-mocha/40 cursor-pointer">
                        <Icon name="zoom-in" className="w-8 h-8 text-white" />
                    </button>
                </SacredImage>
            </div>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-cormorant text-xl font-semibold leading-snug text-ds-text">{recommendation.itemName}</h3>
                <p className="mt-1 flex-grow line-clamp-3 text-sm leading-relaxed text-ds-text-muted">{recommendation.description}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ds-text">{recommendation.estimatedPrice}</p>
                    {renderButton()}
                </div>
            </div>
        </div>
    );
};

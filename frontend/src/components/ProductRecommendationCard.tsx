import React, { useEffect, useState } from 'react';
import { ShoppingRecommendation, Pooja, I18nContent, Product, Language } from '../types';
import { PLACEHOLDER_IMAGE_URL } from '../constants';
import { Icon } from './Icon';
import { useModal } from '../contexts/ModalContext';
import { useAuth } from '../contexts/AuthContext';
import { SacredImage } from './SacredImage';
import { navigate } from '../routes';
import * as api from '../services/apiService';
import { productHref, productSlug, slugify } from './martCatalog';
import { openProductPage } from './MartParts';

/** The Dharma Mart product a recommendation names, if the catalogue has it. */
const useMartProductFor = (itemName: string): Product | null => {
    const [match, setMatch] = useState<Product | null>(null);
    useEffect(() => {
        let cancelled = false;
        const wanted = slugify(itemName || '');
        if (!wanted) return;
        api.getProducts(Language.EN)
            .then((products) => {
                if (cancelled) return;
                const found = products.find((p) => productSlug(p) === wanted)
                    ?? products.find((p) => slugify(p.name.replace(/\(.*?\)/g, '')) === wanted);
                setMatch(found ?? null);
            })
            .catch(() => { /* no link without the catalogue */ });
        return () => { cancelled = true; };
    }, [itemName]);
    return match;
};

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
    // When the item is sold in Dharma Mart, the whole card links to its product page.
    const martProduct = useMartProductFor(recommendation.itemName);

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
                    onClick={(e) => { e.stopPropagation(); handleBookClick(); }}
                    className="btn-primary relative z-10 px-4 py-2 text-sm"
                >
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
                    onClick={(e) => e.stopPropagation()}
                    className="btn-secondary relative z-10 px-4 py-2 text-sm"
                >
                    Buy now
                </a>
            );
        }
        if (martProduct) {
            return (
                <a
                    href={productHref(martProduct)}
                    onClick={(e) => { e.stopPropagation(); openProductPage(e, martProduct); }}
                    aria-label={`View ${martProduct.name} in Dharma Mart`}
                    className="btn-secondary relative z-10 px-4 py-2 text-sm"
                >
                    View product
                </a>
            );
        }
        return (
            <button
                onClick={handleBuyClick}
                className="btn-secondary px-4 py-2 text-sm"
            >
                View in Mart
            </button>
        );
    };

    return (
        <div className="group relative flex w-64 flex-shrink-0 flex-col overflow-hidden rounded-2xl border border-ds-border bg-white has-[a[data-card-link]:focus-visible]:outline-2 has-[a[data-card-link]:focus-visible]:outline-offset-2 has-[a[data-card-link]:focus-visible]:outline-ds-maroon">
            <div className="relative z-10 h-40 overflow-hidden border-b border-ds-border">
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
                <h3 className="font-cormorant text-xl font-semibold leading-snug text-ds-text">
                    {martProduct ? (
                        <a
                            href={productHref(martProduct)}
                            onClick={(e) => openProductPage(e, martProduct)}
                            data-card-link
                            className="btn-unstyled ignore-theme-hover text-inherit no-underline decoration-ds-gold underline-offset-4 outline-none after:absolute after:inset-0 after:content-[''] hover:underline"
                        >
                            {recommendation.itemName}
                        </a>
                    ) : recommendation.itemName}
                </h3>
                <p className="mt-1 flex-grow line-clamp-3 text-sm leading-relaxed text-ds-text-muted">{recommendation.description}</p>
                <div className="mt-4 flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-ds-text">{recommendation.estimatedPrice}</p>
                    {renderButton()}
                </div>
            </div>
        </div>
    );
};

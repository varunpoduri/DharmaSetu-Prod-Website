import React, { useRef, useState, useEffect, useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Icon } from './Icon';
import { useToast } from '../contexts/ToastContext';
import { navigate } from '../routes';
import type { Product } from '../types';
import { IconMedallion, SacredIcon } from './sacred';
import { ProductImage } from './DharmaMart';
import { categoryOf, formatINR, CATEGORY_ICON, CATEGORY_ORDER } from './martCatalog';
import { pluralize } from '../utils/pluralize';

interface ShopperProduct extends Product {
    relevance?: number;
    detailedDesc?: string;
}

const SORT_OPTIONS = [
    { value: 'relevance', label: 'Suggested' },
    { value: 'price_asc', label: 'Price: low to high' },
    { value: 'price_desc', label: 'Price: high to low' },
];

/**
 * Compact product browser opened from AI Guru recommendations.
 * It shows the Dharma Mart catalogue and sends the shopper to the Mart to buy.
 */
export const AIShopper = ({ onClose }: { onClose: () => void }) => {
    const modalRef = useRef<HTMLDivElement>(null);
    useFocusTrap(modalRef);
    const reduceMotion = useReducedMotion();
    const { addToast } = useToast();
    const [filter, setFilter] = useState('All');
    const [sortBy, setSortBy] = useState('relevance');
    const [products, setProducts] = useState<ShopperProduct[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('/data/products.json')
            .then(res => {
                if (!res.ok) throw new Error('Failed to load products');
                return res.json();
            })
            .then((data: ShopperProduct[]) => setProducts(data))
            .catch(err => {
                console.error('Failed to load products:', err);
                addToast('Products could not be loaded. Please try again.', 'error');
            })
            .finally(() => setIsLoading(false));
    }, [addToast]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const categories = useMemo(() => {
        const present = Array.from(new Set(products.map(categoryOf)));
        present.sort((a, b) => (CATEGORY_ORDER.indexOf(a) + 100) % 100 - (CATEGORY_ORDER.indexOf(b) + 100) % 100 || a.localeCompare(b));
        return ['All', ...present];
    }, [products]);

    const visible = useMemo(() => products
        .filter(p => filter === 'All' || categoryOf(p) === filter)
        .sort((a, b) => {
            if (sortBy === 'price_asc') return a.price - b.price;
            if (sortBy === 'price_desc') return b.price - a.price;
            return (b.relevance ?? 0) - (a.relevance ?? 0);
        }), [products, filter, sortBy]);

    const openMart = () => {
        onClose();
        navigate('mart');
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ds-mocha/50 p-2 md:p-4"
            onClick={onClose}
        >
            <motion.div
                ref={modalRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="shopper-title"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                onClick={e => e.stopPropagation()}
                className="relative flex max-h-[95vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-ds-border bg-ds-parchment shadow-2xl"
            >
                {/* Header */}
                <div className="shrink-0 border-b border-ds-border bg-white px-5 pt-5 pb-4 sm:px-6">
                    <div className="flex items-start gap-4">
                        <IconMedallion icon="cart-thali" size="md" className="hidden sm:inline-flex" />
                        <div className="min-w-0 flex-1">
                                <>
                                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-ds-gold-ink">Dharma Mart</p>
                                    <h2 id="shopper-title" className="font-cormorant text-3xl font-semibold leading-tight text-ds-text">Items for your pooja</h2>
                                    <p className="mt-1 text-sm text-ds-text-muted">Browse the catalogue here, then buy from Dharma Mart.</p>
                                </>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="btn-unstyled ignore-theme-hover flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ds-text-muted transition-colors hover:bg-ds-parchment hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                        >
                            <Icon name="x" className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="-mx-1 flex flex-1 gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none]" role="group" aria-label="Filter by category">
                            {categories.map(cat => {
                                const active = filter === cat;
                                return (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFilter(cat)}
                                        aria-pressed={active}
                                        className={`btn-unstyled ignore-theme-hover inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon ${
                                            active ? 'border-ds-maroon bg-ds-maroon text-white' : 'border-ds-border bg-white text-ds-text hover:border-ds-gold'
                                        }`}
                                    >
                                        {cat !== 'All' && CATEGORY_ICON[cat] && (
                                            <SacredIcon name={CATEGORY_ICON[cat]} size={15} className={active ? 'text-ds-gold' : 'text-ds-gold-ink'} />
                                        )}
                                        {cat === 'All' ? 'All' : cat}
                                    </button>
                                );
                            })}
                        </div>
                        <label className="flex shrink-0 items-center gap-2 text-sm text-ds-text-muted">
                            Sort
                            <select
                                value={sortBy}
                                onChange={e => setSortBy(e.target.value)}
                                className="h-9 cursor-pointer rounded-full border border-ds-border bg-white px-3 text-sm text-ds-text outline-none focus:border-ds-maroon"
                            >
                                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                            </select>
                        </label>
                    </div>
                </div>

                {/* Products */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                    {isLoading ? (
                        <p role="status" className="py-16 text-center text-sm text-ds-text-muted">Loading products…</p>
                    ) : visible.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 py-16 text-center">
                            <IconMedallion icon="cart-thali" size="md" />
                            <p className="font-cormorant text-2xl font-semibold text-ds-text">No products in this category yet</p>
                        </div>
                    ) : (
                        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {visible.map(product => {
                                return (
                                <li key={product.id} className="flex">
                                    <article
                                        className="flex w-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white"
                                    >
                                        <div className="relative aspect-square overflow-hidden border-b border-ds-border bg-ds-parchment">
                                            <ProductImage product={product} />
                                        </div>
                                        <div className="flex flex-1 flex-col p-4">
                                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">{categoryOf(product)}</p>
                                            <h3 className="mt-1 font-cormorant text-xl font-semibold leading-snug text-ds-text">{product.name}</h3>
                                            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-ds-text-muted">{product.desc}</p>
                                            <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                                                <span className="font-cormorant text-2xl font-semibold text-ds-text">{formatINR(product.price)}</span>
                                                <button
                                                    type="button"
                                                    onClick={openMart}
                                                    aria-label={`Buy ${product.name} in Dharma Mart`}
                                                    className="btn-secondary px-4 py-2 text-sm"
                                                >
                                                    Buy in Mart
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Footer */}
                <div className="flex shrink-0 flex-col items-center justify-between gap-3 border-t border-ds-border bg-white px-5 py-4 sm:flex-row sm:px-6">
                        <>
                            <p className="text-sm text-ds-text-muted">{isLoading ? '' : pluralize(visible.length, 'product')}</p>
                            <button type="button" onClick={openMart} className="btn-primary px-6 py-2.5 text-sm">
                                Open Dharma Mart
                            </button>
                        </>
                </div>
            </motion.div>
        </div>
    );
};

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { useToast } from '../contexts/ToastContext';
import { Product, Language } from '../types';
import { SacredIcon, IconMedallion, SectionHeading } from './sacred';
import { MART_SECTIONS } from '../nav/mart';
import { CATEGORY_ICON, CATEGORY_ORDER, categoryOf } from './martCatalog';
import { pluralize } from '../utils/pluralize';
import { useMartCart } from './martCart';
import { MartCartButton, MartCartDrawer, MartProductCard, ProductSkeleton } from './MartParts';

// Shared pieces now live in MartParts; re-exported so existing imports keep working.
export { ProductImage } from './MartParts';

/* ------------------------------------------------------------------------ */
/* Page                                                                      */
/* ------------------------------------------------------------------------ */

/** Category chosen in the address (`/dharma-mart?category=Pooja%20Kits`), e.g. from a product page breadcrumb. */
const initialCategory = () => {
    try {
        return new URLSearchParams(window.location.search).get('category') || 'All';
    } catch {
        return 'All';
    }
};

export const DharmaMart = ({ t, language }: { t: any, language: Language }) => {
    const { addToast } = useToast();
    const reduceMotion = useReducedMotion();
    const { addToCart } = useMartCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
    const [searchQuery, setSearchQuery] = useState('');
    const cartButtonRef = useRef<HTMLButtonElement>(null);

    const categoryKey = (p: Product) => categoryOf(p);
    const categoryLabel = (cat: string) => cat;
    const categoryIcon = (cat: string) => CATEGORY_ICON[cat];

    // Header dropdown links (/dharma-mart#categories, #products): scroll the section into view,
    // also when the hash changes while the page is open.
    useEffect(() => {
        const ids = new Set(MART_SECTIONS.map((s) => s.id));
        const go = () => {
            const id = decodeURIComponent(window.location.hash.slice(1));
            if (!ids.has(id)) return;
            const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            // Just after App's own anchor scroll, so the section's scroll-margin (room for the sticky header) applies.
            window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' }), 160);
        };
        go();
        window.addEventListener('hashchange', go);
        return () => window.removeEventListener('hashchange', go);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setLoading(true);
            setLoadFailed(false);
            try {
                const data = await api.getProducts(language);
                setProducts(data);
            } catch (error) {
                console.error("Error fetching products:", error);
                setLoadFailed(true);
                addToast("Products could not be loaded. Please try again.", "error");
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, [language, addToast]); // eslint-disable-line react-hooks/exhaustive-deps

    // Coming from a product page (same route, so the router keeps the scroll): start at the top,
    // unless this is "back" to a saved place in the grid or a section link.
    useEffect(() => {
        if (typeof window.history.state?.martScroll === 'number' || window.location.hash) return;
        document.getElementById('main-content')?.scrollTo({ top: 0 });
    }, []);

    // Back from a product page: return to the place in the grid the visitor left from.
    useEffect(() => {
        if (loading) return;
        const saved = window.history.state?.martScroll;
        if (typeof saved !== 'number') return;
        const timer = window.setTimeout(() => document.getElementById('main-content')?.scrollTo({ top: saved }), 0);
        return () => window.clearTimeout(timer);
    }, [loading]);

    const categories = useMemo(() => {
        const present = Array.from(new Set(products.map(categoryKey)));
        present.sort((a, b) => {
            const ia = CATEGORY_ORDER.indexOf(a);
            const ib = CATEGORY_ORDER.indexOf(b);
            if (ia === -1 && ib === -1) return a.localeCompare(b);
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
        });
        return ['All', ...present];
    }, [products]); // eslint-disable-line react-hooks/exhaustive-deps

    // A category from the address that no product has falls back to all products.
    useEffect(() => {
        if (!loading && selectedCategory !== 'All' && !categories.includes(selectedCategory)) setSelectedCategory('All');
    }, [loading, categories, selectedCategory]);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return products.filter(p => {
            const matchesCategory = selectedCategory === 'All' || categoryKey(p) === selectedCategory;
            const matchesSearch = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);
            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]); // eslint-disable-line react-hooks/exhaustive-deps

    const clearFilters = () => { setSearchQuery(''); setSelectedCategory('All'); };

    const chipClass = (active: boolean) =>
        `btn-unstyled ignore-theme-hover inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon ${
            active
                ? 'border-ds-maroon bg-ds-maroon text-white'
                : 'border-ds-border bg-white text-ds-text hover:border-ds-gold hover:bg-ds-ivory'
        }`;

    return (
        <div className="relative min-h-screen bg-ds-parchment text-ds-text">
            {/* Header */}
            <header className="border-b border-ds-border bg-ds-ivory">
                <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-8 sm:pt-16">
                    <SectionHeading
                        as="h1"
                        eyebrow="Dharma Mart"
                        title="Pooja essentials for the home"
                        subtitle="Kits, samagri, brass utensils and pantry staples for daily worship and festivals."
                    />
                </div>
            </header>

            {/* Filters, search and cart */}
            <div id="categories" className="sticky top-0 z-[40] scroll-mt-24 border-b border-ds-border bg-ds-parchment/95 backdrop-blur-sm">
                <div className="mx-auto flex max-w-6xl flex-col-reverse gap-3 px-4 py-3 sm:px-8 lg:flex-row lg:items-start">
                    <div className="-mx-1 flex flex-1 gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-visible" role="group" aria-label="Filter by category">
                        {(loading ? ['All'] : categories).map(cat => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setSelectedCategory(cat)}
                                aria-pressed={selectedCategory === cat}
                                className={chipClass(selectedCategory === cat)}
                            >
                                {cat !== 'All' && categoryIcon(cat) && (
                                    <SacredIcon name={categoryIcon(cat)} size={16} className={selectedCategory === cat ? 'text-ds-gold' : 'text-ds-gold-ink'} />
                                )}
                                {cat === 'All' ? 'All products' : categoryLabel(cat)}
                            </button>
                        ))}
                    </div>

                    <div className="flex w-full items-center gap-3 py-1 lg:w-auto">
                        <label className="relative flex-1 lg:w-72">
                            <span className="sr-only">Search products</span>
                            <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ds-text-muted" />
                            <input
                                type="search"
                                placeholder="Search products"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-11 w-full rounded-full border border-ds-border bg-white pl-11 pr-4 text-sm text-ds-text outline-none transition-colors placeholder:text-ds-text-muted/70 focus:border-ds-maroon focus-visible:ring-2 focus-visible:ring-ds-maroon/20"
                            />
                        </label>

                        <MartCartButton ref={cartButtonRef} />
                    </div>
                </div>
            </div>

            {/* Catalogue */}
            <main id="products" className="mx-auto max-w-6xl scroll-mt-52 lg:scroll-mt-40 px-4 pt-8 pb-32 sm:px-8 md:pb-20">
                {loading ? (
                    <>
                        <p className="sr-only" role="status">Loading products</p>
                        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {Array.from({ length: 8 }, (_, i) => <ProductSkeleton key={i} />)}
                        </ul>
                    </>
                ) : loadFailed ? (
                    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
                        <IconMedallion icon="cart-thali" size="md" />
                        <h2 className="font-cormorant text-2xl font-semibold text-ds-text">Products could not be loaded</h2>
                        <p className="text-sm leading-relaxed text-ds-text-muted">Check your connection and reload the page.</p>
                        <button type="button" onClick={() => window.location.reload()} className="btn-primary px-6 py-2.5 text-sm">
                            Reload
                        </button>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
                        <IconMedallion icon="cart-thali" size="md" />
                        <h2 className="font-cormorant text-2xl font-semibold text-ds-text">No products match your search</h2>
                        <p className="text-sm leading-relaxed text-ds-text-muted">
                            {searchQuery ? <>Nothing matches “{searchQuery}”{selectedCategory !== 'All' ? <> in {categoryLabel(selectedCategory)}</> : null}.</> : <>There is nothing in {categoryLabel(selectedCategory)} yet.</>}
                        </p>
                        <button type="button" onClick={clearFilters} className="btn-secondary px-6 py-2.5 text-sm">
                            Show all products
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="mb-5 text-sm text-ds-text-muted" aria-live="polite">
                            {pluralize(filteredProducts.length, 'product')}
                            {selectedCategory !== 'All' ? <> in <span className="font-medium text-ds-text">{categoryLabel(selectedCategory)}</span></> : null}
                        </p>
                        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {filteredProducts.map((product) => (
                                    <motion.li
                                        layout={!reduceMotion}
                                        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.25, ease: 'easeOut' }}
                                        key={product.id}
                                        className="flex"
                                    >
                                        <MartProductCard product={product} onAddToCart={(p) => addToCart(p)} />
                                    </motion.li>
                                ))}
                            </AnimatePresence>
                        </ul>
                    </>
                )}
            </main>

            {/* Cart drawer (shared with product pages) */}
            <MartCartDrawer t={t} returnFocusRef={cartButtonRef} />
        </div>
    );
};

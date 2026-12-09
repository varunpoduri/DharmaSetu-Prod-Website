import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Product, Language } from '../types';
import { SacredIcon, IconMedallion, SectionHeading, Badge } from './sacred';
import { CATEGORY_ICON, CATEGORY_ORDER, categoryOf, formatINR, iconForProduct } from './martCatalog';
import { pluralize } from '../utils/pluralize';

interface CartItem extends Product {
    quantity: number;
}

/* ------------------------------------------------------------------------ */
/* Pieces                                                                    */
/* ------------------------------------------------------------------------ */

/** Square product image; a medallion stands in when there is no matching photograph. */
export const ProductImage = ({ product, className = '' }: { product: Product; className?: string }) => {
    const [failed, setFailed] = useState(false);
    const src = product.imageUrl?.trim();
    if (!src || failed) {
        return (
            <div className={`flex h-full w-full items-center justify-center bg-ds-parchment ${className}`} role="img" aria-label={product.name}>
                <IconMedallion icon={iconForProduct(product)} size="lg" />
            </div>
        );
    }
    return (
        <img
            src={src}
            alt={product.name}
            loading="lazy"
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${className}`}
        />
    );
};

const QuantityStepper = ({ item, onChange }: { item: CartItem; onChange: (delta: number) => void }) => (
    <div className="inline-flex items-center rounded-full border border-ds-border bg-white">
        <button
            type="button"
            onClick={() => onChange(-1)}
            aria-label={`Remove one ${item.name}`}
            className="btn-unstyled ignore-theme-hover flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:text-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        >
            <Icon name="minus" className="h-3.5 w-3.5" />
        </button>
        <span className="w-7 text-center text-sm font-semibold text-ds-text" aria-live="polite">{item.quantity}</span>
        <button
            type="button"
            onClick={() => onChange(1)}
            aria-label={`Add one more ${item.name}`}
            className="btn-unstyled ignore-theme-hover flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:text-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        >
            <Icon name="plus" className="h-3.5 w-3.5" />
        </button>
    </div>
);

const ProductSkeleton = () => (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-ds-border bg-white" aria-hidden="true">
        <div className="aspect-square bg-ds-parchment" />
        <div className="space-y-3 p-5">
            <div className="h-3 w-1/3 rounded bg-ds-parchment" />
            <div className="h-5 w-3/4 rounded bg-ds-parchment" />
            <div className="h-3 w-full rounded bg-ds-parchment" />
            <div className="h-10 w-full rounded-full bg-ds-parchment" />
        </div>
    </li>
);

/* ------------------------------------------------------------------------ */
/* Page                                                                      */
/* ------------------------------------------------------------------------ */

export const DharmaMart = ({ t, language }: { t: any, language: Language }) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const reduceMotion = useReducedMotion();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const cartButtonRef = useRef<HTMLButtonElement>(null);
    const drawerCloseRef = useRef<HTMLButtonElement>(null);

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
    }, [language, addToast]);

    // Cart drawer: Escape closes it, focus moves into it and back to the cart button.
    useEffect(() => {
        if (!isCartOpen) return;
        drawerCloseRef.current?.focus();
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsCartOpen(false); };
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            cartButtonRef.current?.focus();
        };
    }, [isCartOpen]);

    const categories = useMemo(() => {
        const present = Array.from(new Set(products.map(categoryOf)));
        present.sort((a, b) => {
            const ia = CATEGORY_ORDER.indexOf(a);
            const ib = CATEGORY_ORDER.indexOf(b);
            if (ia === -1 && ib === -1) return a.localeCompare(b);
            if (ia === -1) return 1;
            if (ib === -1) return -1;
            return ia - ib;
        });
        return ['All', ...present];
    }, [products]);

    const filteredProducts = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return products.filter(p => {
            const matchesCategory = selectedCategory === 'All' || categoryOf(p) === selectedCategory;
            const matchesSearch = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q);
            return matchesCategory && matchesSearch;
        });
    }, [products, selectedCategory, searchQuery]);

    const addToCart = (product: Product) => {
        setCart(prev => {
            const existing = prev.find(item => item.id === product.id);
            if (existing) {
                return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        addToast(`${product.name} added to cart.`, "success");
    };

    const updateQuantity = (id: string | number, delta: number) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQuantity = item.quantity + delta;
                return newQuantity > 0 ? { ...item, quantity: newQuantity } : item;
            }
            return item;
        }).filter(item => item.quantity > 0));
    };

    const removeItem = (id: string | number) => setCart(prev => prev.filter(item => item.id !== id));

    const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const cartCount = cart.reduce((a, b) => a + b.quantity, 0);

    const handleCheckout = async () => {
        if (!currentUser) {
            addToast("Please sign in to place your order.", "error");
            return;
        }
        setIsCheckingOut(true);
        try {
            for (const item of cart) {
                await fetch('/api/bookings', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${currentUser.token}`, 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        type: 'mart',
                        itemId: item.id,
                        itemName: item.name,
                        cost: item.price * item.quantity,
                        details: { quantity: item.quantity, price: item.price },
                        tierName: 'Dharma Mart'
                    })
                });
            }
            setCart([]);
            setIsCartOpen(false);
            addToast("Order placed. You can follow it in My Bookings.", "success");
        } catch (error) {
            addToast(t.errorTryAgain || "Something went wrong. Please try again.", "error");
        } finally {
            setIsCheckingOut(false);
        }
    };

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
            <div className="sticky top-0 z-[40] border-b border-ds-border bg-ds-parchment/95 backdrop-blur-sm">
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
                                {cat !== 'All' && CATEGORY_ICON[cat] && (
                                    <SacredIcon name={CATEGORY_ICON[cat]} size={16} className={selectedCategory === cat ? 'text-ds-gold' : 'text-ds-gold-ink'} />
                                )}
                                {cat === 'All' ? 'All products' : cat}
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

                        <button
                            ref={cartButtonRef}
                            type="button"
                            onClick={() => setIsCartOpen(true)}
                            aria-label={cartCount ? `Open cart, ${pluralize(cartCount, 'item')}` : 'Open cart'}
                            className="btn-unstyled ignore-theme-hover relative flex h-11 shrink-0 items-center gap-2 rounded-full border border-ds-border bg-white px-4 text-sm font-medium text-ds-maroon transition-colors hover:border-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                        >
                            <Icon name="shopping-bag" className="h-5 w-5" />
                            <span className="hidden sm:inline">Cart</span>
                            {cartCount > 0 && (
                                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ds-maroon px-1.5 text-xs font-semibold text-white">
                                    {cartCount}
                                </span>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Catalogue */}
            <main id="collection" className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-8 md:pb-20">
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
                            {searchQuery ? <>Nothing matches “{searchQuery}”{selectedCategory !== 'All' ? <> in {selectedCategory}</> : null}.</> : <>There is nothing in {selectedCategory} yet.</>}
                        </p>
                        <button type="button" onClick={clearFilters} className="btn-secondary px-6 py-2.5 text-sm">
                            Show all products
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="mb-5 text-sm text-ds-text-muted" aria-live="polite">
                            {pluralize(filteredProducts.length, 'product')}
                            {selectedCategory !== 'All' ? <> in <span className="font-medium text-ds-text">{selectedCategory}</span></> : null}
                        </p>
                        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            <AnimatePresence mode="popLayout" initial={false}>
                                {filteredProducts.map((product) => {
                                    const category = categoryOf(product);
                                    return (
                                        <motion.li
                                            layout={!reduceMotion}
                                            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0 }}
                                            transition={{ duration: 0.25, ease: 'easeOut' }}
                                            key={product.id}
                                            className="flex"
                                        >
                                            <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[border-color,box-shadow] duration-300 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_18px_36px_-18px_rgba(66,43,28,0.28)]">
                                                <div className="relative aspect-square overflow-hidden border-b border-ds-border bg-ds-parchment">
                                                    <ProductImage product={product} />
                                                    {product.featured && (
                                                        <span className="absolute left-3 top-3">
                                                            <Badge tone="gold">Featured</Badge>
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="flex flex-1 flex-col p-5">
                                                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">{category}</p>
                                                    <h3 className="mt-1.5 font-cormorant text-xl font-semibold leading-snug text-ds-text">{product.name}</h3>
                                                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ds-text-muted">{product.desc}</p>
                                                    <div className="mt-auto pt-4">
                                                        <p className="mb-3 font-cormorant text-2xl font-semibold text-ds-text">{formatINR(product.price)}</p>
                                                        <button
                                                            type="button"
                                                            onClick={() => addToCart(product)}
                                                            aria-label={`Add ${product.name} to cart`}
                                                            className="btn-primary w-full px-5 py-2.5 text-sm"
                                                        >
                                                            Add to cart
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        </motion.li>
                                    );
                                })}
                            </AnimatePresence>
                        </ul>
                    </>
                )}
            </main>

            {/* Cart drawer */}
            <AnimatePresence>
                {isCartOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            onClick={() => setIsCartOpen(false)}
                            className="fixed inset-0 z-[100] bg-ds-mocha/40"
                            aria-hidden="true"
                        />
                        <motion.aside
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="mart-cart-title"
                            initial={reduceMotion ? { opacity: 0 } : { x: '100%' }}
                            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
                            exit={reduceMotion ? { opacity: 0 } : { x: '100%' }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="fixed right-0 top-0 z-[110] flex h-[100dvh] w-full flex-col border-l border-ds-border bg-ds-parchment shadow-2xl sm:w-[440px]"
                        >
                            <div className="flex items-center justify-between border-b border-ds-border bg-white px-6 py-5">
                                <h2 id="mart-cart-title" className="font-cormorant text-2xl font-semibold text-ds-text">
                                    Your cart
                                    {cartCount > 0 && <span className="ml-2 text-base font-normal text-ds-text-muted">({pluralize(cartCount, 'item')})</span>}
                                </h2>
                                <button
                                    ref={drawerCloseRef}
                                    type="button"
                                    onClick={() => setIsCartOpen(false)}
                                    aria-label="Close cart"
                                    className="btn-unstyled ignore-theme-hover flex h-10 w-10 items-center justify-center rounded-full text-ds-text-muted transition-colors hover:bg-ds-parchment hover:text-ds-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                                >
                                    <Icon name="x" className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6">
                                {cart.length === 0 ? (
                                    <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
                                        <IconMedallion icon="cart-thali" size="md" />
                                        <p className="font-cormorant text-2xl font-semibold text-ds-text">Your cart is empty</p>
                                        <p className="max-w-xs text-sm text-ds-text-muted">Add pooja kits, samagri or utensils and they will appear here.</p>
                                        <button type="button" onClick={() => setIsCartOpen(false)} className="btn-secondary px-6 py-2.5 text-sm">
                                            Continue shopping
                                        </button>
                                    </div>
                                ) : (
                                    <ul className="space-y-3">
                                        {cart.map(item => (
                                            <li key={item.id} className="flex gap-4 rounded-2xl border border-ds-border bg-white p-3">
                                                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ds-border bg-ds-parchment">
                                                    <ProductImage product={item} />
                                                </div>
                                                <div className="flex min-w-0 flex-1 flex-col justify-between">
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ds-text">{item.name}</h3>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeItem(item.id)}
                                                            aria-label={`Remove ${item.name} from cart`}
                                                            className="btn-unstyled ignore-theme-hover -mr-1 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ds-text-muted transition-colors hover:text-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                                                        >
                                                            <Icon name="trash" className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                    <div className="mt-2 flex items-center justify-between gap-2">
                                                        <QuantityStepper item={item} onChange={(d) => updateQuantity(item.id, d)} />
                                                        <span className="text-sm font-semibold text-ds-text">{formatINR(item.price * item.quantity)}</span>
                                                    </div>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>

                            {cart.length > 0 && (
                                <div className="border-t border-ds-border bg-white p-6">
                                    <div className="mb-1 flex items-center justify-between">
                                        <span className="text-sm text-ds-text-muted">Subtotal</span>
                                        <span className="font-cormorant text-2xl font-semibold text-ds-text">{formatINR(cartTotal)}</span>
                                    </div>
                                    <p className="mb-5 text-xs leading-relaxed text-ds-text-muted">Delivery details are confirmed with your order.</p>
                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        disabled={isCheckingOut}
                                        aria-busy={isCheckingOut}
                                        className="btn-primary w-full py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {isCheckingOut ? 'Placing order…' : <>Proceed to checkout · {formatINR(cartTotal)}</>}
                                    </button>
                                </div>
                            )}
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

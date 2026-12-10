import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Icon } from './Icon';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Product } from '../types';
import { IconMedallion, Badge } from './sacred';
import { navigate } from '../routes';
import { categoryOf, formatINR, iconForProduct, productHref, productSlug } from './martCatalog';
import { useMartCart, type CartItem } from './martCart';
import { pluralize } from '../utils/pluralize';

/* ------------------------------------------------------------------------ */
/* Pieces shared by the Dharma Mart catalogue and product pages             */
/* ------------------------------------------------------------------------ */

/** Square product image; a medallion stands in when there is no matching photograph. */
export const ProductImage = ({ product, src: srcOverride, className = '', loading = 'lazy', medallionSize = 'lg' }: {
    product: Product;
    src?: string;
    className?: string;
    loading?: 'lazy' | 'eager';
    medallionSize?: 'md' | 'lg' | 'xl';
}) => {
    const src = (srcOverride ?? product.imageUrl)?.trim();
    const [failed, setFailed] = useState(false);
    useEffect(() => setFailed(false), [src]);
    if (!src || failed) {
        return (
            <div className={`flex h-full w-full items-center justify-center bg-ds-parchment ${className}`} role="img" aria-label={product.name}>
                <IconMedallion icon={iconForProduct(product)} size={medallionSize} />
            </div>
        );
    }
    return (
        <img
            src={src}
            alt={product.name}
            loading={loading}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover ${className}`}
        />
    );
};

/**
 * Open a product page with client-side navigation. Modified clicks (new tab, etc.) keep the
 * browser's default. On the catalogue, the scroll position is stored on the current history
 * entry so the back button returns to the same place in the grid.
 */
export const openProductPage = (e: React.MouseEvent<HTMLAnchorElement>, product: Product) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const main = document.getElementById('main-content');
    const fromCatalogue = window.location.pathname.replace(/\/+$/, '') === '/dharma-mart';
    if (main && fromCatalogue) {
        window.history.replaceState({ ...(window.history.state || {}), martScroll: main.scrollTop }, '', window.location.href);
    }
    navigate('mart', productSlug(product));
    // Lets the product page's "Back to Dharma Mart" link use history.back() and keep the grid position.
    if (fromCatalogue) window.history.replaceState({ ...(window.history.state || {}), fromMart: true }, '', window.location.href);
};

export const QuantityStepper = ({ value, onChange, label, min = 1, max = 99 }: {
    value: number;
    onChange: (delta: number) => void;
    /** Product name, for the button labels. */
    label: string;
    min?: number;
    max?: number;
}) => (
    <div className="inline-flex items-center rounded-full border border-ds-border bg-white">
        <button
            type="button"
            onClick={() => onChange(-1)}
            disabled={value <= min}
            aria-label={`Remove one ${label}`}
            className="btn-unstyled ignore-theme-hover flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:text-ds-maroon disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        >
            <Icon name="minus" className="h-3.5 w-3.5" />
        </button>
        <span className="w-7 text-center text-sm font-semibold text-ds-text" aria-live="polite">{value}</span>
        <button
            type="button"
            onClick={() => onChange(1)}
            disabled={value >= max}
            aria-label={`Add one more ${label}`}
            className="btn-unstyled ignore-theme-hover flex h-9 w-9 items-center justify-center rounded-full text-ds-text-muted hover:text-ds-maroon disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
        >
            <Icon name="plus" className="h-3.5 w-3.5" />
        </button>
    </div>
);

export const ProductSkeleton = () => (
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

/**
 * Catalogue card. The product name is a real link to the product page and stretches over the
 * whole card, so a click anywhere opens the page; "Add to cart" sits above it and only adds.
 */
export const MartProductCard = ({ product, onAddToCart, headingLevel = 'h3' }: {
    product: Product;
    onAddToCart: (product: Product) => void;
    headingLevel?: 'h2' | 'h3';
}) => {
    const Heading = headingLevel;
    return (
        <article className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-ds-border bg-white shadow-[0_1px_2px_rgba(66,43,28,0.04),0_10px_28px_-16px_rgba(66,43,28,0.18)] transition-[border-color,box-shadow] duration-300 hover:border-[#D9C48E] hover:shadow-[0_2px_4px_rgba(66,43,28,0.05),0_18px_36px_-18px_rgba(66,43,28,0.28)] has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ds-maroon">
            <div className="relative aspect-square overflow-hidden border-b border-ds-border bg-ds-parchment">
                <ProductImage product={product} className="transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]" />
                {product.featured && (
                    <span className="absolute left-3 top-3">
                        <Badge tone="gold">Featured</Badge>
                    </span>
                )}
            </div>
            <div className="flex flex-1 flex-col p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ds-gold-ink">{categoryOf(product)}</p>
                <Heading className="mt-1.5 font-cormorant text-xl font-semibold leading-snug text-ds-text">
                    <a
                        href={productHref(product)}
                        onClick={(e) => openProductPage(e, product)}
                        className="btn-unstyled ignore-theme-hover text-inherit no-underline decoration-ds-gold decoration-1 underline-offset-4 outline-none after:absolute after:inset-0 after:content-[''] group-hover:underline"
                    >
                        {product.name}
                    </a>
                </Heading>
                <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ds-text-muted">{product.desc}</p>
                <div className="mt-auto pt-4">
                    <p className="mb-3 font-cormorant text-2xl font-semibold text-ds-text">{formatINR(product.price)}</p>
                    <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                        aria-label={`Add ${product.name} to cart`}
                        className="btn-primary relative z-10 w-full px-5 py-2.5 text-sm"
                    >
                        Add to cart
                    </button>
                </div>
            </div>
        </article>
    );
};

/** Pill button that opens the cart drawer, with the item count. */
export const MartCartButton = React.forwardRef<HTMLButtonElement, { className?: string }>(({ className = '' }, ref) => {
    const { cartCount, openCart } = useMartCart();
    return (
        <button
            ref={ref}
            type="button"
            onClick={openCart}
            aria-label={cartCount ? `Open cart, ${pluralize(cartCount, 'item')}` : 'Open cart'}
            className={`btn-unstyled ignore-theme-hover relative flex h-11 shrink-0 items-center gap-2 rounded-full border border-ds-border bg-white px-4 text-sm font-medium text-ds-maroon transition-colors hover:border-ds-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon ${className}`}
        >
            <Icon name="shopping-bag" className="h-5 w-5" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-ds-maroon px-1.5 text-xs font-semibold text-white">
                    {cartCount}
                </span>
            )}
        </button>
    );
});
MartCartButton.displayName = 'MartCartButton';

/** Cart drawer with checkout. Shared by the catalogue and product pages (one cart). */
export const MartCartDrawer = ({ t, returnFocusRef }: { t: any; returnFocusRef?: React.RefObject<HTMLButtonElement | null> }) => {
    const { currentUser } = useAuth();
    const { addToast } = useToast();
    const reduceMotion = useReducedMotion();
    const { cart, cartCount, cartTotal, isCartOpen, closeCart, updateQuantity, removeItem, clearCart } = useMartCart();
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const drawerCloseRef = useRef<HTMLButtonElement>(null);

    // Escape closes the drawer; focus moves into it and back to the cart button.
    useEffect(() => {
        if (!isCartOpen) return;
        drawerCloseRef.current?.focus();
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeCart(); };
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            returnFocusRef?.current?.focus();
        };
    }, [isCartOpen]); // eslint-disable-line react-hooks/exhaustive-deps

    // Leaving the page closes the drawer, so it isn't open on the next page.
    useEffect(() => () => closeCart(), []); // eslint-disable-line react-hooks/exhaustive-deps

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
            clearCart();
            closeCart();
            addToast("Order placed. You can follow it in My Bookings.", "success");
        } catch (error) {
            addToast(t?.errorTryAgain || "Something went wrong. Please try again.", "error");
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={closeCart}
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
                                onClick={closeCart}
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
                                    <button type="button" onClick={closeCart} className="btn-secondary px-6 py-2.5 text-sm">
                                        Continue shopping
                                    </button>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {cart.map((item: CartItem) => (
                                        <li key={item.id} className="flex gap-4 rounded-2xl border border-ds-border bg-white p-3">
                                            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ds-border bg-ds-parchment">
                                                <ProductImage product={item} medallionSize="md" />
                                            </div>
                                            <div className="flex min-w-0 flex-1 flex-col justify-between">
                                                <div className="flex items-start justify-between gap-2">
                                                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ds-text">
                                                        <a
                                                            href={productHref(item)}
                                                            onClick={(e) => { openProductPage(e, item); if (e.defaultPrevented) closeCart(); }}
                                                            className="btn-unstyled ignore-theme-hover text-inherit hover:text-ds-maroon hover:underline decoration-ds-gold underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon"
                                                        >
                                                            {item.name}
                                                        </a>
                                                    </h3>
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
                                                    <QuantityStepper value={item.quantity} label={item.name} onChange={(d) => updateQuantity(item.id, d)} />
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
                                <p className="mb-5 text-xs leading-relaxed text-ds-text-muted">{MART_DELIVERY_NOTE}</p>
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
    );
};

/** The delivery line the cart already shows; reused on product pages (no other policy is stated). */
export const MART_DELIVERY_NOTE = 'Delivery details are confirmed with your order.';

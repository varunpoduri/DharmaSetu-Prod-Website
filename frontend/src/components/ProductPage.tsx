import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from './Icon';
import * as api from '../services/apiService';
import { Product, Language } from '../types';
import { Badge, IconMedallion, OrnamentDivider, SacredIcon } from './sacred';
import { NAVIGATE_EVENT } from '../routes';
import { useStructuredData, siteOrigin } from '../seo/useStructuredData';
import { graph, productSchema } from '../seo/schemas';
import { CATEGORY_ICON, categoryOf, findProductBySlug, formatINR, productImages } from './martCatalog';
import { useMartCart } from './martCart';
import { MART_DELIVERY_NOTE, MartCartButton, MartCartDrawer, MartProductCard, ProductImage, QuantityStepper } from './MartParts';

/* ------------------------------------------------------------------------ */
/* Dharma Mart product page: /dharma-mart/<slug>                             */
/* ------------------------------------------------------------------------ */

const MAX_QTY = 99;

/** Client-side link inside the site (keeps the query string, unlike `navigate`). */
const goTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    window.history.pushState({}, '', href);
    window.dispatchEvent(new Event(NAVIGATE_EVENT));
};

const categoryHref = (category: string) => `/dharma-mart?category=${encodeURIComponent(category)}`;

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ds-maroon';

/* ---------------------------------- Gallery ---------------------------------- */

const Gallery = ({ product }: { product: Product }) => {
    const images = productImages(product);
    const [active, setActive] = useState(0);
    const [lightbox, setLightbox] = useState(false);
    const many = images.length > 1;
    const current = images[active];

    const frame = (
        <div className="rounded-[28px] border border-ds-border bg-ds-ivory p-2.5 shadow-[0_1px_2px_rgba(66,43,28,0.04),0_22px_44px_-28px_rgba(66,43,28,0.35)] sm:p-3">
            <div className="relative aspect-square overflow-hidden rounded-[20px] bg-ds-parchment ring-1 ring-[#E7C056]/45">
                <ProductImage product={product} src={current} loading="eager" medallionSize="xl" />
                {product.featured && (
                    <span className="absolute left-4 top-4">
                        <Badge tone="gold">Featured</Badge>
                    </span>
                )}
            </div>
        </div>
    );

    return (
        <div className="flex flex-col gap-3">
            {many ? (
                <button
                    type="button"
                    onClick={() => setLightbox(true)}
                    aria-label={`Enlarge photo ${active + 1} of ${images.length} of ${product.name}`}
                    className={`btn-unstyled ignore-theme-hover group relative block w-full cursor-zoom-in rounded-[28px] text-left ${focusRing}`}
                >
                    {frame}
                    <span aria-hidden="true" className="absolute bottom-6 right-6 flex h-10 w-10 items-center justify-center rounded-full border border-ds-border bg-white/95 text-ds-maroon opacity-90 shadow-ds-1 transition-opacity group-hover:opacity-100">
                        <Icon name="zoom-in" className="h-5 w-5" />
                    </span>
                </button>
            ) : frame}

            {many && (
                <ul className="flex gap-2.5 overflow-x-auto pb-1" aria-label="Product photos">
                    {images.map((src, i) => (
                        <li key={src} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => setActive(i)}
                                aria-label={`Show photo ${i + 1} of ${images.length}`}
                                aria-current={i === active ? 'true' : undefined}
                                className={`btn-unstyled ignore-theme-hover block h-16 w-16 overflow-hidden rounded-xl border-2 bg-ds-parchment transition-colors sm:h-20 sm:w-20 ${
                                    i === active ? 'border-ds-maroon' : 'border-ds-border hover:border-[#D9C48E]'
                                } ${focusRing}`}
                            >
                                <ProductImage product={product} src={src} medallionSize="md" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            {lightbox && many && (
                <Lightbox
                    product={product}
                    images={images}
                    index={active}
                    onIndex={setActive}
                    onClose={() => setLightbox(false)}
                />
            )}
        </div>
    );
};

const Lightbox = ({ product, images, index, onIndex, onClose }: {
    product: Product;
    images: string[];
    index: number;
    onIndex: (i: number) => void;
    onClose: () => void;
}) => {
    const closeRef = useRef<HTMLButtonElement>(null);
    const step = (d: number) => onIndex((index + d + images.length) % images.length);

    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null;
        closeRef.current?.focus();
        return () => opener?.focus();
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowRight') step(1);
            if (e.key === 'ArrowLeft') step(-1);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    });

    const arrow = `btn-unstyled ignore-theme-hover flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-ds-mocha/60 text-ds-ivory transition-colors hover:bg-ds-mocha ${focusRing}`;

    return createPortal(
        <div role="dialog" aria-modal="true" aria-label={`Photos of ${product.name}`} className="fixed inset-0 z-[120] flex flex-col bg-[#1E120B]/92 p-4 sm:p-8">
            <div className="flex items-center justify-between text-ds-ivory">
                <p className="text-sm">{index + 1} / {images.length}</p>
                <button ref={closeRef} type="button" onClick={onClose} aria-label="Close photos" className={arrow}>
                    <Icon name="x" className="h-5 w-5" />
                </button>
            </div>
            <div className="flex min-h-0 flex-1 items-center justify-center gap-3 py-4" onClick={onClose}>
                <button type="button" onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label="Previous photo" className={arrow}>
                    <Icon name="chevron-left" className="h-5 w-5" />
                </button>
                <img
                    src={images[index]}
                    alt={`${product.name}, photo ${index + 1} of ${images.length}`}
                    onClick={(e) => e.stopPropagation()}
                    className="max-h-full min-w-0 max-w-full rounded-2xl object-contain"
                />
                <button type="button" onClick={(e) => { e.stopPropagation(); step(1); }} aria-label="Next photo" className={arrow}>
                    <Icon name="chevron-right" className="h-5 w-5" />
                </button>
            </div>
        </div>,
        document.body,
    );
};

/* ---------------------------------- States ---------------------------------- */

const LoadingState = () => (
    <div className="mx-auto max-w-6xl px-4 pt-8 pb-20 sm:px-8" aria-hidden="true">
        <div className="h-4 w-56 rounded bg-ds-border/60" />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
            <div className="aspect-square rounded-[28px] border border-ds-border bg-ds-ivory" />
            <div className="space-y-4 pt-2">
                <div className="h-6 w-28 rounded-full bg-ds-border/60" />
                <div className="h-12 w-4/5 rounded bg-ds-border/60" />
                <div className="h-8 w-32 rounded bg-ds-border/60" />
                <div className="h-4 w-full rounded bg-ds-border/50" />
                <div className="h-4 w-2/3 rounded bg-ds-border/50" />
                <div className="h-12 w-full rounded-full bg-ds-border/60" />
            </div>
        </div>
    </div>
);

const MessageState = ({ title, body, action }: { title: string; body: React.ReactNode; action?: React.ReactNode }) => (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl border border-ds-border bg-white px-6 py-12 text-center">
            <IconMedallion icon="cart-thali" size="md" />
            <h1 className="font-cormorant text-3xl font-semibold text-ds-text">{title}</h1>
            <p className="text-sm leading-relaxed text-ds-text-muted">{body}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {action}
                <a href="/dharma-mart" onClick={(e) => goTo(e, '/dharma-mart')} className="btn-secondary px-6 py-2.5 text-sm">
                    Browse Dharma Mart
                </a>
            </div>
        </div>
    </div>
);

/* ---------------------------------- Page ---------------------------------- */

export const ProductPage = ({ slug, t, language }: { slug: string; t: any; language: Language }) => {
    const { addToCart, openCart } = useMartCart();
    const [products, setProducts] = useState<Product[]>([]);
    const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
    const [quantity, setQuantity] = useState(1);
    const [showBar, setShowBar] = useState(false);
    const cartButtonRef = useRef<HTMLButtonElement>(null);
    const ctaRef = useRef<HTMLDivElement>(null);
    const endRef = useRef<HTMLDivElement>(null);

    // Product pages share the `mart` route with the catalogue, so the router keeps the scroll: start at the top.
    useEffect(() => {
        document.getElementById('main-content')?.scrollTo({ top: 0 });
        setQuantity(1);
    }, [slug]);

    useEffect(() => {
        let cancelled = false;
        setStatus('loading');
        api.getProducts(language)
            .then((data) => { if (!cancelled) { setProducts(data); setStatus('ready'); } })
            .catch((error) => { console.error('Error fetching products:', error); if (!cancelled) setStatus('error'); });
        return () => { cancelled = true; };
    }, [language]);

    const product = useMemo(() => (status === 'ready' ? findProductBySlug(products, slug) : undefined), [products, slug, status]);
    const category = product ? categoryOf(product) : '';

    const related = useMemo(() => {
        if (!product) return [];
        return products.filter((p) => p.id !== product.id && categoryOf(p) === category).slice(0, 4);
    }, [products, product, category]);

    // Page title per product (App sets the generic one for the route first).
    useEffect(() => {
        if (status === 'loading') return;
        document.title = product
            ? `${product.name} — Dharma Mart | Dharma Setu`
            : status === 'error' ? 'Dharma Mart | Dharma Setu' : 'Product not found — Dharma Mart | Dharma Setu';
        if (product) {
            const desc = product.detailedDesc || product.desc;
            document.head.querySelector('meta[name="description"]')?.setAttribute('content', desc);
            document.head.querySelector('meta[property="og:description"]')?.setAttribute('content', desc);
            document.head.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
        }
    }, [product, status]);

    // Product structured data for search and answer engines (the pre-rendered page ships the same id).
    const productLd = useMemo(() => (product?.slug ? graph(productSchema(siteOrigin(), product as any)) : null), [product]);
    useStructuredData(productLd, 'ld-detail');

    // Mobile: show the bottom bar once the main buttons have scrolled up out of view, and hide it
    // again when the end of the page (the footer) comes into view, so it never covers the footer.
    useEffect(() => {
        const main = document.getElementById('main-content');
        const cta = ctaRef.current;
        const end = endRef.current;
        if (!main || !cta || !end) return;
        const check = () => {
            const top = main.getBoundingClientRect().top;
            const ctaGone = cta.getBoundingClientRect().bottom < top;
            const endReached = end.getBoundingClientRect().top < window.innerHeight - 140;
            setShowBar(ctaGone && !endReached);
        };
        check();
        main.addEventListener('scroll', check, { passive: true });
        window.addEventListener('resize', check);
        return () => {
            main.removeEventListener('scroll', check);
            window.removeEventListener('resize', check);
        };
    }, [product]);

    const handleAdd = () => { if (product) addToCart(product, quantity); };
    const handleBuyNow = () => { if (product) { addToCart(product, quantity); openCart(); } };

    const handleBack = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        // Opened from the catalogue: go back, so the grid returns to where the visitor was.
        if (window.history.state?.fromMart) {
            e.preventDefault();
            window.history.back();
            return;
        }
        goTo(e, '/dharma-mart');
    };

    if (status === 'loading') {
        return (
            <div className="min-h-screen bg-ds-parchment">
                <p className="sr-only" role="status">Loading product</p>
                <LoadingState />
            </div>
        );
    }

    if (status === 'error') {
        return (
            <div className="min-h-screen bg-ds-parchment">
                <MessageState
                    title="This product could not be loaded"
                    body="Check your connection and reload the page."
                    action={<button type="button" onClick={() => window.location.reload()} className="btn-primary px-6 py-2.5 text-sm">Reload</button>}
                />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen bg-ds-parchment">
                <MessageState
                    title="This product isn't available"
                    body="It may have been renamed or removed from Dharma Mart. Browse the catalogue to find what you need."
                />
            </div>
        );
    }

    const about = product.detailedDesc?.trim();
    const details: { label: string; content: React.ReactNode }[] = [];
    if (product.ingredients?.length) {
        details.push({
            label: 'What is inside',
            content: (
                <ul className="list-disc space-y-1 pl-5 marker:text-ds-gold-ink">
                    {product.ingredients.map((i) => <li key={i}>{i}</li>)}
                </ul>
            ),
        });
    }
    if (product.materials?.trim()) details.push({ label: 'Materials', content: product.materials });
    if (product.usage?.trim()) details.push({ label: 'How to use', content: product.usage });
    if (product.care?.trim()) details.push({ label: 'Care', content: product.care });

    const categoryIcon = CATEGORY_ICON[category];

    return (
        <div className="relative min-h-screen bg-ds-parchment text-ds-text">
            {/* Top bar: back link and cart */}
            <div className="border-b border-ds-border bg-ds-ivory">
                <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
                    <a
                        href="/dharma-mart"
                        onClick={handleBack}
                        className={`btn-tertiary inline-flex items-center gap-2 text-sm ${focusRing}`}
                    >
                        <Icon name="arrow-left" className="h-4 w-4" />
                        Back to Dharma Mart
                    </a>
                    <MartCartButton ref={cartButtonRef} />
                </div>
            </div>

            <div className="mx-auto max-w-6xl px-4 pt-6 pb-32 sm:px-8 sm:pt-8 md:pb-20">
                {/* Breadcrumbs */}
                <nav aria-label="Breadcrumb">
                    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ds-text-muted">
                        <li>
                            <a href="/dharma-mart" onClick={(e) => goTo(e, '/dharma-mart')} className={`ds-link ${focusRing}`}>Dharma Mart</a>
                        </li>
                        <li aria-hidden="true" className="text-ds-gold-ink">›</li>
                        <li>
                            <a href={categoryHref(category)} onClick={(e) => goTo(e, categoryHref(category))} className={`ds-link ${focusRing}`}>{category}</a>
                        </li>
                        <li aria-hidden="true" className="text-ds-gold-ink">›</li>
                        <li aria-current="page" className="min-w-0 truncate font-medium text-ds-text">{product.name}</li>
                    </ol>
                </nav>

                {/* Product */}
                <div className="mt-6 grid gap-8 sm:mt-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
                    <Gallery product={product} />

                    <div className="flex flex-col lg:pt-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <Badge tone="gold" size="md" icon={categoryIcon}>{category}</Badge>
                        </div>
                        <h1 className="mt-4 font-cormorant text-4xl font-semibold leading-[1.08] tracking-[-0.005em] text-balance text-ds-text sm:text-5xl">
                            {product.name}
                        </h1>
                        <OrnamentDivider width={150} className="-ml-1 mt-4" />
                        <p className="mt-4 font-cormorant text-4xl font-semibold text-ds-text">
                            <span className="sr-only">Price: </span>{formatINR(product.price)}
                        </p>
                        <p className="mt-4 text-base leading-relaxed text-ds-text-muted">{product.desc}</p>

                        <div ref={ctaRef} className="mt-8 rounded-2xl border border-ds-border bg-white p-5 sm:p-6">
                            <div className="flex items-center justify-between gap-4">
                                <span id="product-qty-label" className="text-sm font-medium text-ds-text">Quantity</span>
                                <div role="group" aria-labelledby="product-qty-label">
                                    <QuantityStepper
                                        value={quantity}
                                        max={MAX_QTY}
                                        label={product.name}
                                        onChange={(d) => setQuantity((q) => Math.min(MAX_QTY, Math.max(1, q + d)))}
                                    />
                                </div>
                            </div>
                            <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                <button type="button" onClick={handleAdd} className="btn-primary w-full px-6 py-3 text-sm">
                                    Add to cart{quantity > 1 ? ` · ${formatINR(product.price * quantity)}` : ''}
                                </button>
                                <button type="button" onClick={handleBuyNow} className="btn-secondary w-full px-6 py-3 text-sm">
                                    Buy now
                                </button>
                            </div>
                            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-ds-text-muted">
                                <SacredIcon name="cart-thali" size={16} className="mt-px shrink-0 text-ds-gold-ink" />
                                {MART_DELIVERY_NOTE}
                            </p>
                        </div>
                    </div>
                </div>

                {/* About, details and use in pooja */}
                {(about || details.length > 0 || product.pujaUse?.trim()) && (
                    <section aria-labelledby="product-about" className="mt-14 border-t border-ds-border pt-10 sm:mt-16">
                        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
                            <div>
                                <p className="ds-eyebrow">Details</p>
                                <h2 id="product-about" className="mt-2 font-cormorant text-3xl font-semibold text-ds-text">About this item</h2>
                                {about && <p className="mt-4 max-w-prose text-base leading-relaxed text-ds-text-muted">{about}</p>}
                                {details.length > 0 && (
                                    <dl className="mt-6 divide-y divide-ds-border rounded-2xl border border-ds-border bg-white">
                                        {details.map((d) => (
                                            <div key={d.label} className="grid gap-1 px-5 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4">
                                                <dt className="text-sm font-semibold text-ds-text">{d.label}</dt>
                                                <dd className="text-sm leading-relaxed text-ds-text-muted">{d.content}</dd>
                                            </div>
                                        ))}
                                    </dl>
                                )}
                            </div>
                            {product.pujaUse?.trim() && (
                                <aside aria-labelledby="product-puja-use" className="self-start rounded-2xl border border-[#E7C056]/50 bg-ds-ivory p-6">
                                    <div className="flex items-center gap-3">
                                        <IconMedallion icon="diya" size="sm" />
                                        <h2 id="product-puja-use" className="font-cormorant text-2xl font-semibold text-ds-text">In your pooja</h2>
                                    </div>
                                    <p className="mt-3 text-sm leading-relaxed text-ds-text-muted">{product.pujaUse}</p>
                                </aside>
                            )}
                        </div>
                    </section>
                )}

                {/* Related products */}
                {related.length > 0 && (
                    <section aria-labelledby="product-related" className="mt-14 border-t border-ds-border pt-10 sm:mt-16">
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="ds-eyebrow">Related products</p>
                                <h2 id="product-related" className="mt-2 font-cormorant text-3xl font-semibold text-ds-text">More in {category}</h2>
                            </div>
                            <a href={categoryHref(category)} onClick={(e) => goTo(e, categoryHref(category))} className={`btn-tertiary inline-flex items-center gap-1.5 text-sm ${focusRing}`}>
                                See all in {category}
                                <Icon name="arrow-right" className="h-4 w-4" />
                            </a>
                        </div>
                        <ul className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {related.map((p) => (
                                <li key={p.id} className="flex">
                                    <MartProductCard product={p} onAddToCart={(item) => addToCart(item)} />
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
            {/* End of the product page; the mobile bar hides once this nears the bottom of the screen. */}
            <div ref={endRef} aria-hidden="true" />

            {/* Mobile: add-to-cart bar, just above the bottom navigation, once the main buttons scroll away.
                Rendered into <body> so `fixed` is relative to the screen, not the animated page wrapper. */}
            {createPortal(
            <div
                inert={!showBar || undefined}
                aria-hidden={!showBar || undefined}
                data-mart-mobile-bar
                className={`fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-[29] border-t border-ds-border bg-white/95 shadow-[0_-8px_24px_-16px_rgba(66,43,28,0.35)] backdrop-blur-sm transition-[opacity,transform] duration-200 motion-reduce:transition-none md:hidden ${
                    showBar ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-2 opacity-0'
                }`}
            >
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ds-text">{product.name}</p>
                        <p className="font-cormorant text-xl font-semibold leading-tight text-ds-text">{formatINR(product.price * quantity)}{quantity > 1 && <span className="ml-1 font-sans text-xs font-normal text-ds-text-muted">for {quantity}</span>}</p>
                    </div>
                    <button type="button" onClick={handleAdd} className="btn-primary shrink-0 px-5 py-2.5 text-sm">
                        Add to cart
                    </button>
                </div>
            </div>,
            document.body,
            )}

            <MartCartDrawer t={t} returnFocusRef={cartButtonRef} />
        </div>
    );
};

export default ProductPage;

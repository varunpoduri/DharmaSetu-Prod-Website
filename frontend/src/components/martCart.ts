import { useCallback, useSyncExternalStore } from 'react';
import type { Product } from '../types';
import { useToast } from '../contexts/ToastContext';

/* ------------------------------------------------------------------------ */
/* Dharma Mart cart: one store shared by the catalogue and product pages.    */
/* Kept for the browser session, so it survives moving between pages.      */
/* ------------------------------------------------------------------------ */

export interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    items: CartItem[];
    isOpen: boolean;
}

const STORAGE_KEY = 'dharmasetu_mart_cart';

const load = (): CartItem[] => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.filter((i) => i && typeof i.id !== 'undefined' && i.quantity > 0) : [];
    } catch {
        return [];
    }
};

let state: CartState = { items: typeof window === 'undefined' ? [] : load(), isOpen: false };
const listeners = new Set<() => void>();

const setState = (next: Partial<CartState>) => {
    const itemsChanged = next.items && next.items !== state.items;
    state = { ...state, ...next };
    if (itemsChanged) {
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state.items)); } catch { /* storage full or blocked */ }
    }
    listeners.forEach((l) => l());
};

const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => { listeners.delete(l); };
};
const getSnapshot = () => state;

const add = (product: Product, quantity: number) => {
    const qty = Math.max(1, Math.floor(quantity));
    const existing = state.items.find((i) => i.id === product.id);
    setState({
        items: existing
            ? state.items.map((i) => (i.id === product.id ? { ...i, quantity: i.quantity + qty } : i))
            : [...state.items, { ...product, quantity: qty }],
    });
};

const update = (id: string | number, delta: number) =>
    setState({
        items: state.items
            .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta > 0 ? i.quantity + delta : i.quantity } : i))
            .filter((i) => i.quantity > 0),
    });

const remove = (id: string | number) => setState({ items: state.items.filter((i) => i.id !== id) });
const clear = () => setState({ items: [] });
const open = () => setState({ isOpen: true });
const close = () => setState({ isOpen: false });

export const useMartCart = () => {
    const { items, isOpen } = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const { addToast } = useToast();

    const addToCart = useCallback((product: Product, quantity = 1) => {
        add(product, quantity);
        addToast(quantity > 1 ? `${quantity} × ${product.name} added to cart.` : `${product.name} added to cart.`, 'success');
    }, [addToast]);

    return {
        cart: items,
        cartCount: items.reduce((n, i) => n + i.quantity, 0),
        cartTotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
        isCartOpen: isOpen,
        addToCart,
        updateQuantity: update,
        removeItem: remove,
        clearCart: clear,
        openCart: open,
        closeCart: close,
    };
};

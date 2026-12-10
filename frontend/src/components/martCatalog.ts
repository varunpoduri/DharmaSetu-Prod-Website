import type { Product } from '../types';
import type { SacredIconName } from './sacred';

/* ------------------------------------------------------------------------ */
/* Dharma Mart catalogue helpers (shared by DharmaMart and AIShopper)       */
/* ------------------------------------------------------------------------ */

/** Raw product `type` values (old seed values and admin values) -> one shopper-facing category. */
const CATEGORY_BY_TYPE: Record<string, string> = {
    kit: 'Pooja Kits',
    'pooja kits': 'Pooja Kits',
    'puja kits': 'Pooja Kits',
    'homa kits': 'Homa Kits',
    essential: 'Pooja Samagri',
    'pooja materials': 'Pooja Samagri',
    'pooja samagri': 'Pooja Samagri',
    'dhoop & incense': 'Dhoop & Incense',
    accessory: 'Pooja Utensils',
    'temple needs': 'Pooja Utensils',
    'pooja utensils': 'Pooja Utensils',
    idols: 'Murtis & Art',
    paintings: 'Murtis & Art',
    'murtis & art': 'Murtis & Art',
    eco: 'Eco Offerings',
    'eco offerings': 'Eco Offerings',
    'bio enzymes': 'Eco Offerings',
    'organic produce': 'Pantry',
    'organic snacks': 'Pantry',
    staples: 'Pantry',
    oils: 'Pantry',
    pantry: 'Pantry',
    books: 'Books',
};

/** Display order of the category chips. Unknown categories follow, alphabetically. */
export const CATEGORY_ORDER = ['Pooja Kits', 'Homa Kits', 'Pooja Samagri', 'Dhoop & Incense', 'Pooja Utensils', 'Murtis & Art', 'Eco Offerings', 'Pantry', 'Books'];

export const CATEGORY_ICON: Record<string, SacredIconName> = {
    'Pooja Kits': 'cart-thali',
    'Homa Kits': 'havan',
    'Pooja Samagri': 'pushpa',
    'Dhoop & Incense': 'agni',
    'Pooja Utensils': 'kalash',
    'Murtis & Art': 'temple',
    'Eco Offerings': 'leaf-eco',
    Pantry: 'dhanya',
    Books: 'book-open-ornate',
};

const toTitleCase = (s: string) => s.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());

export const categoryOf = (p: Pick<Product, 'type'>) => {
    const raw = (p.type || '').trim();
    return CATEGORY_BY_TYPE[raw.toLowerCase()] ?? (raw ? toTitleCase(raw) : 'Other');
};

/** Icon for a product without a matching photograph. */
export const iconForProduct = (p: Product): SacredIconName => {
    const n = p.name.toLowerCase();
    if (/ganesha/.test(n)) return 'ganesha';
    if (/krishna|radha/.test(n)) return 'flute';
    if (/griha pravesh/.test(n)) return 'griha';
    if (/flower/.test(n)) return 'pushpa';
    if (/mango/.test(n)) return 'sprout';
    if (/oil/.test(n)) return 'diya';
    if (/kalash/.test(n)) return 'kalash';
    if (/panchapatra/.test(n)) return 'kalash';
    if (/aarti|diya/.test(n)) return 'diya';
    if (/bell/.test(n)) return 'bell';
    if (/sandal|bhasma|vibhuti|kumkum/.test(n)) return 'tilak';
    if (/dhoop|agarbatti|incense/.test(n)) return 'agni';
    if (/mala|rudraksha/.test(n)) return 'mala';
    if (/homa|briquette/.test(n)) return 'havan';
    return CATEGORY_ICON[categoryOf(p)] ?? 'kalash';
};

export const formatINR = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

/* ------------------------------------------------------------------------ */
/* Product pages (/dharma-mart/<slug>)                                       */
/* ------------------------------------------------------------------------ */

/** "Pure A2 Ghee (1L)" -> "pure-a2-ghee-1l". Same rule used to write `slug` into products.json. */
export const slugify = (s: string) =>
    s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
        .replace(/&/g, ' ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** URL slug of a product: the stored `slug`, else one derived from its name, else its id. */
export const productSlug = (p: Pick<Product, 'id' | 'name' | 'slug'>) =>
    p.slug || slugify(p.name) || String(p.id);

/** Public address of a product page. */
export const productHref = (p: Pick<Product, 'id' | 'name' | 'slug'>) => `/dharma-mart/${productSlug(p)}`;

/** Find a product by its page slug (also accepts a bare numeric id from older links). */
export const findProductBySlug = (products: Product[], slug: string) => {
    const s = slug.trim().toLowerCase();
    return products.find((p) => productSlug(p) === s)
        ?? products.find((p) => slugify(p.name) === s)
        ?? (/^\d+$/.test(s) ? products.find((p) => String(p.id) === s) : undefined);
};

/** Distinct photographs for a product, main image first. */
export const productImages = (p: Product): string[] =>
    Array.from(new Set([p.imageUrl, p.image, ...(p.images ?? [])].map((u) => (u || '').trim()).filter(Boolean)));

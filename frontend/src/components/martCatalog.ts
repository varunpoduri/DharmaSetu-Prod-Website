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
/* Old / New content switch                                                  */
/* ------------------------------------------------------------------------ */

/** A product with its pre-redesign values (the `_old` fields in products.json) applied. */
export const withOldContent = (p: Product): Product => ({
    ...p,
    name: p.name_old ?? p.name,
    desc: p.desc_old ?? p.desc,
    type: p.type_old ?? p.type,
    detailedDesc: p.detailedDesc_old ?? p.detailedDesc,
    tag: p.tag_old !== undefined ? p.tag_old : p.tag,
    imageUrl: p.imageUrl_old ?? p.imageUrl,
    image: p.image_old ?? p.image,
});

/** Display label for a raw product `type` (the old filters used the raw values). */
export const rawTypeLabel = (type: string) => (type ? toTitleCase(type.trim()) : 'Other');

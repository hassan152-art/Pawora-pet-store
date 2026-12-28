import type {
  CartTotals,
  PaymentMethod,
  PetCategory,
  Product,
  SortOption,
  SubCategory,
} from '../types/store';

export const ALLOWED_PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Bank / Card Transfer',
  'JazzCash',
  'Easypaisa',
];

export function roundMoney(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatPrice(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return `$${safe.toFixed(2)}`;
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/')) return !trimmed.startsWith('//');
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function calculateCartTotals(
  cart: Record<number, number>,
  products: Product[],
  freeDeliveryThreshold = 50,
  standardDeliveryFee = 4.99
): CartTotals {
  const byId = new Map<number, Product>();
  for (const p of products) {
    byId.set(p.id, p);
  }

  const items: CartTotals['items'] = [];
  let itemCount = 0;
  let subtotal = 0;

  for (const [rawId, rawQty] of Object.entries(cart)) {
    const id = Number(rawId);
    const qty = Math.floor(Number(rawQty));
    if (!Number.isFinite(id) || !(qty > 0)) continue;
    const product = byId.get(id);
    if (!product || !product.active) continue;
    const cappedQty = Math.min(qty, Math.max(0, product.stock));
    if (cappedQty <= 0) continue;
    const lineTotal = roundMoney(product.price * cappedQty);
    items.push({ product, qty: cappedQty, lineTotal });
    itemCount += cappedQty;
    subtotal = roundMoney(subtotal + lineTotal);
  }

  const qualifiesFree = subtotal >= freeDeliveryThreshold || subtotal === 0;
  const deliveryFee = qualifiesFree ? 0 : roundMoney(standardDeliveryFee);
  const total = roundMoney(subtotal + deliveryFee);
  const remainingForFreeDelivery = roundMoney(
    Math.max(0, freeDeliveryThreshold - subtotal)
  );
  const progressPct =
    freeDeliveryThreshold > 0
      ? Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100))
      : 100;

  return {
    items,
    itemCount,
    subtotal,
    deliveryFee,
    total,
    freeDeliveryThreshold,
    remainingForFreeDelivery,
    progressPct,
  };
}

export interface ProductFilterOptions {
  category?: PetCategory | 'all';
  sub?: SubCategory | 'all';
  query?: string;
  sort?: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const { category = 'all', sub = 'all', query = '', sort = 'featured' } = options;
  const q = query.trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (!p.active) return false;
    if (category !== 'all' && p.category !== category) return false;
    if (sub !== 'all' && p.sub !== sub) return false;
    if (q) {
      const hay = `${p.name} ${p.tag} ${p.category} ${p.sub} ${p.description || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price || a.id - b.id);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price || a.id - b.id);
  } else if (sort === 'name-asc') {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  }
  return sorted;
}

export const DELIVERY_HOURS = 48;

/** Largest receipt the server accepts, measured on the base64 data URL. */
export const MAX_RECEIPT_CHARS = 2_000_000;

export function isValidReceipt(dataUrl: string): boolean {
  if (dataUrl.length > MAX_RECEIPT_CHARS) return false;
  // The base64 prefix must match the real file signature, not just the MIME label.
  return /^data:image\/(jpeg;base64,\/9j\/|png;base64,iVBORw0KGgo|webp;base64,UklGR)[A-Za-z0-9+/]+=*$/.test(dataUrl);
}

export interface OrderValidationInput {
  name: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  state: string;
  country: string;
  payment: string;
  receipt: string;
  items: Array<{ id: number; qty: number }>;
}

export function validateOrderInput(input: OrderValidationInput): string | null {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    return 'Your cart is empty.';
  }
  if (!input.name.trim()) return 'Full name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return 'Please enter a valid email address.';
  }
  if (input.phone.replace(/\D/g, '').length < 7) return 'Please enter a valid phone number.';
  if (input.address.trim().length < 5) return 'Please enter your house / street address.';
  if (!input.area.trim()) return 'Area is required.';
  if (!input.city.trim()) return 'City is required.';
  if (!input.state.trim()) return 'State / province is required.';
  if (!input.country.trim()) return 'Country is required.';
  if (!ALLOWED_PAYMENT_METHODS.includes(input.payment as PaymentMethod)) {
    return 'Please select a valid payment method.';
  }
  if (!isValidReceipt(input.receipt)) {
    return 'Please upload a clear picture of your payment slip (JPG, PNG or WEBP).';
  }
  for (const item of input.items) {
    if (!Number.isInteger(item.id) || item.id <= 0) return 'Invalid product in cart.';
    if (!Number.isInteger(item.qty) || item.qty <= 0 || item.qty > 99) {
      return 'Invalid item quantity.';
    }
  }
  return null;
}

export interface ProductValidationInput {
  name: string;
  price: number;
  stock: number;
  category: string;
  sub: string;
  image?: string;
}

export function validateProductInput(input: ProductValidationInput): string | null {
  if (!input.name.trim()) return 'Product name is required.';
  if (!Number.isFinite(input.price) || input.price < 0 || input.price > 99999) {
    return 'Please enter a valid price.';
  }
  if (!Number.isFinite(input.stock) || input.stock < 0 || input.stock > 100000) {
    return 'Please enter a valid stock count.';
  }
  if (input.category !== 'cat' && input.category !== 'dog') {
    return 'Category must be cat or dog.';
  }
  if (!['food', 'care', 'accessories'].includes(input.sub)) {
    return 'Subcategory must be food, care, or accessories.';
  }
  if (input.image && !isValidImageUrl(input.image)) {
    return 'Image URL must start with https://, http://, or /.';
  }
  return null;
}

export function pickFeaturedProducts(products: Product[], perPet = 4): Product[] {
  const result: Product[] = [];
  for (const pet of ['cat', 'dog'] as const) {
    let count = 0;
    for (const p of products) {
      if (p.active && p.category === pet && count < perPet) {
        result.push(p);
        count++;
      }
    }
  }
  return result;
}

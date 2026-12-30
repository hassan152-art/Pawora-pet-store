export type PetCategory = 'cat' | 'dog';
export type SubCategory = 'food' | 'care' | 'accessories';
export type PaymentMethod = 'Bank / Card Transfer' | 'JazzCash' | 'Easypaisa';
export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
export type PayStatus = 'Unpaid' | 'Paid' | 'Rejected';
export type UserRole = 'customer' | 'admin';

export type ProductArtKey =
  | 'salmon-bag'
  | 'kitten-pouches'
  | 'tuna-can'
  | 'cat-treats'
  | 'cat-litter'
  | 'cat-shampoo'
  | 'hairball-gel'
  | 'cat-brush'
  | 'cat-bed'
  | 'feather-wand'
  | 'cat-collar'
  | 'scratch-post'
  | 'dog-food-bag'
  | 'dog-treats'
  | 'puppy-food'
  | 'beef-tray'
  | 'dog-shampoo'
  | 'dental-chews'
  | 'flea-comb'
  | 'paw-balm'
  | 'plush-bone'
  | 'feeding-bowl'
  | 'bandana'
  | 'dog-leash'
  | 'default-paw';

export interface Product {
  id: number;
  name: string;
  category: PetCategory;
  sub: SubCategory;
  tag: string;
  artKey: ProductArtKey;
  image: string;
  price: number;
  stock: number;
  active: number;
  description: string;
  weight?: string;
  rating?: number;
  badge?: string;
}

export interface PublicUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  created?: string;
}

export interface OrderItem {
  productId: number;
  name: string;
  price: number;
  qty: number;
  artKey?: ProductArtKey;
}

export interface Order {
  id: number;
  name: string;
  email: string;
  phone: string;
  address: string;
  area: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  payment: PaymentMethod;
  /** Random key that lets the guest who ordered track this order. */
  token: string;
  receiptId: string;
  /** Currency the customer saw, with the rate locked at order time. */
  currency: string;
  rate: number;
  totalLocal: number;
  approvedAt?: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  pay_status: PayStatus;
  created: string;
  items: OrderItem[];
}

export interface StoreSettings {
  bank: string;
  jazz: string;
  easy: string;
  freeDeliveryThreshold: number;
  deliveryFee: number;
}

export interface StoreConfig {
  methods: PaymentMethod[];
  instructions: Record<string, string>;
  freeDeliveryThreshold: number;
  deliveryFee: number;
}

export interface AdminStats {
  orders: number;
  pending: number;
  confirmed: number;
  delivered: number;
  revenue: number;
  totalVolume: number;
  users: number;
  products: number;
  lowStock: number;
  subscribers: number;
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  created: string;
}

export interface CartTotals {
  items: Array<{ product: Product; qty: number; lineTotal: number }>;
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  freeDeliveryThreshold: number;
  remainingForFreeDelivery: number;
  progressPct: number;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

/** What a guest may see about their own order. */
export type TrackedOrder = Omit<Order, 'token' | 'receiptId'>;

export interface ExchangeRates {
  base: 'USD';
  rates: Record<string, number>;
}

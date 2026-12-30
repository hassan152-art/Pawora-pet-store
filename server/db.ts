import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MongoClient, type Db } from 'mongodb';
import type {
  NewsletterSubscriber,
  Order,
  Product,
  StoreSettings,
  UserRole,
} from '../src/types/store';
import type { SessionRecord } from './auth';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  created: string;
}

export interface DatabaseState {
  nextProductId: number;
  nextUserId: number;
  nextOrderId: number;
  nextSubscriberId: number;
  products: Product[];
  users: UserRecord[];
  orders: Order[];
  settings: StoreSettings;
  newsletter: NewsletterSubscriber[];
  sessions: SessionRecord[];
}

const IS_VERCEL = Boolean(process.env.VERCEL);
const DB_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'pawora-data')
  : path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'pawora-db.json');

const SEED_SETTINGS: StoreSettings = {
  bank: 'HBL · Account Title: Pawora Pet Store · PK00 HABB 0000 0000 0000 00',
  jazz: '0300-0000000 · Account Title: Pawora Pet Store',
  easy: '0345-0000000 · Account Title: Pawora Pet Store',
  freeDeliveryThreshold: 50,
  deliveryFee: 4.99,
};

const SEED_PRODUCTS: Product[] = [
  // Cat Food
  {
    id: 1,
    name: 'Salmon Cat Food 2kg',
    category: 'cat',
    sub: 'food',
    tag: 'Bestseller',
    artKey: 'salmon-bag',
    image: '',
    price: 29.99,
    stock: 42,
    active: 1,
    description: 'Grain-free Atlantic salmon recipe enriched with taurine, omega-3s, and vitamins for a glossy coat and happy purrs.',
    weight: '2 kg',
    rating: 4.9,
    badge: 'Bestseller',
  },
  {
    id: 2,
    name: 'Chicken Kitten Pouches 12pk',
    category: 'cat',
    sub: 'food',
    tag: 'Kittens',
    artKey: 'kitten-pouches',
    image: '',
    price: 18.5,
    stock: 36,
    active: 1,
    description: 'Tender shredded chicken in hydrating gravy, balanced specifically for growing kittens up to 12 months.',
    weight: '12 x 85 g',
    rating: 4.8,
  },
  {
    id: 3,
    name: 'Tuna Gravy Wet Food',
    category: 'cat',
    sub: 'food',
    tag: 'Fresh Pack',
    artKey: 'tuna-can',
    image: '',
    price: 14.99,
    stock: 50,
    active: 1,
    description: 'Wild-caught tuna flakes simmered in a savory broth with no artificial flavors or fillers.',
    weight: '6 x 80 g',
    rating: 4.7,
  },
  {
    id: 4,
    name: 'Crunchy Cat Treats',
    category: 'cat',
    sub: 'food',
    tag: 'Treats',
    artKey: 'cat-treats',
    image: '',
    price: 6.99,
    stock: 64,
    active: 1,
    description: 'Bite-sized crispy pockets with a creamy salmon center — ideal for rewards and training.',
    weight: '150 g',
    rating: 4.9,
    badge: 'Top Rated',
  },
  // Cat Care
  {
    id: 5,
    name: 'Clumping Cat Litter 5kg',
    category: 'cat',
    sub: 'care',
    tag: 'Low Dust',
    artKey: 'cat-litter',
    image: '',
    price: 15.0,
    stock: 28,
    active: 1,
    description: 'Ultra-absorbent bentonite litter that forms tight clumps in seconds and locks away odor naturally.',
    weight: '5 kg',
    rating: 4.7,
  },
  {
    id: 6,
    name: 'Gentle Cat Shampoo',
    category: 'cat',
    sub: 'care',
    tag: 'Aloe Mild',
    artKey: 'cat-shampoo',
    image: '',
    price: 11.5,
    stock: 30,
    active: 1,
    description: 'Tear-free oatmeal and aloe formula crafted for delicate feline skin with a subtle fresh blossom scent.',
    weight: '250 ml',
    rating: 4.8,
  },
  {
    id: 7,
    name: 'Hairball Control Gel',
    category: 'cat',
    sub: 'care',
    tag: 'Vet Formula',
    artKey: 'hairball-gel',
    image: '',
    price: 12.99,
    stock: 22,
    active: 1,
    description: 'Smooth malt-flavored digestive gel that helps safely pass swallowed hair and keeps tummies comfortable.',
    weight: '100 g',
    rating: 4.8,
  },
  {
    id: 8,
    name: 'Cat Grooming Brush',
    category: 'cat',
    sub: 'care',
    tag: 'Soft Bristle',
    artKey: 'cat-brush',
    image: '',
    price: 9.5,
    stock: 40,
    active: 1,
    description: 'Ergonomic slicker brush with rounded tips that gently lifts loose fur while giving a relaxing massage.',
    weight: '140 g',
    rating: 4.9,
  },
  // Cat Accessories
  {
    id: 9,
    name: 'Cozy Cat Bed',
    category: 'cat',
    sub: 'accessories',
    tag: 'Plush',
    artKey: 'cat-bed',
    image: '',
    price: 39.0,
    stock: 16,
    active: 1,
    description: 'Cloud-soft velvet donut lounger with washable cushion and raised bolster for curled-up afternoon naps.',
    weight: '50 cm dia',
    rating: 5.0,
    badge: 'Fan Favorite',
  },
  {
    id: 10,
    name: 'Feather Wand Teaser',
    category: 'cat',
    sub: 'accessories',
    tag: 'Playtime',
    artKey: 'feather-wand',
    image: '',
    price: 7.99,
    stock: 55,
    active: 1,
    description: 'Flexible wand with fluttering natural feathers and a tiny bell to spark healthy pouncing and exercise.',
    weight: '42 cm wand',
    rating: 4.8,
  },
  {
    id: 11,
    name: 'Pink Collar with Bell',
    category: 'cat',
    sub: 'accessories',
    tag: 'Breakaway',
    artKey: 'cat-collar',
    image: '',
    price: 8.5,
    stock: 48,
    active: 1,
    description: 'Lightweight blush nylon collar with quick-release safety buckle, reflective stitch, and dainty brass bell.',
    weight: 'Adjustable',
    rating: 4.9,
  },
  {
    id: 12,
    name: 'Scratching Post',
    category: 'cat',
    sub: 'accessories',
    tag: 'Sisal Rope',
    artKey: 'scratch-post',
    image: '',
    price: 24.0,
    stock: 19,
    active: 1,
    description: 'Sturdy woven sisal scratching tower with a weighted plush base and dangling pom-pom to protect your sofa.',
    weight: '58 cm tall',
    rating: 4.7,
  },
  // Dog Food
  {
    id: 13,
    name: 'Premium Dog Food 3kg',
    category: 'dog',
    sub: 'food',
    tag: 'Bestseller',
    artKey: 'dog-food-bag',
    image: '',
    price: 34.99,
    stock: 38,
    active: 1,
    description: 'High-protein chicken and sweet potato kibble crafted for daily energy, strong joints, and shiny coats.',
    weight: '3 kg',
    rating: 4.9,
    badge: 'Bestseller',
  },
  {
    id: 14,
    name: 'Chicken Dog Treats',
    category: 'dog',
    sub: 'food',
    tag: 'Training',
    artKey: 'dog-treats',
    image: '',
    price: 9.99,
    stock: 60,
    active: 1,
    description: 'Oven-baked real chicken bites sized perfectly for rewarding good sits, stays, and tail wags.',
    weight: '220 g',
    rating: 4.8,
  },
  {
    id: 15,
    name: 'Puppy Starter Food 2kg',
    category: 'dog',
    sub: 'food',
    tag: 'Puppies',
    artKey: 'puppy-food',
    image: '',
    price: 27.5,
    stock: 27,
    active: 1,
    description: 'Small-bite DHA-rich puppy nutrition supporting brain development, immune health, and easy digestion.',
    weight: '2 kg',
    rating: 4.9,
  },
  {
    id: 16,
    name: 'Beef Wet Food Tray Pack',
    category: 'dog',
    sub: 'food',
    tag: 'Protein Rich',
    artKey: 'beef-tray',
    image: '',
    price: 16.0,
    stock: 34,
    active: 1,
    description: 'Hearty slow-cooked beef and garden veggies in easy-peel trays for picky eaters or kibble toppers.',
    weight: '6 x 150 g',
    rating: 4.7,
  },
  // Dog Care
  {
    id: 17,
    name: 'Gentle Dog Shampoo',
    category: 'dog',
    sub: 'care',
    tag: 'Oatmeal',
    artKey: 'dog-shampoo',
    image: '',
    price: 12.5,
    stock: 31,
    active: 1,
    description: 'Soothing colloidal oatmeal wash that calms itchy skin, deodorizes paws, and rinses clean effortlessly.',
    weight: '400 ml',
    rating: 4.8,
  },
  {
    id: 18,
    name: 'Dental Chew Sticks',
    category: 'dog',
    sub: 'care',
    tag: 'Fresh Breath',
    artKey: 'dental-chews',
    image: '',
    price: 10.5,
    stock: 46,
    active: 1,
    description: 'Ridged minty dental chews that scrub away plaque buildup while freshening doggy kisses.',
    weight: '14 sticks',
    rating: 4.8,
  },
  {
    id: 19,
    name: 'Flea Comb & Brush',
    category: 'dog',
    sub: 'care',
    tag: '2-in-1',
    artKey: 'flea-comb',
    image: '',
    price: 9.0,
    stock: 33,
    active: 1,
    description: 'Fine stainless teeth paired with a comfort-grip handle for thorough coat checks and smooth detangling.',
    weight: '160 g',
    rating: 4.6,
  },
  {
    id: 20,
    name: 'Soothing Paw Balm',
    category: 'dog',
    sub: 'care',
    tag: 'Shea Butter',
    artKey: 'paw-balm',
    image: '',
    price: 8.99,
    stock: 29,
    active: 1,
    description: 'Organic beeswax and shea butter balm that protects cracked noses and rough paws year-round.',
    weight: '60 g',
    rating: 4.9,
  },
  // Dog Accessories
  {
    id: 21,
    name: 'Pink Bone Plush Toy',
    category: 'dog',
    sub: 'accessories',
    tag: 'Squeaker',
    artKey: 'plush-bone',
    image: '',
    price: 12.5,
    stock: 44,
    active: 1,
    description: 'Signature Pawora quilted plush bone with reinforced seams and a joyful squeaker inside.',
    weight: '24 cm',
    rating: 4.9,
    badge: 'New',
  },
  {
    id: 22,
    name: 'Purple Feeding Bowl',
    category: 'dog',
    sub: 'accessories',
    tag: 'Non-Slip',
    artKey: 'feeding-bowl',
    image: '',
    price: 14.0,
    stock: 37,
    active: 1,
    description: 'Chip-resistant ceramic bowl in royal Pawora purple with a silicone ring base to keep mealtime neat.',
    weight: '900 ml',
    rating: 4.8,
  },
  {
    id: 23,
    name: 'Paw Print Bandana',
    category: 'dog',
    sub: 'accessories',
    tag: 'Cotton',
    artKey: 'bandana',
    image: '',
    price: 11.0,
    stock: 52,
    active: 1,
    description: 'Breathable brushed cotton triangle bandana featuring our signature paw pattern — snap and strut.',
    weight: 'S–L fit',
    rating: 4.9,
    badge: 'Popular',
  },
  {
    id: 24,
    name: 'Adjustable Dog Leash',
    category: 'dog',
    sub: 'accessories',
    tag: 'Padded',
    artKey: 'dog-leash',
    image: '',
    price: 15.5,
    stock: 41,
    active: 1,
    description: 'Heavy-duty woven leash with neoprene padded handle and 360-degree swivel clasp for comfy walks.',
    weight: '1.8 m',
    rating: 4.8,
  },
];

function createDefaultState(): DatabaseState {
  return {
    nextProductId: 25,
    nextUserId: 1,
    nextOrderId: 1001,
    nextSubscriberId: 1,
    products: SEED_PRODUCTS.map((p) => ({ ...p })),
    users: [],
    orders: [],
    settings: { ...SEED_SETTINGS },
    newsletter: [],
    sessions: [],
  };
}

let cachedDb: DatabaseState | null = null;

// With MONGODB_URI set, the whole store lives in one MongoDB document (receipts
// in their own collection). Without it, a local JSON file is used.
const MONGO_URI = process.env.MONGODB_URI || '';
let mongo: Promise<Db> | null = null;
let version = 0;
let dirty = false;

function mongoDb(): Promise<Db> {
  mongo ??= new MongoClient(MONGO_URI, { serverSelectionTimeoutMS: 6000 })
    .connect()
    .then((client) => client.db(process.env.MONGODB_DB || 'pawora'))
    .catch((err) => {
      mongo = null;
      throw err;
    });
  return mongo;
}

type StateDoc = { _id: string; version: number; state: DatabaseState };

/** Vercel's disk is temporary, so orders are only safe there with MongoDB. */
export function storageIsDurable(): boolean {
  return Boolean(MONGO_URI) || !IS_VERCEL;
}

export async function refreshStore(): Promise<void> {
  if (!MONGO_URI) return;
  const col = (await mongoDb()).collection<StateDoc>('store');
  let doc = await col.findOne({ _id: 'main' });
  if (!doc) {
    await col.updateOne(
      { _id: 'main' },
      { $setOnInsert: { version: 1, state: createDefaultState() } },
      { upsert: true }
    );
    doc = await col.findOne({ _id: 'main' });
  }
  cachedDb = doc!.state;
  version = doc!.version;
  dirty = false;
}

export function hasPendingWrite(): boolean {
  return dirty;
}

/** Writes changes back; fails if another server instance saved in between. */
export async function flushStore(): Promise<void> {
  if (!dirty || !cachedDb) return;
  dirty = false;
  const col = (await mongoDb()).collection<StateDoc>('store');
  const result = await col.updateOne(
    { _id: 'main', version },
    { $set: { state: cachedDb, version: version + 1 } }
  );
  if (result.matchedCount !== 1) throw new Error('Store changed, please retry.');
  version += 1;
}

export async function saveReceipt(dataUrl: string): Promise<string> {
  const id = crypto.randomBytes(16).toString('hex');
  if (MONGO_URI) {
    await (await mongoDb()).collection<{ _id: string; data: string }>('receipts').insertOne({ _id: id, data: dataUrl });
  } else {
    const dir = path.join(DB_DIR, 'receipts');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, id), dataUrl, 'utf8');
  }
  return id;
}

export async function readReceipt(id: string): Promise<string | null> {
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  if (MONGO_URI) {
    const doc = await (await mongoDb()).collection<{ _id: string; data: string }>('receipts').findOne({ _id: id });
    return doc?.data ?? null;
  }
  const file = path.join(DB_DIR, 'receipts', id);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

function ensureDir(): void {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
}

export function loadDb(): DatabaseState {
  if (cachedDb) return cachedDb;
  if (MONGO_URI) throw new Error('Store not loaded yet.');
  ensureDir();
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DatabaseState>;
      const defaults = createDefaultState();
      cachedDb = {
        nextProductId: Number(parsed.nextProductId) || defaults.nextProductId,
        nextUserId: Number(parsed.nextUserId) || defaults.nextUserId,
        nextOrderId: Number(parsed.nextOrderId) || defaults.nextOrderId,
        nextSubscriberId: Number(parsed.nextSubscriberId) || defaults.nextSubscriberId,
        products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : defaults.products,
        users: Array.isArray(parsed.users) ? parsed.users : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        settings: {
          ...defaults.settings,
          ...(parsed.settings || {}),
        },
        newsletter: Array.isArray(parsed.newsletter) ? parsed.newsletter : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      };
      return cachedDb;
    } catch {
      // Recover safely to seed state if file is unreadable
    }
  }
  cachedDb = createDefaultState();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: DatabaseState): void {
  // Prune expired sessions before persisting
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => s.expiresAt > now);
  if (MONGO_URI) {
    cachedDb = db;
    dirty = true;
    return;
  }
  try {
    ensureDir();
    const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    fs.renameSync(tmpFile, DB_FILE);
  } catch (err) {
    // On read-only/serverless environments keep in-memory cache alive without crashing
    console.warn('Could not persist database file:', err instanceof Error ? err.message : err);
  }
}

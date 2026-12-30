import express from 'express';
import {
  clearSessionCookie,
  createSessionToken,
  extractToken,
  hashPassword,
  safeEqualString,
  SESSION_TTL_MS,
  setSessionCookie,
  toPublicUser,
  verifyMutationOrigin,
  verifyPassword,
  type AuthedRequest,
  type SessionRecord,
} from './auth.js';
import {
  flushStore,
  hasPendingWrite,
  loadDb,
  readReceipt,
  refreshStore,
  saveDb,
  saveReceipt,
  storageIsDurable,
} from './db.js';
import { getRates } from './rates.js';
import type {
  AdminStats,
  Order,
  OrderStatus,
  PaymentMethod,
  PayStatus,
  PetCategory,
  Product,
  ProductArtKey,
  SubCategory,
  TrackedOrder,
} from '../src/types/store';
import {
  ALLOWED_PAYMENT_METHODS,
  isValidImageUrl,
  isValidReceipt,
  roundMoney,
  validateOrderInput,
  validateProductInput,
} from '../src/utils/storeLogic.js';

const VALID_ART_KEYS = new Set<ProductArtKey>([
  'salmon-bag',
  'kitten-pouches',
  'tuna-can',
  'cat-treats',
  'cat-litter',
  'cat-shampoo',
  'hairball-gel',
  'cat-brush',
  'cat-bed',
  'feather-wand',
  'cat-collar',
  'scratch-post',
  'dog-food-bag',
  'dog-treats',
  'puppy-food',
  'beef-tray',
  'dog-shampoo',
  'dental-chews',
  'flea-comb',
  'paw-balm',
  'plush-bone',
  'feeding-bowl',
  'bandana',
  'dog-leash',
  'default-paw',
]);

const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'Pending',
  'Confirmed',
  'Shipped',
  'Delivered',
  'Cancelled',
]);
const VALID_PAY_STATUSES = new Set<PayStatus>(['Unpaid', 'Paid', 'Rejected']);

function toTracked({ token: _token, receiptId: _receiptId, ...rest }: Order): TrackedOrder {
  return rest;
}

/** Runs API requests one at a time, each on fresh data, and saves before replying. */
function storeMiddleware(): express.RequestHandler {
  let queue: Promise<void> = Promise.resolve();
  return (_req, res, next) => {
    queue = queue.then(
      () =>
        new Promise<void>((done) => {
          if (res.destroyed) return done();
          res.once('finish', done);
          res.once('close', done);
          refreshStore()
            .then(() => {
              const send = res.json.bind(res);
              res.json = (body) => {
                res.json = send;
                if (!hasPendingWrite()) return send(body);
                flushStore().then(
                  () => send(body),
                  () => {
                    res.status(409);
                    send({ error: 'The store was busy. Please try again.' });
                  }
                );
                return res;
              };
              next();
            })
            .catch((err) => {
              console.error('Database unavailable:', err);
              res.status(503).json({ error: 'Store database is unavailable. Please try again.' });
            });
        })
    );
  };
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD || '';
  if (!password) return null;
  const email = (process.env.ADMIN_EMAIL || 'admin@pawora.com').trim().toLowerCase();
  return { email, password };
}

function getAdminAccount() {
  const db = loadDb();
  return db.users.find((u) => u.role === 'admin') || null;
}

function adminNeedsBootstrap(): boolean {
  // Never let a public visitor claim the admin account on a live deployment.
  if (getEnvAdminCredentials() || process.env.VERCEL) return false;
  return !getAdminAccount();
}

function createSession(
  req: express.Request,
  res: express.Response,
  user: { id: number; role: 'customer' | 'admin'; email: string; name: string }
): string {
  const db = loadDb();
  const token = createSessionToken();
  const now = Date.now();
  const session: SessionRecord = {
    token,
    userId: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
    createdAt: now,
    expiresAt: now + SESSION_TTL_MS,
  };
  db.sessions.push(session);
  saveDb(db);
  setSessionCookie(req, res, token);
  return token;
}

function attachSession(req: AuthedRequest, _res: express.Response, next: express.NextFunction): void {
  const { token } = extractToken(req);
  if (!token) {
    next();
    return;
  }
  const db = loadDb();
  const now = Date.now();
  const found = db.sessions.find((s) => s.expiresAt > now && safeEqualString(s.token, token));
  if (found) {
    req.session = found;
    req.sessionToken = token;
  }
  next();
}

function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction): void {
  if (!req.session) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  next();
}

function requireAdmin(req: AuthedRequest, res: express.Response, next: express.NextFunction): void {
  if (!req.session || req.session.role !== 'admin') {
    res.status(403).json({ error: 'Administrator access required.' });
    return;
  }
  next();
}

function defaultArtForSub(category: PetCategory, sub: SubCategory): ProductArtKey {
  if (category === 'cat') {
    if (sub === 'food') return 'salmon-bag';
    if (sub === 'care') return 'cat-shampoo';
    return 'cat-bed';
  }
  if (sub === 'food') return 'dog-food-bag';
  if (sub === 'care') return 'dog-shampoo';
  return 'plush-bone';
}

export function createApiApp(): express.Express {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '3mb' }));
  app.use(verifyMutationOrigin);

  app.get('/api/rates', async (_req, res) => {
    res.json(await getRates());
  });

  app.use('/api', storeMiddleware());
  app.use(attachSession);

  // Storefront config (public)
  app.get('/api/config', (_req, res) => {
    const db = loadDb();
    res.json({
      // Only methods with account details filled in are offered to customers.
      methods: ALLOWED_PAYMENT_METHODS.filter((m) =>
        ({ 'Bank / Card Transfer': db.settings.bank, JazzCash: db.settings.jazz, Easypaisa: db.settings.easy })[m]
      ),
      instructions: {
        'Bank / Card Transfer': db.settings.bank,
        JazzCash: db.settings.jazz,
        Easypaisa: db.settings.easy,
      },
      freeDeliveryThreshold: db.settings.freeDeliveryThreshold,
      deliveryFee: db.settings.deliveryFee,
    });
  });

  // Current authenticated user
  app.get('/api/me', (req: AuthedRequest, res) => {
    if (!req.session) {
      res.json({ user: null });
      return;
    }
    const db = loadDb();
    const record = db.users.find((u) => u.id === req.session!.userId);
    if (record) {
      res.json({ user: toPublicUser(record) });
      return;
    }
    if (req.session.role === 'admin') {
      res.json({
        user: {
          id: 0,
          name: req.session.name,
          email: req.session.email,
          phone: '',
          role: 'admin',
        },
      });
      return;
    }
    res.json({ user: null });
  });

  // Login (customer or admin)
  app.post('/api/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    const envAdmin = getEnvAdminCredentials();
    if (envAdmin && email === envAdmin.email) {
      if (!safeEqualString(password, envAdmin.password)) {
        res.status(401).json({ error: 'Invalid email or password.' });
        return;
      }
      const token = createSession(req, res, {
        id: 0,
        name: 'Pawora Admin',
        email: envAdmin.email,
        role: 'admin',
      });
      res.json({
        user: {
          id: 0,
          name: 'Pawora Admin',
          email: envAdmin.email,
          phone: '',
          role: 'admin',
        },
        token,
      });
      return;
    }

    const db = loadDb();
    const user = db.users.find((u) => u.email === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = createSession(req, res, user);
    res.json({ user: toPublicUser(user), token });
  });

  // Logout
  app.post('/api/logout', (req: AuthedRequest, res) => {
    if (req.sessionToken) {
      const db = loadDb();
      db.sessions = db.sessions.filter((s) => !safeEqualString(s.token, req.sessionToken!));
      saveDb(db);
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  // Public products catalog
  app.get('/api/products', (req, res) => {
    const db = loadDb();
    const cat = String(req.query.cat || '').trim().toLowerCase();
    const sub = String(req.query.sub || '').trim().toLowerCase();
    const q = String(req.query.q || '').trim().toLowerCase();

    const filtered = db.products.filter((p) => {
      if (!p.active) return false;
      if ((cat === 'cat' || cat === 'dog') && p.category !== cat) return false;
      if (['food', 'care', 'accessories'].includes(sub) && p.sub !== sub) return false;
      if (q) {
        const hay = `${p.name} ${p.tag} ${p.category} ${p.sub} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    res.json(filtered);
  });

  app.get('/api/products/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const db = loadDb();
    const product = db.products.find((p) => p.id === id && p.active);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(product);
  });

  // Newsletter signup
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const db = loadDb();
    if (db.newsletter.some((n) => n.email === email)) {
      res.json({ ok: true, alreadySubscribed: true });
      return;
    }
    db.newsletter.unshift({
      id: db.nextSubscriberId++,
      email,
      created: new Date().toISOString(),
    });
    saveDb(db);
    res.status(201).json({ ok: true });
  });

  // Guest checkout: no account needed, payment slip attached.
  app.post('/api/orders', async (req, res, next) => {
    try {
      const text = (key: string) => String(req.body?.[key] || '').trim();
      const payload = {
        name: text('name'),
        email: text('email').toLowerCase(),
        phone: text('phone'),
        address: text('address'),
        area: text('area'),
        city: text('city'),
        state: text('state'),
        postalCode: text('postalCode'),
        country: text('country'),
        payment: text('payment'),
        receipt: text('receipt'),
        currency: text('currency').toUpperCase() || 'USD',
        items: Array.isArray(req.body?.items)
          ? req.body.items.map((it: { id?: unknown; qty?: unknown }) => ({
              id: Number(it?.id),
              qty: Number(it?.qty),
            }))
          : [],
      };

      if (!storageIsDurable()) {
        res.status(503).json({
          error: 'Online checkout is not switched on yet. Please contact the store to order.',
        });
        return;
      }
      const validationError = validateOrderInput(payload);
      if (validationError) {
        res.status(400).json({ error: validationError });
        return;
      }

      const db = loadDb();
      const consolidated = new Map<number, number>();
      for (const item of payload.items as Array<{ id: number; qty: number }>) {
        consolidated.set(item.id, (consolidated.get(item.id) || 0) + item.qty);
      }

      let subtotal = 0;
      const orderItems: Order['items'] = [];
      for (const [productId, qty] of consolidated.entries()) {
        const product = db.products.find((p) => p.id === productId && p.active);
        if (!product) {
          res.status(400).json({ error: 'One or more products are no longer available.' });
          return;
        }
        if (product.stock < qty) {
          res.status(400).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
          return;
        }
        subtotal = roundMoney(subtotal + product.price * qty);
        orderItems.push({ productId, name: product.name, price: product.price, qty, artKey: product.artKey });
      }

      const deliveryFee =
        subtotal >= db.settings.freeDeliveryThreshold ? 0 : roundMoney(db.settings.deliveryFee);
      const total = roundMoney(subtotal + deliveryFee);
      const { rates } = await getRates();
      if (!rates[payload.currency]) {
        res.status(400).json({ error: 'That currency is unavailable right now. Please choose USD.' });
        return;
      }
      const receiptId = await saveReceipt(payload.receipt);

      for (const [productId, qty] of consolidated.entries()) {
        const product = db.products.find((p) => p.id === productId);
        if (product) product.stock -= qty;
      }

      const order: Order = {
        id: db.nextOrderId++,
        name: payload.name.slice(0, 80),
        email: payload.email.slice(0, 120),
        phone: payload.phone.slice(0, 32),
        address: payload.address.slice(0, 260),
        area: payload.area.slice(0, 80),
        city: payload.city.slice(0, 60),
        state: payload.state.slice(0, 60),
        postalCode: payload.postalCode.slice(0, 20),
        country: payload.country.slice(0, 60),
        payment: payload.payment as PaymentMethod,
        token: createSessionToken(),
        receiptId,
        currency: payload.currency,
        rate: rates[payload.currency],
        totalLocal: roundMoney(total * rates[payload.currency]),
        subtotal,
        deliveryFee,
        total,
        status: 'Pending',
        pay_status: 'Unpaid',
        created: new Date().toISOString(),
        items: orderItems,
      };
      db.orders.unshift(order);
      saveDb(db);

      res.status(201).json({ order: toTracked(order), token: order.token });
    } catch (err) {
      next(err);
    }
  });

  const findTracked = (req: express.Request) => {
    const id = Number(req.params.id);
    const token = String(req.body?.token || '');
    return loadDb().orders.find((o) => o.id === id && o.token && safeEqualString(o.token, token));
  };

  app.post('/api/track/:id', (req, res) => {
    const order = findTracked(req);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json(toTracked(order));
  });

  // Customer sends a new slip after the first one was rejected.
  app.post('/api/track/:id/receipt', async (req, res, next) => {
    try {
      const order = findTracked(req);
      const receipt = String(req.body?.receipt || '');
      if (!order) {
        res.status(404).json({ error: 'Order not found.' });
        return;
      }
      if (order.pay_status !== 'Rejected' || order.status === 'Cancelled') {
        res.status(409).json({ error: 'This order does not need a new slip.' });
        return;
      }
      if (!isValidReceipt(receipt)) {
        res.status(400).json({ error: 'Please upload a JPG, PNG or WEBP picture of the slip.' });
        return;
      }
      order.receiptId = await saveReceipt(receipt);
      order.pay_status = 'Unpaid';
      saveDb(loadDb());
      res.json(toTracked(order));
    } catch (err) {
      next(err);
    }
  });

  // Admin first-run bootstrap status
  app.get('/api/admin/bootstrap-status', (_req, res) => {
    const envAdmin = getEnvAdminCredentials();
    res.json({
      needsSetup: adminNeedsBootstrap(),
      managedByEnv: Boolean(envAdmin),
    });
  });

  // Admin one-time setup / claim
  app.post('/api/admin/bootstrap', (req, res) => {
    if (!adminNeedsBootstrap()) {
      res.status(409).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const name = String(req.body?.name || 'Store Owner').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid admin email address.' });
      return;
    }
    if (password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }

    const db = loadDb();
    if (db.users.some((u) => u.role === 'admin')) {
      res.status(409).json({ error: 'Administrator account is already configured.' });
      return;
    }
    const existing = db.users.find((u) => u.email === email);
    if (existing) {
      res.status(409).json({ error: 'This email is already registered as a customer.' });
      return;
    }

    const adminUser = {
      id: db.nextUserId++,
      name: name.slice(0, 80) || 'Store Owner',
      email,
      phone: '',
      passwordHash: hashPassword(password),
      role: 'admin' as const,
      created: new Date().toISOString(),
    };
    db.users.push(adminUser);
    saveDb(db);

    const token = createSession(req, res, adminUser);
    res.status(201).json({ user: toPublicUser(adminUser), token });
  });

  // Admin stats overview
  app.get('/api/admin/stats', requireAdmin, (_req, res) => {
    const db = loadDb();
    const activeOrders = db.orders.filter((o) => o.status !== 'Cancelled');
    const paidOrders = db.orders.filter((o) => o.pay_status === 'Paid' && o.status !== 'Cancelled');
    const stats: AdminStats = {
      orders: db.orders.length,
      pending: db.orders.filter((o) => o.status === 'Pending').length,
      confirmed: db.orders.filter((o) => o.status === 'Confirmed').length,
      delivered: db.orders.filter((o) => o.status === 'Delivered').length,
      revenue: roundMoney(paidOrders.reduce((sum, o) => sum + o.total, 0)),
      totalVolume: roundMoney(activeOrders.reduce((sum, o) => sum + o.total, 0)),
      users: new Set(db.orders.map((o) => o.email)).size,
      products: db.products.length,
      lowStock: db.products.filter((p) => p.active && p.stock <= 10).length,
      subscribers: db.newsletter.length,
    };
    res.json(stats);
  });

  // Admin products CRUD
  app.get('/api/admin/products', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json(db.products);
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const rawId = req.body?.id ? Number(req.body.id) : null;
    const category = String(req.body?.category || '').trim().toLowerCase() as PetCategory;
    const sub = String(req.body?.sub || '').trim().toLowerCase() as SubCategory;
    const name = String(req.body?.name || '').trim();
    const tag = String(req.body?.tag || '').trim();
    const price = Number(req.body?.price);
    const stock = Math.floor(Number(req.body?.stock));
    const image = String(req.body?.image || '').trim();
    const description = String(req.body?.description || '').trim();
    const weight = String(req.body?.weight || '').trim();
    const badge = String(req.body?.badge || '').trim();
    const rawArtKey = String(req.body?.artKey || '').trim() as ProductArtKey;
    const active = req.body?.active === undefined ? 1 : req.body.active ? 1 : 0;

    const validationError = validateProductInput({
      name,
      price,
      stock,
      category,
      sub,
      image,
    });
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }
    if (!isValidImageUrl(image)) {
      res.status(400).json({ error: 'Invalid image URL.' });
      return;
    }

    const artKey = VALID_ART_KEYS.has(rawArtKey) ? rawArtKey : defaultArtForSub(category, sub);
    const db = loadDb();

    if (rawId && Number.isInteger(rawId)) {
      const idx = db.products.findIndex((p) => p.id === rawId);
      if (idx === -1) {
        res.status(404).json({ error: 'Product not found.' });
        return;
      }
      const existing = db.products[idx];
      const updated: Product = {
        ...existing,
        name: name.slice(0, 120),
        category,
        sub,
        tag: (tag || 'Featured').slice(0, 40),
        artKey,
        image,
        price: roundMoney(price),
        stock,
        active,
        description: description.slice(0, 600),
        weight: weight ? weight.slice(0, 40) : existing.weight,
        badge: badge ? badge.slice(0, 30) : undefined,
      };
      db.products[idx] = updated;
      saveDb(db);
      res.json(updated);
      return;
    }

    const created: Product = {
      id: db.nextProductId++,
      name: name.slice(0, 120),
      category,
      sub,
      tag: (tag || 'New').slice(0, 40),
      artKey,
      image,
      price: roundMoney(price),
      stock,
      active,
      description: description.slice(0, 600) || 'Curated with love for happy, healthy pets.',
      weight: weight ? weight.slice(0, 40) : undefined,
      rating: 4.9,
      badge: badge ? badge.slice(0, 30) : 'New',
    };
    db.products.unshift(created);
    saveDb(db);
    res.status(201).json(created);
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const db = loadDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    saveDb(db);
    res.json({ ok: true });
  });

  // Admin orders management
  app.get('/api/admin/orders', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json(db.orders);
  });

  const handleUpdateOrder = (req: express.Request, res: express.Response) => {
    const id = Number(req.params.id);
    const db = loadDb();
    const order = db.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const nextStatus = req.body?.status as OrderStatus | undefined;
    const nextPay = req.body?.pay_status as PayStatus | undefined;
    if (nextStatus !== undefined && !VALID_ORDER_STATUSES.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    if (nextPay !== undefined && !VALID_PAY_STATUSES.has(nextPay)) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }
    if (nextStatus !== undefined) {
      // Cancelling returns stock to the shelf; un-cancelling takes it again.
      const direction =
        nextStatus === 'Cancelled' && order.status !== 'Cancelled' ? 1
        : nextStatus !== 'Cancelled' && order.status === 'Cancelled' ? -1
        : 0;
      for (const item of direction ? order.items : []) {
        const product = db.products.find((p) => p.id === item.productId);
        if (product) product.stock = Math.max(0, product.stock + direction * item.qty);
      }
      order.status = nextStatus;
    }
    if (nextPay !== undefined) {
      order.pay_status = nextPay;
      if (nextPay === 'Paid') {
        order.approvedAt ??= new Date().toISOString();
        if (order.status === 'Pending') order.status = 'Confirmed';
      } else {
        delete order.approvedAt;
      }
    }
    saveDb(db);
    res.json(order);
  };

  app.get('/api/admin/orders/:id/receipt', requireAdmin, async (req, res, next) => {
    try {
      const order = loadDb().orders.find((o) => o.id === Number(req.params.id));
      const receipt = order ? await readReceipt(order.receiptId) : null;
      if (!receipt) {
        res.status(404).json({ error: 'No payment slip found for this order.' });
        return;
      }
      res.json({ receipt });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/orders/:id', requireAdmin, handleUpdateOrder);
  app.post('/api/admin/orders/:id', requireAdmin, handleUpdateOrder);

  // Admin customers & subscribers
  app.get('/api/admin/users', requireAdmin, (_req, res) => {
    const db = loadDb();
    // Guests have no accounts, so customers are the unique emails on orders.
    const byEmail = new Map(
      db.orders.map((o) => [o.email, { id: o.id, name: o.name, email: o.email, phone: o.phone, role: 'customer', created: o.created }])
    );
    res.json([...byEmail.values()]);
  });

  app.get('/api/admin/newsletter', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json(db.newsletter);
  });

  // Admin settings
  app.get('/api/admin/settings', requireAdmin, (_req, res) => {
    const db = loadDb();
    res.json(db.settings);
  });

  app.post('/api/admin/settings', requireAdmin, (req, res) => {
    const db = loadDb();
    const bank = String(req.body?.bank ?? db.settings.bank).trim().slice(0, 300);
    const jazz = String(req.body?.jazz ?? db.settings.jazz).trim().slice(0, 300);
    const easy = String(req.body?.easy ?? db.settings.easy).trim().slice(0, 300);
    const freeDeliveryThreshold = Number(
      req.body?.freeDeliveryThreshold ?? db.settings.freeDeliveryThreshold
    );
    const deliveryFee = Number(req.body?.deliveryFee ?? db.settings.deliveryFee);

    if (!Number.isFinite(freeDeliveryThreshold) || freeDeliveryThreshold < 0) {
      res.status(400).json({ error: 'Invalid free delivery threshold.' });
      return;
    }
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
      res.status(400).json({ error: 'Invalid delivery fee.' });
      return;
    }

    db.settings = {
      bank,
      jazz,
      easy,
      freeDeliveryThreshold: roundMoney(freeDeliveryThreshold),
      deliveryFee: roundMoney(deliveryFee),
    };
    saveDb(db);
    res.json(db.settings);
  });

  // Unknown API route fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return app;
}

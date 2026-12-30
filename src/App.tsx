import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { ArrowRight, ArrowUp, CheckCircle2 } from 'lucide-react';
import { api } from './api/client';
import { AboutPage } from './components/AboutPage';
import { AccountModal } from './components/AccountModal';
import { AdminDashboard } from './components/AdminDashboard';
import { AuthModal } from './components/AuthModal';
import { BrandHeader } from './components/BrandHeader';
import { CareGuidePage } from './components/CareGuidePage';
import { CartDrawer } from './components/CartDrawer';
import { CatalogSection } from './components/CatalogSection';
import { CheckoutModal } from './components/CheckoutModal';
import { ContactPage } from './components/ContactPage';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import {
  BundlesShowcase,
  CareGuideTeaser,
  ShopByNeedSection,
  StatsAndStepsSection,
} from './components/HomeExtras';
import { PageTransition, Reveal } from './components/MotionPrimitives';
import { PetCategories } from './components/PetCategories';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { StoryAndReviews } from './components/StoryAndReviews';
import type {
  PetCategory,
  Product,
  PublicUser,
  StoreConfig,
  SubCategory,
} from './types/store';
import {
  ALLOWED_PAYMENT_METHODS,
  calculateCartTotals,
  pickFeaturedProducts,
} from './utils/storeLogic';

const CART_STORAGE_KEY = 'pawora_cart_v2';

const DEFAULT_CONFIG: StoreConfig = {
  methods: [...ALLOWED_PAYMENT_METHODS],
  instructions: {},
  freeDeliveryThreshold: 50,
  deliveryFee: 4.99,
};

function readInitialCart(): Record<number, number> {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Record<number, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      const qty = Math.floor(Number(v));
      if (Number.isInteger(id) && id > 0 && qty > 0) out[id] = qty;
    }
    return out;
  } catch {
    return {};
  }
}

interface ParsedRoute {
  view: 'home' | 'catalog' | 'about' | 'care-guide' | 'contact' | 'admin';
  pet: PetCategory | 'all';
  sub: SubCategory | 'all';
}

function parseRoute(hash: string): ParsedRoute {
  const clean = hash.replace(/^#\/?/, '').toLowerCase();
  if (clean === 'admin') return { view: 'admin', pet: 'all', sub: 'all' };
  if (clean === 'about') return { view: 'about', pet: 'all', sub: 'all' };
  if (clean === 'care-guide' || clean === 'guides' || clean === 'blog') {
    return { view: 'care-guide', pet: 'all', sub: 'all' };
  }
  if (clean === 'contact' || clean === 'faq') {
    return { view: 'contact', pet: 'all', sub: 'all' };
  }

  const parts = clean.split('/').filter(Boolean);
  if (parts[0] === 'shop') {
    const petPart: PetCategory | 'all' =
      parts[1] === 'cat' || parts[1] === 'cats'
        ? 'cat'
        : parts[1] === 'dog' || parts[1] === 'dogs'
        ? 'dog'
        : 'all';
    const sub: SubCategory | 'all' = ['food', 'care', 'accessories'].includes(parts[2])
      ? (parts[2] as SubCategory)
      : 'all';
    return { view: 'catalog', pet: petPart, sub };
  }
  if (parts[0] === 'cats' || parts[0] === 'cat') {
    const sub: SubCategory | 'all' = ['food', 'care', 'accessories'].includes(parts[1])
      ? (parts[1] as SubCategory)
      : 'all';
    return { view: 'catalog', pet: 'cat', sub };
  }
  if (parts[0] === 'dogs' || parts[0] === 'dog') {
    const sub: SubCategory | 'all' = ['food', 'care', 'accessories'].includes(parts[1])
      ? (parts[1] as SubCategory)
      : 'all';
    return { view: 'catalog', pet: 'dog', sub };
  }
  return { view: 'home', pet: 'all', sub: 'all' };
}

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash || '#/');
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [config, setConfig] = useState<StoreConfig>(DEFAULT_CONFIG);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [cart, setCart] = useState<Record<number, number>>(() => readInitialCart());
  const [featuredTab, setFeaturedTab] = useState<'all' | 'cat' | 'dog'>('all');
  const [showBackTop, setShowBackTop] = useState(false);

  // Modals & drawers
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const route = useMemo(() => parseRoute(hash), [hash]);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const fetchStorefrontData = useCallback(async () => {
    try {
      const [prods, cfg] = await Promise.all([api.getProducts(), api.getConfig()]);
      setProducts(prods);
      setConfig(cfg);
    } catch {
      showToast('Could not connect to store backend.');
    } finally {
      setLoadingProducts(false);
    }
  }, [showToast]);

  useEffect(() => {
    void fetchStorefrontData();
    api
      .getMe()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, [fetchStorefrontData]);

  useEffect(() => {
    const onHashChange = () => setHash(window.location.hash || '#/');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close topmost modal or drawer on Escape key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (quickView) setQuickView(null);
      else if (checkoutOpen) setCheckoutOpen(false);
      else if (accountOpen) setAccountOpen(false);
      else if (authOpen) {
        setAuthOpen(false);
        setPendingCheckout(false);
      } else if (cartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickView, checkoutOpen, accountOpen, authOpen, cartOpen]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  }, [cart]);

  const navigate = useCallback((target: string) => {
    const normalized = target.startsWith('#/') || target === '#admin' ? target : `#/${target.replace(/^#/, '')}`;
    window.location.hash = normalized;
    setHash(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const cartTotals = useMemo(
    () =>
      calculateCartTotals(
        cart,
        products,
        config.freeDeliveryThreshold,
        config.deliveryFee
      ),
    [cart, products, config.freeDeliveryThreshold, config.deliveryFee]
  );

  const featuredProducts = useMemo(() => {
    const allFeatured = pickFeaturedProducts(products, 4);
    if (featuredTab === 'all') return allFeatured;
    return allFeatured.filter((p) => p.category === featuredTab);
  }, [products, featuredTab]);

  const catCount = useMemo(
    () => products.filter((p) => p.active && p.category === 'cat').length,
    [products]
  );
  const dogCount = useMemo(
    () => products.filter((p) => p.active && p.category === 'dog').length,
    [products]
  );

  const handleAddToCart = useCallback(
    (product: Product, qty = 1) => {
      if (product.stock <= 0) return;
      setCart((prev) => {
        const nextQty = Math.min(product.stock, (prev[product.id] || 0) + qty);
        return { ...prev, [product.id]: nextQty };
      });
      showToast(`Added ${product.name} to cart`);
    },
    [showToast]
  );

  const handleAddBundle = useCallback(
    (items: Product[]) => {
      let added = 0;
      setCart((prev) => {
        const next = { ...prev };
        for (const p of items) {
          if (p.stock > 0) {
            next[p.id] = Math.min(p.stock, (next[p.id] || 0) + 1);
            added++;
          }
        }
        return next;
      });
      if (added > 0) {
        showToast(`Added ${added} starter kit items to cart!`);
        setCartOpen(true);
      }
    },
    [showToast]
  );

  const handleUpdateQty = useCallback(
    (productId: number, delta: number) => {
      const product = products.find((p) => p.id === productId);
      setCart((prev) => {
        const current = prev[productId] || 0;
        const maxStock = product ? product.stock : 99;
        const next = Math.min(maxStock, current + delta);
        if (next <= 0) {
          const copy = { ...prev };
          delete copy[productId];
          return copy;
        }
        return { ...prev, [productId]: next };
      });
    },
    [products]
  );

  const handleRemoveItem = useCallback((productId: number) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  }, []);

  const handleStartCheckout = () => {
    setCartOpen(false);
    if (!user) {
      setPendingCheckout(true);
      setAuthOpen(true);
      return;
    }
    setCheckoutOpen(true);
  };

  const handleAuthSuccess = (signedInUser: PublicUser) => {
    setUser(signedInUser);
    setAuthOpen(false);
    showToast(`Welcome, ${signedInUser.name.split(' ')[0]}!`);
    if (pendingCheckout && cartTotals.itemCount > 0) {
      setPendingCheckout(false);
      setCheckoutOpen(true);
    }
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
    setAccountOpen(false);
    showToast('Signed out.');
  };

  if (route.view === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard
          user={user}
          onUserChange={setUser}
          onExit={() => navigate('#/')}
          onDataChanged={() => void fetchStorefrontData()}
          onNotify={showToast}
        />
        <Toast toast={toast} />
      </MotionConfig>
    );
  }

  const catalogRouteKey = `${route.view}-${route.pet}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#FDF9F5] text-[#211528]">
        <BrandHeader
          route={hash}
          cartCount={cartTotals.itemCount}
          user={user}
          freeDeliveryThreshold={config.freeDeliveryThreshold}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
          onOpenAuth={() => {
            setPendingCheckout(false);
            setAuthOpen(true);
          }}
          onOpenAccount={() => setAccountOpen(true)}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {route.view === 'home' ? (
              <PageTransition pageKey="home">
                <HeroSection
                  freeDeliveryThreshold={config.freeDeliveryThreshold}
                  onNavigate={navigate}
                />

                <PetCategories
                  catCount={catCount}
                  dogCount={dogCount}
                  onNavigate={navigate}
                />

                <ShopByNeedSection onNavigate={navigate} />

                {/* Featured Picks Grid with animated filter tabs */}
                <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
                  <Reveal className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                      <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
                        Popular Picks
                      </p>
                      <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
                        Pet-parent{' '}
                        <span className="font-accent font-semibold italic text-[#4C2A6E]">
                          favorites
                        </span>
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <div className="inline-flex rounded-full bg-white p-1 shadow-xs ring-1 ring-[#EDE2DA]">
                        {(
                          [
                            { id: 'all', label: 'All' },
                            { id: 'cat', label: 'Cats' },
                            { id: 'dog', label: 'Dogs' },
                          ] as const
                        ).map((t) => {
                          const active = featuredTab === t.id;
                          return (
                            <button
                              key={t.id}
                              type="button"
                              onClick={() => setFeaturedTab(t.id)}
                              className={`relative rounded-full px-4 py-1.5 font-playful text-xs font-semibold transition ${
                                active ? 'text-white' : 'text-[#5F4F6A] hover:text-[#211528]'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="featured-tab-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                                  className="absolute inset-0 rounded-full bg-[#4C2A6E]"
                                />
                              )}
                              <span className="relative z-10">{t.label}</span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => navigate('#/shop')}
                        className="inline-flex items-center gap-1 text-sm font-bold text-[#4C2A6E] transition hover:text-[#C94D71]"
                      >
                        View all
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </Reveal>

                  {loadingProducts ? (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {[1, 2, 3, 4].map((n) => (
                        <div
                          key={n}
                          className="h-[340px] animate-pulse rounded-[22px] border border-[#EFE2E8] bg-white"
                        />
                      ))}
                    </div>
                  ) : (
                    <motion.div
                      key={featuredTab}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35 }}
                      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
                    >
                      {featuredProducts.map((product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                          onAdd={(p) => handleAddToCart(p, 1)}
                          onQuickView={setQuickView}
                        />
                      ))}
                    </motion.div>
                  )}
                </section>

                <BundlesShowcase
                  products={products}
                  onAddBundle={handleAddBundle}
                  onNavigate={navigate}
                />

                <StatsAndStepsSection onNavigate={navigate} />

                <CareGuideTeaser onNavigate={navigate} />

                <StoryAndReviews onNavigate={navigate} />
              </PageTransition>
            ) : route.view === 'about' ? (
              <PageTransition pageKey="about">
                <AboutPage onNavigate={navigate} />
              </PageTransition>
            ) : route.view === 'care-guide' ? (
              <PageTransition pageKey="care-guide">
                <CareGuidePage onNavigate={navigate} />
              </PageTransition>
            ) : route.view === 'contact' ? (
              <PageTransition pageKey="contact">
                <ContactPage
                  freeDeliveryThreshold={config.freeDeliveryThreshold}
                  deliveryFee={config.deliveryFee}
                  onNavigate={navigate}
                  onNotify={showToast}
                />
              </PageTransition>
            ) : (
              <PageTransition pageKey={catalogRouteKey}>
                <CatalogSection
                  products={products}
                  loading={loadingProducts}
                  pet={route.pet}
                  activeSub={route.sub}
                  onChangePet={(p) =>
                    navigate(p === 'all' ? '#/shop' : `#/${p}s`)
                  }
                  onChangeSub={(sub) => {
                    if (route.pet === 'all') {
                      navigate(sub === 'all' ? '#/shop' : `#/shop/all/${sub}`);
                    } else {
                      navigate(sub === 'all' ? `#/${route.pet}s` : `#/${route.pet}s/${sub}`);
                    }
                  }}
                  onBackHome={() => navigate('#/')}
                  onAdd={(p) => handleAddToCart(p, 1)}
                  onQuickView={setQuickView}
                />
              </PageTransition>
            )}
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} onOpenAdmin={() => navigate('#admin')} />

        {/* Back to Top button */}
        <AnimatePresence>
          {showBackTop && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.7, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: 12 }}
              whileHover={{ scale: 1.08, y: -2 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#4C2A6E] text-white shadow-lg ring-2 ring-white/80 transition hover:bg-[#371C53] sm:right-5"
            >
              <ArrowUp className="h-5 w-5" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Interactive Drawers & Modals */}
        <CartDrawer
          open={cartOpen}
          totals={cartTotals}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemove={handleRemoveItem}
          onCheckout={handleStartCheckout}
        />

        <ProductModal
          product={quickView}
          onClose={() => setQuickView(null)}
          onAddQty={handleAddToCart}
        />

        <AuthModal
          open={authOpen}
          onClose={() => {
            setAuthOpen(false);
            setPendingCheckout(false);
          }}
          onSuccess={handleAuthSuccess}
        />

        <AccountModal
          open={accountOpen}
          user={user}
          onClose={() => setAccountOpen(false)}
          onLogout={() => void handleLogout()}
          onOpenAdmin={() => navigate('#admin')}
        />

        <CheckoutModal
          open={checkoutOpen}
          user={user}
          totals={cartTotals}
          config={config}
          onClose={() => setCheckoutOpen(false)}
          onOrderPlaced={(order) => {
            setCart({});
            void fetchStorefrontData();
            showToast(`Order #${order.id} placed!`);
          }}
        />

        <Toast toast={toast} />
      </div>
    </MotionConfig>
  );
}

function Toast({ toast }: { toast: string | null }) {
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full bg-[#211528] px-4 py-3 text-center text-xs font-semibold text-white shadow-xl sm:px-5 sm:text-sm"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F6C453]" />
          <span className="truncate">{toast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

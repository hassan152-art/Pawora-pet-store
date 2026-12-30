import { useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { Menu, ShoppingBag, Sparkles, User, X } from 'lucide-react';
import type { PublicUser } from '../types/store';
import { formatPrice } from '../utils/storeLogic';

interface BrandHeaderProps {
  route: string;
  cartCount: number;
  user: PublicUser | null;
  freeDeliveryThreshold: number;
  onNavigate: (hash: string) => void;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onOpenAccount: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', hash: '#/' },
  { label: 'Shop', hash: '#/shop' },
  { label: 'Cats', hash: '#/cats' },
  { label: 'Dogs', hash: '#/dogs' },
  { label: 'Guides', hash: '#/care-guide' },
  { label: 'About', hash: '#/about' },
  { label: 'Contact', hash: '#/contact' },
];

export function BrandHeader({
  route,
  cartCount,
  user,
  freeDeliveryThreshold,
  onNavigate,
  onOpenCart,
  onOpenAuth,
  onOpenAccount,
}: BrandHeaderProps) {
  const [promoOpen, setPromoOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 30, restDelta: 0.001 });

  const isNavActive = (hash: string) => {
    const clean = route.replace(/^#\/?/, '').toLowerCase();
    if (hash === '#/') return clean === '';
    if (hash === '#/shop') return clean.startsWith('shop');
    if (hash === '#/cats') return clean.startsWith('cats') || clean === 'cat';
    if (hash === '#/dogs') return clean.startsWith('dogs') || clean === 'dog';
    if (hash === '#/care-guide') return clean.startsWith('care-guide');
    if (hash === '#/about') return clean.startsWith('about');
    if (hash === '#/contact') return clean.startsWith('contact');
    return false;
  };

  const handleLink = (hash: string) => {
    setMobileOpen(false);
    onNavigate(hash);
  };

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Slim velvet-plum promo bar */}
      <AnimatePresence initial={false}>
        {promoOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden bg-[#371C53] text-[#FDF9F5]"
          >
            <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-3 py-1.5 text-center text-[11px] font-medium tracking-wide sm:gap-3 sm:px-4 sm:text-[13px]">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#F6C453]" />
              <p className="min-w-0 truncate">
                Free delivery over{' '}
                <span className="font-bold text-[#F6C453] tabular-nums">
                  {formatPrice(freeDeliveryThreshold)}
                </span>
                <span className="hidden sm:inline"> · COD, Bank Transfer, JazzCash &amp; Easypaisa</span>
              </p>
              <button
                type="button"
                onClick={() => setPromoOpen(false)}
                aria-label="Dismiss announcement"
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-white/75 transition hover:bg-white/15 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main 3-zone header */}
      <div className="relative border-b border-[#EDE2DA] bg-[#FDF9F5]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-4 sm:px-6 lg:px-8">
          {/* Zone 1: Brand mark */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => handleLink('#/')}
            className="flex shrink-0 items-center gap-2 rounded-xl text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4C2A6E] focus-visible:ring-offset-2"
            aria-label="Pawora Home"
          >
            <img
              src="/images/pawora-logo.jpg"
              alt="Pawora"
              className="h-9 w-auto rounded-xl object-contain shadow-sm ring-1 ring-[#EDE2DA] sm:h-12"
            />
          </motion.button>

          {/* Zone 2: Primary navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.hash);
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLink(item.hash)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-3.5 py-2 font-playful text-[14px] font-medium transition ${
                    active
                      ? 'text-[#4C2A6E]'
                      : 'text-[#5A4965] hover:bg-[#F2ECF8] hover:text-[#4C2A6E]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-3 bottom-1 h-[2.5px] rounded-full bg-[#E86F8F]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Account & Cart */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={user ? onOpenAccount : onOpenAuth}
              aria-label={user ? 'My account' : 'Sign in'}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#E2D4CB] bg-white px-2.5 text-sm font-semibold text-[#211528] shadow-xs transition hover:border-[#4C2A6E]/35 hover:bg-[#F2ECF8] sm:h-10 sm:gap-2 sm:px-3.5"
            >
              <User className="h-4 w-4 text-[#4C2A6E]" />
              <span className="hidden sm:inline">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -1, scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenCart}
              aria-label={`Open cart, ${cartCount} items`}
              className="cta-shine inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#4C2A6E] px-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#371C53] sm:h-10 sm:gap-2 sm:px-4"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Cart</span>
              <motion.span
                key={cartCount}
                initial={{ scale: 0.5, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#E86F8F] px-1.5 text-[11px] font-bold text-white tabular-nums"
              >
                {cartCount}
              </motion.span>
            </motion.button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E2D4CB] bg-white text-[#211528] transition hover:bg-[#F2ECF8] sm:h-10 sm:w-10 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Sleek scroll progress line */}
        <motion.div
          style={{ scaleX }}
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[2.5px] origin-left bg-gradient-to-r from-[#4C2A6E] via-[#E86F8F] to-[#F6C453]"
        />

        {/* Mobile menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              aria-label="Mobile"
              className="overflow-hidden border-t border-[#EDE2DA] bg-[#FDF9F5] lg:hidden"
            >
              <div className="flex flex-col gap-1 px-4 py-3 pb-4">
                <div className="grid grid-cols-2 gap-1.5">
                  {NAV_ITEMS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleLink(item.hash)}
                      className={`w-full rounded-xl px-4 py-3 text-left font-playful text-sm font-semibold transition ${
                        isNavActive(item.hash)
                          ? 'bg-[#4C2A6E] text-white shadow-xs'
                          : 'bg-white text-[#211528] ring-1 ring-[#EDE2DA] hover:bg-[#F2ECF8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="mt-2.5 flex items-center gap-2 border-t border-[#EDE2DA] pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      if (user) onOpenAccount();
                      else onOpenAuth();
                    }}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-[#E2D4CB] bg-white px-4 text-sm font-bold text-[#211528]"
                  >
                    <User className="h-4 w-4 text-[#4C2A6E]" />
                    {user ? user.name.split(' ')[0] : 'Sign In / Join'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenCart();
                    }}
                    className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#4C2A6E] px-4 text-sm font-bold text-white"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Cart ({cartCount})
                  </button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

import { CurrencySelect, useCurrency } from '../utils/currency';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';
import type { CartTotals } from '../types/store';
import { resolveProductPhoto } from '../utils/productImages';
import { isValidImageUrl } from '../utils/storeLogic';
import { PawMark, ProductArt } from './ProductArt';

interface CartDrawerProps {
  open: boolean;
  totals: CartTotals;
  onClose: () => void;
  onUpdateQty: (productId: number, delta: number) => void;
  onRemove: (productId: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  totals,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  const { money } = useCurrency();
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.button
            type="button"
            aria-label="Close cart backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#261F2E]/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EFE2E8] px-4 py-3.5 sm:px-6 sm:py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#7856A6]" />
                <h2 className="font-display text-xl font-bold text-[#261F2E]">Your Cart</h2>
                <span className="rounded-full bg-[#EEE7F7] px-2 py-0.5 text-xs font-bold text-[#5E3E8C] tabular-nums">
                  {totals.itemCount}
                </span>
              </div>
              <CurrencySelect className="ml-auto mr-2 rounded-full border border-[#E2D4CB] px-3 py-2" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#685D75] transition hover:bg-[#FAF2F6] hover:text-[#261F2E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free delivery progress */}
            <div className="border-b border-[#F4EAF0] bg-[#FFF8FA] px-6 py-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#4F445C]">
                <Truck className="h-4 w-4 shrink-0 text-[#7856A6]" />
                {totals.remainingForFreeDelivery === 0 && totals.subtotal > 0 ? (
                  <span className="text-[#267A52]">You unlocked free doorstep delivery!</span>
                ) : (
                  <span>
                    Add{' '}
                    <span className="font-bold text-[#7856A6] tabular-nums">
                      {money(totals.remainingForFreeDelivery)}
                    </span>{' '}
                    more for free delivery
                  </span>
                )}
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#EFE2E8]">
                <motion.div
                  initial={false}
                  animate={{ width: `${totals.progressPct}%` }}
                  transition={{ duration: 0.35 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#F6A6B5] to-[#7856A6]"
                />
              </div>
            </div>

            {/* Cart items */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
              {totals.items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FCE4EA]">
                    <PawMark className="h-8 w-8 text-[#EC8299]" />
                  </span>
                  <p className="mt-4 font-display text-xl font-bold text-[#261F2E]">
                    Your cart is empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-[#685D75]">
                    Add tasty treats, gentle care, or cozy toys to spoil your pet today.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-5 rounded-full bg-[#7856A6] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#5E3E8C]"
                  >
                    Continue shopping
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  {totals.items.map(({ product, qty, lineTotal }) => {
                    const photo = resolveProductPhoto(product.image, product.artKey);
                    return (
                    <li
                      key={product.id}
                      className="flex gap-3.5 rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-3"
                    >
                      <div
                        className={`flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl ${
                          product.category === 'cat' ? 'bg-[#FDF0F3]' : 'bg-[#F3EDF8]'
                        }`}
                      >
                        {photo && isValidImageUrl(photo) ? (
                          <img
                            src={photo}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <ProductArt artKey={product.artKey} className="h-full w-full p-1.5" />
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="truncate font-display text-sm font-bold text-[#261F2E]">
                            {product.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemove(product.id)}
                            aria-label={`Remove ${product.name}`}
                            className="rounded-lg p-1 text-[#988BA7] transition hover:bg-[#FCE4EA] hover:text-[#C2415E]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <p className="text-xs font-medium text-[#7C708B] tabular-nums">
                          {money(product.price)} each
                        </p>

                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center gap-1 rounded-full border border-[#E6DAE4] bg-white p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, -1)}
                              aria-label={`Decrease quantity of ${product.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4F445C] hover:bg-[#FAF2F6]"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[24px] text-center text-xs font-bold text-[#261F2E] tabular-nums">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(product.id, 1)}
                              disabled={qty >= product.stock}
                              aria-label={`Increase quantity of ${product.name}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4F445C] hover:bg-[#FAF2F6] disabled:opacity-40"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="font-display text-sm font-bold text-[#261F2E] tabular-nums">
                            {money(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer totals */}
            {totals.items.length > 0 && (
              <div className="border-t border-[#EFE2E8] bg-white px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#685D75]">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#261F2E] tabular-nums">
                      {money(totals.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#685D75]">
                    <span>Delivery</span>
                    <span className="font-semibold text-[#261F2E] tabular-nums">
                      {totals.deliveryFee === 0 ? 'Free' : money(totals.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#F4EAF0] pt-2.5 text-base font-bold text-[#261F2E]">
                    <span>Total</span>
                    <span className="font-display text-xl tabular-nums">
                      {money(totals.total)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCheckout}
                  className="cta-shine mt-4 h-12 w-full rounded-full bg-[#4C2A6E] text-sm font-bold text-white shadow-sm transition hover:bg-[#371C53] active:scale-[0.99]"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

import { useCurrency } from '../utils/currency';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShieldCheck, Star, Truck, X } from 'lucide-react';
import type { Product } from '../types/store';
import { resolveProductPhoto } from '../utils/productImages';
import { isValidImageUrl } from '../utils/storeLogic';
import { ProductArt } from './ProductArt';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddQty: (product: Product, qty: number) => void;
}

export function ProductModal({ product, onClose, onAddQty }: ProductModalProps) {
  const { money } = useCurrency();
  const [qty, setQty] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setQty(1);
    setImgFailed(false);
  }, [product?.id]);

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={product.name}>
          <motion.button
            type="button"
            aria-label="Close product preview"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#261F2E]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 grid max-h-[92dvh] w-full max-w-2xl grid-cols-1 overflow-y-auto rounded-[28px] bg-white shadow-2xl md:grid-cols-2 md:overflow-hidden"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#261F2E] shadow-sm transition hover:bg-[#FAF2F6]"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className={`flex items-center justify-center overflow-hidden ${
                product.category === 'cat' ? 'bg-[#FDF0F3]' : 'bg-[#F3EDF8]'
              }`}
            >
              {(() => {
                const photo = resolveProductPhoto(product.image, product.artKey);
                if (photo && isValidImageUrl(photo) && !imgFailed) {
                  return (
                    <img
                      src={photo}
                      alt={product.name}
                      onError={() => setImgFailed(true)}
                      className="h-56 w-full object-cover sm:h-full sm:min-h-[280px]"
                    />
                  );
                }
                return <ProductArt artKey={product.artKey} className="h-56 w-full max-w-[260px] p-6" />;
              })()}
            </div>

            <div className="flex flex-col p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-7">
              <p
                className={`text-xs font-bold uppercase tracking-[0.14em] ${
                  product.category === 'cat' ? 'text-[#B84768]' : 'text-[#5E3E8C]'
                }`}
              >
                {product.category === 'cat' ? 'Cat' : 'Dog'} · {product.sub} · {product.tag}
              </p>

              <h2 className="mt-1.5 font-display text-2xl font-bold leading-tight text-[#261F2E]">
                {product.name}
              </h2>

              <div className="mt-2 flex items-center gap-3 text-sm text-[#685D75]">
                {product.rating !== undefined && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#261F2E] tabular-nums">
                    <Star className="h-4 w-4 fill-[#F4B400] text-[#F4B400]" />
                    {product.rating.toFixed(1)}
                  </span>
                )}
                {product.weight && <span>{product.weight}</span>}
                <span className="tabular-nums">
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#5C5169]">
                {product.description}
              </p>

              <p className="mt-5 font-display text-3xl font-extrabold text-[#4C2A6E] tabular-nums">
                {money(product.price)}
              </p>

              <div className="mt-4 flex items-center gap-3">
                <div className="inline-flex h-11 items-center gap-1 rounded-full border border-[#E2D4CB] px-1">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4F445C] hover:bg-[#F2ECF8]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-bold text-[#211528] tabular-nums">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#4F445C] hover:bg-[#F2ECF8]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    onAddQty(product, qty);
                    onClose();
                  }}
                  className="cta-shine h-11 flex-1 rounded-full bg-[#4C2A6E] px-5 text-sm font-bold text-white transition hover:bg-[#371C53] disabled:cursor-not-allowed disabled:bg-[#E7E1EE] disabled:text-[#988BA7]"
                >
                  {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                </button>
              </div>

              <div className="mt-5 space-y-1.5 border-t border-[#F4EAF0] pt-4 text-xs text-[#685D75]">
                <p className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-[#7856A6]" />
                  Secure doorstep delivery within 48 hours
                </p>
                <p className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#7856A6]" />
                  Secure payment, verified before dispatch
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

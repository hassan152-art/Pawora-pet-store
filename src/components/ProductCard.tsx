import { useCurrency } from '../utils/currency';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Eye, Plus, Star } from 'lucide-react';
import type { Product } from '../types/store';
import { resolveProductPhoto } from '../utils/productImages';
import { isValidImageUrl } from '../utils/storeLogic';
import { ProductArt } from './ProductArt';

interface ProductCardProps {
  product: Product;
  onAdd: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export function ProductCard({ product, onAdd, onQuickView }: ProductCardProps) {
  const { money } = useCurrency();
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const photoSrc = resolveProductPhoto(product.image, product.artKey);
  const hasValidImg = Boolean(photoSrc && isValidImageUrl(photoSrc) && !imgFailed);
  const outOfStock = product.stock <= 0;
  const surfaceBg = product.category === 'cat' ? 'bg-[#FDF0F3]' : 'bg-[#F3EDF8]';
  const accentText = product.category === 'cat' ? 'text-[#C94D71]' : 'text-[#4C2A6E]';

  const handleAdd = () => {
    if (outOfStock) return;
    onAdd(product);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1150);
  };

  return (
    <motion.article
      layout
      whileHover={{ y: -5 }}
      transition={{ type: 'spring', stiffness: 330, damping: 24 }}
      className="group flex flex-col overflow-hidden rounded-[24px] border border-[#EDE2DA] bg-white transition-shadow duration-300 hover:border-[#D9C8DD] hover:shadow-[0_22px_44px_-22px_rgba(55,28,83,0.34)]"
    >
      {/* Real studio photography frame */}
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className={`relative aspect-[4/3] w-full overflow-hidden ${surfaceBg} text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4C2A6E]`}
        aria-label={`View details for ${product.name}`}
      >
        {hasValidImg ? (
          <img
            src={photoSrc}
            alt={product.name}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 transition-transform duration-500 group-hover:scale-105">
            <ProductArt artKey={product.artKey} className="h-full w-full max-w-[200px]" />
          </div>
        )}

        {/* Product badge (Bestseller, Top Rated, New, etc.) */}
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 font-playful text-[11px] font-semibold shadow-xs ${
              product.category === 'cat'
                ? 'bg-[#C94D71] text-white'
                : 'bg-[#F6C453] text-[#211528]'
            }`}
          >
            {product.badge}
          </span>
        )}

        {/* Quick-view indicator (subtle on touch, brighter on hover) */}
        <span className="pointer-events-none absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#4C2A6E] opacity-85 shadow-md backdrop-blur-sm transition-all duration-200 sm:opacity-0 sm:group-hover:opacity-100">
          <Eye className="h-4 w-4" />
        </span>
      </button>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold uppercase tracking-[0.13em]">
          <span className={accentText}>
            {product.category === 'cat' ? 'Cat' : 'Dog'} · {product.sub}
          </span>
          {product.rating !== undefined && (
            <span className="inline-flex items-center gap-1 font-semibold tracking-normal text-[#5F4F6A] tabular-nums">
              <Star className="h-3.5 w-3.5 fill-[#F6C453] text-[#F6C453]" />
              {product.rating.toFixed(1)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="mt-1.5 text-left font-playful text-[17px] font-semibold leading-snug text-[#211528] transition hover:text-[#4C2A6E]"
        >
          {product.name}
        </button>

        <p className="mt-1 text-xs font-medium text-[#7B6B85]">
          {product.tag}
          {product.weight ? ` · ${product.weight}` : ''}
        </p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
          <div>
            <p className="font-display text-xl font-extrabold text-[#211528] tabular-nums">
              {money(product.price)}
            </p>
            {outOfStock ? (
              <p className="text-[11px] font-semibold text-[#C94D71]">Out of stock</p>
            ) : product.stock <= 10 ? (
              <p className="text-[11px] font-semibold text-[#B45309] tabular-nums">
                Only {product.stock} left
              </p>
            ) : null}
          </div>

          <motion.button
            type="button"
            disabled={outOfStock}
            whileHover={{ scale: outOfStock ? 1 : 1.04 }}
            whileTap={{ scale: outOfStock ? 1 : 0.92 }}
            onClick={handleAdd}
            className={`cta-shine inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-bold transition ${
              outOfStock
                ? 'cursor-not-allowed bg-[#F0EBF4] text-[#9A8FA8]'
                : justAdded
                ? 'bg-[#2E8B64] text-white'
                : 'bg-[#4C2A6E] text-white hover:bg-[#371C53]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}

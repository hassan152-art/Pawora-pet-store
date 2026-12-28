import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, SlidersHorizontal, X } from 'lucide-react';
import type { PetCategory, Product, SortOption, SubCategory } from '../types/store';
import { filterAndSortProducts } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';
import { PawMark } from './ProductArt';

interface CatalogSectionProps {
  products: Product[];
  loading: boolean;
  pet: PetCategory | 'all';
  activeSub: SubCategory | 'all';
  onChangePet: (pet: PetCategory | 'all') => void;
  onChangeSub: (sub: SubCategory | 'all') => void;
  onBackHome: () => void;
  onAdd: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const SUB_TABS: Array<{ key: SubCategory | 'all'; label: string }> = [
  { key: 'all', label: 'All Items' },
  { key: 'food', label: 'Food' },
  { key: 'care', label: 'Care' },
  { key: 'accessories', label: 'Accessories' },
];

export function CatalogSection({
  products,
  loading,
  pet,
  activeSub,
  onChangePet,
  onChangeSub,
  onBackHome,
  onAdd,
  onQuickView,
}: CatalogSectionProps) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');

  const isCat = pet === 'cat';
  const isAll = pet === 'all';
  const [inStockOnly, setInStockOnly] = useState(false);

  const items = useMemo(() => {
    const base = filterAndSortProducts(products, {
      category: pet,
      sub: activeSub,
      query,
      sort,
    });
    return inStockOnly ? base.filter((p) => p.stock > 0) : base;
  }, [products, pet, activeSub, query, sort, inStockOnly]);

  return (
    <section className="min-h-[65vh]">
      {/* Category editorial header */}
      <div
        className={`relative overflow-hidden border-b border-[#EDE2DA] ${
          isAll
            ? 'bg-gradient-to-br from-[#FDF4EE] via-[#FCE6EC]/60 to-[#EDE4F6]'
            : isCat
            ? 'bg-[#FCE6EC]'
            : 'bg-[#4C2A6E] text-white'
        }`}
      >
        <PawMark
          className={`pointer-events-none absolute right-6 -bottom-10 h-44 w-44 animate-paw-float ${
            isAll
              ? 'text-[#4C2A6E]/10'
              : isCat
              ? 'text-[#E86F8F]/25'
              : 'text-white/10'
          }`}
        />
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 lg:py-12">
          <button
            type="button"
            onClick={onBackHome}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold transition ${
              isAll || isCat
                ? 'text-[#6A4A5B] hover:text-[#211528]'
                : 'text-[#E7DCF2] hover:text-white'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1
                className={`text-4xl font-bold tracking-tight sm:text-5xl ${
                  isAll || isCat ? 'text-[#211528]' : 'text-white'
                }`}
              >
                {isAll ? 'All ' : isCat ? 'Cat ' : 'Dog '}
                <span
                  className={`font-accent font-semibold italic ${
                    isAll ? 'text-[#4C2A6E]' : isCat ? 'text-[#C94D71]' : 'text-[#F6C453]'
                  }`}
                >
                  {isAll ? 'Essentials' : 'Shop'}
                </span>
              </h1>
              <p
                className={`mt-2 max-w-xl text-sm sm:text-base ${
                  isAll || isCat ? 'text-[#5C4350]' : 'text-[#EDE5F8]'
                }`}
              >
                {isAll
                  ? 'Every curated meal, gentle grooming formula, and playful accessory for both cats and dogs.'
                  : isCat
                  ? 'Nourishing salmon meals, low-dust litter, gentle washes, and cozy accessories for happy purrs.'
                  : 'Protein-packed kibble, fresh-breath chews, soothing shampoos, and playful gear for wagging tails.'}
              </p>
            </div>

            {/* Pet switcher */}
            <div
              className={`grid w-full grid-cols-3 rounded-full p-1 sm:inline-flex sm:w-auto ${
                isAll || isCat ? 'bg-white/85 ring-1 ring-[#EDE2DA]' : 'bg-white/15'
              }`}
            >
              {(['all', 'cat', 'dog'] as const).map((p) => {
                const active = p === pet;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChangePet(p)}
                    className={`rounded-full px-3 py-2 font-playful text-xs font-semibold capitalize transition sm:px-4 sm:text-sm ${
                      active
                        ? isAll || isCat
                          ? 'bg-[#4C2A6E] text-white'
                          : 'bg-[#E86F8F] text-white'
                        : isAll || isCat
                        ? 'text-[#5A4965] hover:text-[#211528]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    {p === 'all' ? 'All Pets' : `${p}s`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Filter & search toolbar */}
      <div className="border-b border-[#EDE2DA] bg-[#FDF9F5]">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 sm:py-4 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          {/* Subcategory tabs with horizontal scroll on mobile */}
          <div className="no-scrollbar -mx-1 flex flex-nowrap items-center gap-1 overflow-x-auto px-1 pb-0.5 sm:flex-wrap" role="tablist" aria-label="Product subcategories">
            {SUB_TABS.map((tab) => {
              const selected = activeSub === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onChangeSub(tab.key)}
                  className={`relative shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${
                    selected ? 'text-white' : 'text-[#5F4F6A] hover:bg-[#F2ECF8] hover:text-[#211528]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="catalog-sub-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#4C2A6E]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Search & sort */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5">
            <label className="relative block w-full sm:w-56">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C7F9C]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isAll ? 'Search all products...' : `Search ${pet} products...`}
                className="h-11 w-full rounded-full border border-[#E6DAE4] bg-[#FFFBFD] pl-10 pr-8 text-sm text-[#261F2E] placeholder:text-[#988BA7] focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15 sm:h-10"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#8C7F9C] hover:bg-[#F3EBF6] hover:text-[#261F2E]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </label>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
              <label className="relative inline-flex w-full items-center sm:w-auto">
                <SlidersHorizontal className="pointer-events-none absolute left-3 h-4 w-4 text-[#8C7F9C]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-11 w-full cursor-pointer appearance-none rounded-full border border-[#E6DAE4] bg-white pl-9 pr-6 text-xs font-semibold text-[#261F2E] focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15 sm:h-10 sm:pl-10 sm:pr-8 sm:text-sm"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Low to High</option>
                  <option value="price-desc">High to Low</option>
                  <option value="name-asc">A to Z</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={`h-11 w-full whitespace-nowrap rounded-full border px-3 text-xs font-bold transition sm:h-10 sm:w-auto sm:px-4 ${
                  inStockOnly
                    ? 'border-[#2E8B64] bg-[#E7F6EF] text-[#2E8B64]'
                    : 'border-[#E6DAE4] bg-white text-[#5F4F6A] hover:bg-[#F2ECF8]'
                }`}
              >
                {inStockOnly ? 'In Stock ✓' : 'In Stock Only'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Results grid */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <p className="mb-5 text-sm font-medium text-[#685D75]">
          Showing <span className="font-bold text-[#261F2E] tabular-nums">{items.length}</span>{' '}
          {items.length === 1 ? 'product' : 'products'}
          {activeSub !== 'all' ? ` in ${activeSub}` : ''}
        </p>

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-[340px] animate-pulse rounded-[22px] border border-[#EFE2E8] bg-white"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[28px] border border-dashed border-[#DFCFE2] bg-white px-6 py-16 text-center">
            <PawMark className="h-12 w-12 text-[#D5C3E0]" />
            <h3 className="mt-4 text-xl font-bold text-[#261F2E]">No matching treats found</h3>
            <p className="mt-1.5 max-w-sm text-sm text-[#685D75]">
              Try clearing your search or switching to another subcategory to browse more Pawora picks.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setInStockOnly(false);
                onChangeSub('all');
              }}
              className="mt-5 rounded-full bg-[#4C2A6E] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#371C53]"
            >
              Show all {isAll ? '' : `${pet} `}products
            </button>
          </div>
        ) : (
          <motion.div
            key={`${pet}-${activeSub}-${sort}-${inStockOnly}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
          >
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={onAdd}
                onQuickView={onQuickView}
              />
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

import { useCurrency } from '../utils/currency';
import { motion } from 'framer-motion';
import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import { BRAND_PHOTOS } from '../utils/productImages';
import { PawMark } from './ProductArt';

interface HeroSectionProps {
  freeDeliveryThreshold: number;
  onNavigate: (hash: string) => void;
}

const MARQUEE_ITEMS = [
  'Vet-Checked Formulas',
  'Freshly Sealed Daily',
  'Delivered in 48 Hours',
  'Pawsome Toys & Beds',
  'Secure Payments',
  'Loved by Happy Homes',
];

export function HeroSection({ freeDeliveryThreshold, onNavigate }: HeroSectionProps) {
  const { money } = useCurrency();
  const trustItems = [
    {
      icon: Truck,
      title: 'Secure 48h Delivery',
      sub: `Free over ${money(freeDeliveryThreshold)}`,
    },
    {
      icon: ShieldCheck,
      title: 'Vet-Checked Formulas',
      sub: 'Gentle everyday nutrition',
    },
    {
      icon: Sparkles,
      title: 'Freshly Packed',
      sub: 'Clean seals & careful handling',
    },
    {
      icon: HeartHandshake,
      title: 'Easy Payments',
      sub: 'Bank, card & wallet transfer',
    },
  ];

  return (
    <section className="relative overflow-hidden">
      {/* Main editorial hero */}
      <div className="relative bg-gradient-to-br from-[#FDF4EE] via-[#FDF9F5] to-[#F1E8F8] paw-warm-grid">
        {/* Soft drifting gradient blobs for depth */}
        <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-[#FCE6EC]/70 blur-3xl animate-paw-blob" />
        <div className="pointer-events-none absolute -right-20 bottom-4 h-96 w-96 rounded-full bg-[#E5D7F5]/60 blur-3xl animate-paw-blob-slow" />
        {/* Ambient floating decorative paws */}
        <PawMark className="pointer-events-none absolute -left-8 top-12 h-32 w-32 text-[#E86F8F]/18 animate-paw-float" />
        <PawMark className="pointer-events-none absolute right-6 top-8 hidden h-20 w-20 text-[#4C2A6E]/8 lg:block animate-paw-float" />
        <PawMark className="pointer-events-none absolute bottom-14 left-[44%] hidden h-16 w-16 text-[#4C2A6E]/10 lg:block animate-paw-float-delayed" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-7 px-4 py-9 sm:gap-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          {/* Left editorial headline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <motion.p
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1.5 font-playful text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4C2A6E] shadow-xs ring-1 ring-[#EDE2DA] sm:px-3.5 sm:text-xs sm:tracking-[0.16em]"
            >
              <PawMark className="h-3.5 w-3.5 shrink-0 text-[#E86F8F] sm:h-4 sm:w-4" />
              Pawsome Things, Happier Pets
            </motion.p>

            <h1 className="text-balance text-[34px] font-bold leading-[1.06] tracking-[-0.025em] text-[#211528] min-[400px]:text-[38px] sm:text-6xl lg:text-[64px]">
              More love.{' '}
              <span className="text-[#4C2A6E]">More paws.</span>{' '}
              <span className="relative inline-block pb-2 font-accent font-semibold italic text-gradient-paw">
                More Pawora.
                <motion.svg
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
                  viewBox="0 0 240 16"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-3.5 w-full text-[#F6C453]"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <motion.path
                    d="M4 11C64 3 162 2 236 10"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </motion.svg>
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-relaxed text-[#5F4F6A] sm:text-[17px]">
              Curated salmon meals, botanical shampoos, plush beds, and playful everyday essentials
              for cats and dogs — freshly packed and delivered to your door.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-7 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('#/cats')}
                className="cta-shine group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#E86F8F] px-5 text-[14px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(232,111,143,0.65)] transition hover:bg-[#C94D71] sm:px-7 sm:text-[15px]"
              >
                Shop Cats
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => onNavigate('#/dogs')}
                className="cta-shine group inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#4C2A6E] px-5 text-[14px] font-bold text-white shadow-[0_10px_24px_-8px_rgba(76,42,110,0.58)] transition hover:bg-[#371C53] sm:px-7 sm:text-[15px]"
              >
                Shop Dogs
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-[#6B5A76]">
              <span>
                <strong className="font-bold text-[#211528] tabular-nums">24</strong> studio picks
              </span>
              <span className="text-[#CBBAD2]">·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-[#F6C453] text-[#F6C453]" />
                <strong className="font-bold text-[#211528] tabular-nums">4.9</strong> rating
              </span>
              <span className="text-[#CBBAD2]">·</span>
              <span>Secure payments</span>
            </div>
          </motion.div>

          {/* Right studio photograph with slow breathing motion & floating badges */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[610px]">
              <div className="overflow-hidden rounded-[32px] bg-[#4C2A6E] shadow-[0_30px_65px_-22px_rgba(55,28,83,0.48)] ring-4 ring-white">
                <img
                  src={BRAND_PHOTOS.hero}
                  alt="Smiling golden retriever puppy gently hugging a fluffy tabby cat"
                  className="aspect-[16/10] w-full object-cover object-center animate-hero-breathe"
                />
              </div>

              {/* Floating top-left review pill */}
              <motion.div
                initial={{ opacity: 0, y: -12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.45, type: 'spring', stiffness: 260, damping: 20 }}
                className="glass-card absolute -top-4 left-4 hidden items-center gap-2 rounded-2xl px-3.5 py-2 shadow-lg ring-1 ring-white/70 sm:flex animate-paw-float"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF3DC] text-[#D99116]">
                  <Star className="h-4 w-4 fill-[#F6C453] text-[#F6C453]" />
                </span>
                <div>
                  <p className="font-playful text-xs font-bold leading-none text-[#211528] tabular-nums">
                    4.9 / 5.0 Rated
                  </p>
                  <p className="mt-0.5 text-[10px] font-medium text-[#6B5A76]">
                    15,000+ happy pets
                  </p>
                </div>
              </motion.div>

              {/* Floating top-right delivery pill */}
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
                className="glass-card absolute -top-3 right-4 hidden items-center gap-2 rounded-full px-3.5 py-2 shadow-lg ring-1 ring-white/70 sm:flex animate-paw-float-delayed"
              >
                <span className="h-2.5 w-2.5 rounded-full bg-[#2E8B64] animate-paw-pulse" />
                <span className="font-playful text-xs font-semibold text-[#211528]">
                  48h Doorstep Delivery
                </span>
              </motion.div>

              {/* Compact mobile highlights */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
                <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2.5 shadow-xs ring-1 ring-[#EDE2DA]">
                  <Star className="h-4 w-4 shrink-0 fill-[#F6C453] text-[#F6C453]" />
                  <span className="font-playful text-xs font-semibold text-[#211528] tabular-nums">
                    4.9/5 Rated
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2.5 shadow-xs ring-1 ring-[#EDE2DA]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#2E8B64] animate-paw-pulse" />
                  <span className="font-playful text-xs font-semibold text-[#211528]">
                    48h Delivery
                  </span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl bg-white/95 px-3.5 py-3 shadow-sm ring-1 ring-[#EDE2DA] sm:mt-4 sm:px-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE6EC] text-[#C94D71] hover-wiggle">
                    <PawMark className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-playful text-sm font-semibold leading-tight text-[#211528]">
                      Tail-Wag Freshness Guarantee
                    </p>
                    <p className="text-xs text-[#6B5A76]">
                      Checked, sealed &amp; packed fresh before every dispatch
                    </p>
                  </div>
                </div>
                <span className="hidden rounded-full bg-[#E7F6EF] px-3 py-1 font-playful text-[11px] font-semibold uppercase tracking-wider text-[#2E8B64] sm:inline">
                  48h Delivery
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Playful infinite marquee ribbon */}
      <div className="overflow-hidden border-y border-[#371C53] bg-[#4C2A6E] py-2.5 text-[#FDF9F5]">
        <div className="animate-paw-marquee flex items-center gap-8">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center gap-3 text-xs font-bold uppercase tracking-[0.18em] text-[#FCE6EC]"
            >
              <PawMark className="h-3.5 w-3.5 text-[#F6C453]" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Clean trust strip */}
      <div className="border-b border-[#EDE2DA] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3.5 px-4 py-5 min-[400px]:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                whileHover={{ y: -2 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="flex items-center gap-3"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F2ECF8] text-[#4C2A6E]">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-playful text-sm font-semibold leading-tight text-[#211528]">
                    {item.title}
                  </p>
                  <p className="text-xs leading-snug text-[#6B5A76]">{item.sub}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

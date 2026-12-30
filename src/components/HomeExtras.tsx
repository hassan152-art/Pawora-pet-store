import { useCurrency } from '../utils/currency';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bath,
  Bone,
  BookOpen,
  CheckCircle2,
  Clock,
  Gift,
  Heart,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
  Utensils,
} from 'lucide-react';
import type { Product } from '../types/store';
import { BRAND_PHOTOS, resolveProductPhoto } from '../utils/productImages';
import { AnimatedCounter, Reveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { PawMark } from './ProductArt';

interface ShopByNeedProps {
  onNavigate: (hash: string) => void;
}

const NEEDS = [
  {
    title: 'Food & Nutrition',
    desc: 'Grain-free kibble, hydrating pouches & crunchy reward treats.',
    icon: Utensils,
    hash: '#/shop/all/food',
    bg: 'bg-[#FCE6EC]',
    iconBg: 'bg-[#E86F8F] text-white',
    ring: 'ring-[#F4CED9]',
    count: '8 picks',
  },
  {
    title: 'Bath & Grooming',
    desc: 'Oatmeal washes, low-dust litter, brushes & dental chews.',
    icon: Bath,
    hash: '#/shop/all/care',
    bg: 'bg-[#F2ECF8]',
    iconBg: 'bg-[#4C2A6E] text-white',
    ring: 'ring-[#DFD2EE]',
    count: '8 picks',
  },
  {
    title: 'Toys & Playtime',
    desc: 'Feather wands, plush bones & scratching posts for energy.',
    icon: Bone,
    hash: '#/shop/all/accessories',
    bg: 'bg-[#FFF3DC]',
    iconBg: 'bg-[#D99116] text-white',
    ring: 'ring-[#F5DFB0]',
    count: '8 picks',
  },
  {
    title: 'Gift & Starter Kits',
    desc: 'Thoughtful curated bundles for new kittens & happy puppies.',
    icon: Gift,
    hash: '#/shop',
    bg: 'bg-[#E7F6EF]',
    iconBg: 'bg-[#2E8B64] text-white',
    ring: 'ring-[#C2E5D4]',
    count: 'Save 15%',
  },
];

export function ShopByNeedSection({ onNavigate }: ShopByNeedProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <Reveal className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            Shop by Routine
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
            Everything their{' '}
            <span className="font-accent font-semibold italic text-[#4C2A6E]">daily joy</span>{' '}
            needs
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('#/shop')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#4C2A6E] transition hover:text-[#C94D71]"
        >
          Browse full catalog
          <ArrowRight className="h-4 w-4" />
        </button>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {NEEDS.map((item) => {
          const Icon = item.icon;
          return (
            <StaggerItem key={item.title}>
              <motion.button
                type="button"
                whileHover={{ y: -6, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                onClick={() => onNavigate(item.hash)}
                className={`group flex h-full w-full flex-col rounded-[24px] ${item.bg} p-5 text-left ring-1 ${item.ring} transition-shadow hover:shadow-[0_18px_38px_-18px_rgba(55,28,83,0.3)] sm:rounded-[26px] sm:p-6`}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105 ${item.iconBg}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-white/85 px-2.5 py-1 font-playful text-[11px] font-semibold text-[#211528]">
                    {item.count}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold text-[#211528]">
                  {item.title}
                </h3>
                <p className="mt-1.5 flex-1 text-sm leading-relaxed text-[#5A4965]">
                  {item.desc}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#4C2A6E] transition group-hover:translate-x-1">
                  Explore
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </motion.button>
            </StaggerItem>
          );
        })}
      </StaggerGrid>
    </section>
  );
}

interface BundlesShowcaseProps {
  products: Product[];
  onAddBundle: (items: Product[]) => void;
  onNavigate: (hash: string) => void;
}

export function BundlesShowcase({ products, onAddBundle, onNavigate }: BundlesShowcaseProps) {
  const { money } = useCurrency();
  const catFood = products.find((p) => p.category === 'cat' && p.sub === 'food');
  const catCare = products.find((p) => p.category === 'cat' && p.sub === 'care');
  const catAcc = products.find((p) => p.category === 'cat' && p.sub === 'accessories');

  const dogFood = products.find((p) => p.category === 'dog' && p.sub === 'food');
  const dogCare = products.find((p) => p.category === 'dog' && p.sub === 'care');
  const dogAcc = products.find((p) => p.category === 'dog' && p.sub === 'accessories');

  const bundles = [
    {
      id: 'cat-kit',
      tag: 'Cat Starter Box',
      title: 'Purr-fect First Week Kit',
      subtitle: 'Nutrition, gentle wash, and a cozy play essential — bundled together for effortless ordering.',
      photo: BRAND_PHOTOS.catWorld,
      accent: 'bg-[#FCE6EC] text-[#211528] ring-[#F4CED9]',
      badgeCls: 'bg-[#C94D71] text-white',
      btnCls: 'bg-[#C94D71] hover:bg-[#A63A59] text-white',
      items: [catFood, catCare, catAcc].filter((p): p is Product => Boolean(p)),
      fallbackHash: '#/cats',
    },
    {
      id: 'dog-kit',
      tag: 'Dog Starter Box',
      title: 'Tail-Wag Happy Home Kit',
      subtitle: 'Hearty meal bag, soothing coat care, and a durable accessory handpicked for daily adventures.',
      photo: BRAND_PHOTOS.dogWorld,
      accent: 'bg-[#4C2A6E] text-white ring-[#371C53]',
      badgeCls: 'bg-[#F6C453] text-[#211528]',
      btnCls: 'bg-[#E86F8F] hover:bg-[#C94D71] text-white',
      items: [dogFood, dogCare, dogAcc].filter((p): p is Product => Boolean(p)),
      fallbackHash: '#/dogs',
    },
  ];

  return (
    <section className="relative overflow-hidden border-y border-[#EDE2DA] bg-gradient-to-br from-[#FBF4EE] via-[#FDF9F5] to-[#F3ECF9] py-16 lg:py-20">
      <PawMark className="pointer-events-none absolute -right-10 top-10 h-48 w-48 text-[#4C2A6E]/6 animate-paw-float" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-2 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
              <Sparkles className="h-3.5 w-3.5 text-[#E86F8F]" />
              Curated Starter Bundles
            </p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
              One-click kits for{' '}
              <span className="font-accent font-semibold italic text-[#4C2A6E]">
                happy arrivals
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm text-[#6B5A76]">
            Add a full trio of food, care &amp; play straight to your cart in a single tap.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {bundles.map((bundle, idx) => {
            const total = bundle.items.reduce((sum, p) => sum + p.price, 0);
            return (
              <Reveal key={bundle.id} delay={idx * 0.1}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                  className={`relative flex h-full flex-col overflow-hidden rounded-[26px] p-5 ring-1 transition-shadow hover:shadow-[0_26px_54px_-22px_rgba(55,28,83,0.42)] sm:rounded-[32px] sm:p-8 ${bundle.accent}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`rounded-full px-3.5 py-1 font-playful text-xs font-semibold ${bundle.badgeCls}`}>
                      {bundle.tag}
                    </span>
                    {bundle.items.length > 0 && (
                      <span className="font-display text-xl font-bold tabular-nums">
                        {money(total)}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-2xl font-bold sm:text-3xl">{bundle.title}</h3>
                  <p className={`mt-2 max-w-lg text-sm leading-relaxed ${bundle.id === 'dog-kit' ? 'text-[#E7DCF2]' : 'text-[#5C4350]'}`}>
                    {bundle.subtitle}
                  </p>

                  {bundle.items.length > 0 && (
                    <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {bundle.items.map((item) => {
                        const img = resolveProductPhoto(item.image, item.artKey);
                        return (
                          <div
                            key={item.id}
                            className={`flex items-center gap-2.5 rounded-2xl p-2.5 ${
                              bundle.id === 'dog-kit'
                                ? 'bg-white/10 ring-1 ring-white/15'
                                : 'bg-white/85 ring-1 ring-[#F4CED9]'
                            }`}
                          >
                            {img && (
                              <img
                                src={img}
                                alt={item.name}
                                className="h-11 w-11 shrink-0 rounded-xl object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold">{item.name}</p>
                              <p className={`text-[11px] tabular-nums ${bundle.id === 'dog-kit' ? 'text-[#E7DCF2]' : 'text-[#6B5A76]'}`}>
                                {money(item.price)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-6 flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() =>
                        bundle.items.length > 0
                          ? onAddBundle(bundle.items)
                          : onNavigate(bundle.fallbackHash)
                      }
                      className={`cta-shine inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-bold shadow-md transition sm:h-11 sm:w-auto ${bundle.btnCls}`}
                    >
                      {bundle.items.length > 0 ? 'Add Entire Kit' : 'Shop Category'}
                      <ArrowRight className="h-4 w-4" />
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => onNavigate(bundle.fallbackHash)}
                      className={`py-1 text-center text-sm font-semibold underline-offset-4 hover:underline sm:text-left ${
                        bundle.id === 'dog-kit' ? 'text-[#FCE6EC]' : 'text-[#4C2A6E]'
                      }`}
                    >
                      Customize items
                    </button>
                  </div>
                </motion.div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function StatsAndStepsSection({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const stats = [
    { value: 15, suffix: 'k+', label: 'Happy tails & purrs', sub: 'Orders lovingly packed' },
    { value: 4.9, decimals: 1, suffix: '/5', label: 'Pet-parent rating', sub: 'Verified home reviews' },
    { value: 24, suffix: 'h', label: 'Fast dispatch', sub: 'Fresh seals checked daily' },
    { value: 50, suffix: '+', label: 'Cities delivered', sub: 'Nationwide doorstep care' },
  ];

  const steps = [
    {
      num: '01',
      icon: Heart,
      title: 'Pick for Your Pet',
      desc: 'Filter by cat or dog, nutrition, grooming care, or playful toys — every pick vet-checked.',
    },
    {
      num: '02',
      icon: PackageCheck,
      title: 'Sealed & Packed Fresh',
      desc: 'Our studio checks expiry dates, hygiene seals, and cushion wraps every order carefully.',
    },
    {
      num: '03',
      icon: Truck,
      title: 'Delivered Your Way',
      desc: 'Secure delivery: your parcel reaches your doorstep safely within 48 hours.',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      {/* Animated KPI ribbon */}
      <Reveal>
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 rounded-[28px] bg-[#211528] p-6 text-white shadow-[0_28px_60px_-24px_rgba(33,21,40,0.6)] sm:rounded-[34px] sm:p-10 lg:grid-cols-4 lg:gap-8">
          {stats.map((s) => (
            <div key={s.label} className="text-center lg:text-left">
              <p className="font-display text-3xl font-bold text-[#F6C453] sm:text-5xl">
                <AnimatedCounter
                  target={s.value}
                  suffix={s.suffix}
                  decimals={s.decimals ?? 0}
                />
              </p>
              <p className="mt-1.5 font-playful text-xs font-semibold text-white sm:text-sm">{s.label}</p>
              <p className="text-[11px] text-[#C9BDD8] sm:text-xs">{s.sub}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* How Pawora works */}
      <div className="mt-16">
        <Reveal className="text-center">
          <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            Simple &amp; Joyful
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
            How <span className="font-accent font-semibold italic text-[#4C2A6E]">Pawora</span>{' '}
            reaches your doorstep
          </h2>
        </Reveal>

        <StaggerGrid className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <StaggerItem key={step.num}>
                <motion.div
                  whileHover={{ y: -5 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="relative h-full rounded-[28px] border border-[#EDE2DA] bg-white p-7 transition-shadow hover:shadow-[0_20px_44px_-22px_rgba(76,42,110,0.28)]"
                >
                  <span className="font-display text-5xl font-bold text-[#F2ECF8]">{step.num}</span>
                  <div className="-mt-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCE6EC] text-[#C94D71]">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#211528]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5A76]">{step.desc}</p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>

        <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#5A4965]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 ring-1 ring-[#EDE2DA]">
            <ShieldCheck className="h-4 w-4 text-[#2E8B64]" />
            Quality Inspected
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 ring-1 ring-[#EDE2DA]">
            <Clock className="h-4 w-4 text-[#4C2A6E]" />
            48h Secure Delivery
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 ring-1 ring-[#EDE2DA]">
            <CheckCircle2 className="h-4 w-4 text-[#C94D71]" />
            Easy Returns Support
          </span>
          <button
            type="button"
            onClick={() => onNavigate('#/about')}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#F2ECF8] px-4 py-2 font-bold text-[#4C2A6E] transition hover:bg-[#4C2A6E] hover:text-white"
          >
            Read our full story
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </Reveal>
      </div>
    </section>
  );
}

export function CareGuideTeaser({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const articles = [
    {
      pet: 'Cats',
      readTime: '4 min read',
      title: 'Switching your cat to salmon grain-free food smoothly',
      excerpt: 'A gentle 7-day transition schedule that keeps sensitive tummies happy and coats glossy.',
      img: BRAND_PHOTOS.catWorld,
      color: 'text-[#C94D71]',
    },
    {
      pet: 'Dogs',
      readTime: '5 min read',
      title: 'Weekly bath & paw care routine for indoor dogs',
      excerpt: 'How often to wash, brush, and balm paws so skin stays calm and furniture stays fresh.',
      img: BRAND_PHOTOS.dogWorld,
      color: 'text-[#4C2A6E]',
    },
    {
      pet: 'New Pets',
      readTime: '3 min read',
      title: 'First-week checklist for welcoming a kitten or puppy',
      excerpt: 'The 6 must-have essentials that turn nervous first nights into cozy naps.',
      img: BRAND_PHOTOS.about,
      color: 'text-[#2E8B64]',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <Reveal className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="inline-flex items-center gap-1.5 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            <BookOpen className="h-3.5 w-3.5" />
            Pawora Journal
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
            Care tips &amp;{' '}
            <span className="font-accent font-semibold italic text-[#4C2A6E]">
              pet parenting notes
            </span>
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('#/care-guide')}
          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#4C2A6E] shadow-xs ring-1 ring-[#EDE2DA] transition hover:bg-[#4C2A6E] hover:text-white"
        >
          Open all guides
          <ArrowRight className="h-4 w-4" />
        </button>
      </Reveal>

      <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {articles.map((article) => (
          <StaggerItem key={article.title}>
            <motion.button
              type="button"
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={() => onNavigate('#/care-guide')}
              className="group flex h-full w-full flex-col overflow-hidden rounded-[26px] border border-[#EDE2DA] bg-white text-left transition-shadow hover:shadow-[0_20px_44px_-22px_rgba(55,28,83,0.3)]"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#FDF0F3]">
                <img
                  src={article.img}
                  alt={article.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em]">
                  <span className={article.color}>{article.pet}</span>
                  <span className="text-[#8C7F9C]">{article.readTime}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold leading-snug text-[#211528] transition group-hover:text-[#4C2A6E]">
                  {article.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6B5A76]">
                  {article.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-extrabold text-[#4C2A6E]">
                  Read guide
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </motion.button>
          </StaggerItem>
        ))}
      </StaggerGrid>
    </section>
  );
}

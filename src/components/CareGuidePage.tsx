import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, Sparkles, X } from 'lucide-react';
import { BRAND_PHOTOS, PRODUCT_PHOTO_MAP } from '../utils/productImages';
import { Reveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { PawMark } from './ProductArt';

interface GuideArticle {
  id: string;
  pet: 'cat' | 'dog' | 'both';
  category: string;
  readTime: string;
  title: string;
  summary: string;
  img: string;
  tips: string[];
  shopHash: string;
  shopLabel: string;
}

const GUIDES: GuideArticle[] = [
  {
    id: 'cat-salmon-switch',
    pet: 'cat',
    category: 'Nutrition',
    readTime: '4 min read',
    title: 'How to switch your cat to salmon grain-free food smoothly',
    summary:
      'Cats have delicate stomachs and strong preferences. Follow this simple 7-day mix schedule to transition happily with zero fuss.',
    img: BRAND_PHOTOS.catWorld,
    tips: [
      'Days 1–2: Serve 75% current food mixed with 25% new Salmon Cat Food.',
      'Days 3–4: Move to a 50/50 blend and add a spoon of warm water for aroma.',
      'Days 5–6: Offer 75% new food with 25% old food.',
      'Day 7+: Enjoy 100% new nutrition with fresh drinking water always nearby.',
    ],
    shopHash: '#/cats/food',
    shopLabel: 'Shop Cat Food',
  },
  {
    id: 'dog-bath-routine',
    pet: 'dog',
    category: 'Grooming',
    readTime: '5 min read',
    title: 'Weekly bath & paw care routine for happy indoor dogs',
    summary:
      'Keep your dog’s coat glossy, ears fresh, and paws soft between outdoor walks without over-washing natural oils.',
    img: BRAND_PHOTOS.dogWorld,
    tips: [
      'Brush first to loosen shedding fur and prevent tangles before water hits.',
      'Use lukewarm water and gentle oatmeal shampoo — avoid eyes and inner ears.',
      'Towel dry thoroughly and apply soothing balm to paw pads after dusty walks.',
      'Reward generously after bath time so grooming feels like a cozy ritual.',
    ],
    shopHash: '#/dogs/care',
    shopLabel: 'Shop Dog Care',
  },
  {
    id: 'first-week-kit',
    pet: 'both',
    category: 'Starter Guide',
    readTime: '3 min read',
    title: 'The 6-item checklist for welcoming a new kitten or puppy',
    summary:
      'Bringing a furry friend home is exciting! Prep a quiet corner with these six basics before their first evening.',
    img: BRAND_PHOTOS.about,
    tips: [
      'Age-appropriate food (kitten pouches or puppy starter formula) for easy digestion.',
      'Heavy ceramic water & food bowls that stay put and clean effortlessly.',
      'Plush donut bed or soft blanket placed away from busy doorways.',
      'Gentle brush, litter or potty pads, and one safe interactive toy for bonding.',
    ],
    shopHash: '#/shop',
    shopLabel: 'Explore Starter Picks',
  },
  {
    id: 'cat-play-energy',
    pet: 'cat',
    category: 'Play & Enrichment',
    readTime: '4 min read',
    title: 'Why 15 minutes of feather-wand play transforms indoor cats',
    summary:
      'Structured hunting play burns midnight zoomie energy, protects your sofa, and strengthens your bond before bedtime.',
    img: BRAND_PHOTOS.hero,
    tips: [
      'Run two short 8–10 minute play sessions daily, ending with a tiny treat.',
      'Place a sisal scratching post near favorite nap spots to redirect claws.',
      'Rotate wand attachments weekly so playtime keeps feeling brand new.',
      'Avoid chasing games with bare hands so kittens learn toys are for pouncing.',
    ],
    shopHash: '#/cats/accessories',
    shopLabel: 'Shop Cat Toys',
  },
  {
    id: 'dog-dental-habits',
    pet: 'dog',
    category: 'Health',
    readTime: '3 min read',
    title: 'Fresh breath made easy: building a chew-time dental habit',
    summary:
      'Daily dental chews help clean hard-to-reach molars while keeping eager chewers blissfully occupied.',
    img: PRODUCT_PHOTO_MAP['dental-chews'] || BRAND_PHOTOS.dogWorld,
    tips: [
      'Pick a chew size suited to your dog’s weight so they actually chew slowly.',
      'Pair dental chews with weekly brushing using pet-safe toothpaste.',
      'Always supervise chew time and provide fresh water afterward.',
      'Store chew packs sealed tightly to keep aroma and texture crisp.',
    ],
    shopHash: '#/dogs/care',
    shopLabel: 'Shop Dental Chews',
  },
  {
    id: 'summer-hydration',
    pet: 'both',
    category: 'Seasonal Care',
    readTime: '4 min read',
    title: 'Keeping cats & dogs cool, hydrated, and glossy in warm weather',
    summary:
      'Simple habits — from wet food toppers to shaded bowls — make hot afternoons dramatically more comfortable for pets.',
    img: PRODUCT_PHOTO_MAP['feeding-bowl'] || BRAND_PHOTOS.about,
    tips: [
      'Refresh ceramic water bowls twice daily so water stays cool and inviting.',
      'Add a hydrating wet food pouch or gravy can alongside dry kibble.',
      'Schedule dog walks early morning or after sunset to protect warm paws.',
      'Brush coats more often during seasonal shedding to boost airflow.',
    ],
    shopHash: '#/shop/all/food',
    shopLabel: 'Shop Wet Food',
  },
];

export function CareGuidePage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [filter, setFilter] = useState<'all' | 'cat' | 'dog'>('all');
  const [activeArticle, setActiveArticle] = useState<GuideArticle | null>(null);

  useEffect(() => {
    if (!activeArticle) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeArticle]);

  const visible = GUIDES.filter((g) => {
    if (filter === 'all') return true;
    return g.pet === filter || g.pet === 'both';
  });

  return (
    <div>
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-[#EDE2DA] bg-gradient-to-br from-[#F2ECF8] via-[#FDF9F5] to-[#FCE6EC] paw-soft-dots">
        <PawMark className="pointer-events-none absolute -right-8 -bottom-10 h-44 w-44 text-[#4C2A6E]/10 animate-paw-float" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigate('#/')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F4F6A] transition hover:text-[#4C2A6E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>

          <Reveal className="mt-5 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="inline-flex items-center gap-2 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
                <BookOpen className="h-3.5 w-3.5" />
                Pawora Journal
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#211528] sm:text-5xl">
                Pet care{' '}
                <span className="font-accent font-semibold italic text-[#4C2A6E]">guides</span>{' '}
                &amp; tips
              </h1>
              <p className="mt-3 max-w-xl text-base text-[#5F4F6A]">
                Friendly, practical advice for healthier bowls, calmer baths, and happier playtimes
                with your favorite companions.
              </p>
            </div>

            <div className="grid w-full grid-cols-3 rounded-full bg-white p-1 shadow-xs ring-1 ring-[#EDE2DA] sm:inline-flex sm:w-auto sm:self-start">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'cat', label: 'Cats' },
                  { id: 'dog', label: 'Dogs' },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`relative rounded-full px-3 py-2 text-xs font-bold transition sm:px-5 sm:text-sm ${
                      active ? 'text-white' : 'text-[#5F4F6A] hover:text-[#211528]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="guide-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#4C2A6E]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid key={filter} className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((article) => (
            <StaggerItem key={article.id}>
              <motion.article
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                onClick={() => setActiveArticle(article)}
                className="group flex h-full cursor-pointer flex-col overflow-hidden rounded-[28px] border border-[#EDE2DA] bg-white transition-shadow hover:shadow-[0_22px_46px_-22px_rgba(55,28,83,0.34)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FDF0F3]">
                  <img
                    src={article.img}
                    alt={article.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-106"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 font-playful text-[11px] font-semibold uppercase tracking-wide text-[#4C2A6E] shadow-sm">
                    {article.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#8C7F9C]">
                    <span className="capitalize text-[#C94D71]">
                      {article.pet === 'both' ? 'Cats & Dogs' : `${article.pet}s`}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {article.readTime}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-xl font-bold leading-snug text-[#211528] transition group-hover:text-[#4C2A6E]">
                    {article.title}
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#6B5A76]">
                    {article.summary}
                  </p>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-[#4C2A6E]">
                    Read checklist
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.article>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Reader Modal */}
      <AnimatePresence>
        {activeArticle && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
          >
            <motion.button
              type="button"
              aria-label="Close guide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveArticle(null)}
              className="absolute inset-0 bg-[#211528]/55 backdrop-blur-[3px]"
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              className="relative z-10 max-h-[92dvh] w-full max-w-2xl overflow-y-auto rounded-[28px] bg-white shadow-2xl sm:rounded-[32px]"
            >
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Close"
                className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#211528] shadow-md transition hover:bg-[#FCE6EC]"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="aspect-[16/8] w-full overflow-hidden bg-[#FDF0F3]">
                <img
                  src={activeArticle.img}
                  alt={activeArticle.title}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C94D71]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE6EC] px-3 py-1">
                    <Sparkles className="h-3 w-3" />
                    {activeArticle.category}
                  </span>
                  <span className="text-[#8C7F9C]">· {activeArticle.readTime}</span>
                </div>

                <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-[#211528] sm:text-3xl">
                  {activeArticle.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#5F4F6A] sm:text-base">
                  {activeArticle.summary}
                </p>

                <div className="mt-6 space-y-3 rounded-2xl bg-[#FDF9F5] p-5 ring-1 ring-[#EDE2DA]">
                  <p className="font-playful text-xs font-semibold uppercase tracking-[0.15em] text-[#4C2A6E]">
                    Quick Checklist
                  </p>
                  {activeArticle.tips.map((tip) => (
                    <div key={tip} className="flex items-start gap-2.5 text-sm text-[#3E3149]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2E8B64]" />
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveArticle(null)}
                    className="rounded-full border border-[#E2D4CB] px-5 py-2.5 text-sm font-bold text-[#4F445C] transition hover:bg-[#F2ECF8]"
                  >
                    Close guide
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = activeArticle.shopHash;
                      setActiveArticle(null);
                      onNavigate(dest);
                    }}
                    className="cta-shine inline-flex items-center gap-2 rounded-full bg-[#4C2A6E] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#371C53]"
                  >
                    {activeArticle.shopLabel}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

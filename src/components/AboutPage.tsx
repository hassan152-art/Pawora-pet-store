import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { BRAND_PHOTOS } from '../utils/productImages';
import { AnimatedCounter, Reveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { PawMark } from './ProductArt';

interface AboutPageProps {
  onNavigate: (hash: string) => void;
}

const VALUES = [
  {
    icon: ShieldCheck,
    title: 'Vet-Checked Ingredients',
    desc: 'We review every formula for honest proteins, balanced vitamins, and zero harsh fillers before it ever hits our shelf.',
    bg: 'bg-[#FCE6EC]',
    iconColor: 'text-[#C94D71]',
  },
  {
    icon: Leaf,
    title: 'Gentle Botanical Care',
    desc: 'Tear-free shampoos, soothing paw balms, and low-dust litter made for sensitive noses, skin, and home air.',
    bg: 'bg-[#E7F6EF]',
    iconColor: 'text-[#2E8B64]',
  },
  {
    icon: PackageCheck,
    title: 'Freshly Sealed Every Time',
    desc: 'No dusty warehouse leftovers. Each order is hand-inspected for expiry dates, tight seals, and cushioned packing.',
    bg: 'bg-[#F2ECF8]',
    iconColor: 'text-[#4C2A6E]',
  },
  {
    icon: Heart,
    title: 'Designed for Real Homes',
    desc: 'Bowls, beds, collars, and toys that pets adore and pet parents actually feel proud keeping in the living room.',
    bg: 'bg-[#FFF3DC]',
    iconColor: 'text-[#B47209]',
  },
];

const TIMELINE = [
  {
    year: 'Step 01',
    title: 'Small-Batch Curation',
    desc: 'We shortlist essentials across cat & dog nutrition, grooming, and everyday comfort — prioritizing quality over clutter.',
  },
  {
    year: 'Step 02',
    title: 'Studio Quality Check',
    desc: 'Every batch is checked for freshness, seal integrity, safe stitching, and pet-friendly scents before joining our catalog.',
  },
  {
    year: 'Step 03',
    title: 'Warm Doorstep Delivery',
    desc: 'Packed neatly and dispatched within 24 hours across major cities with Cash on Delivery and instant wallet checkout.',
  },
  {
    year: 'Step 04',
    title: 'Ongoing Pet-Parent Care',
    desc: 'Track orders anytime in your account, reorder favorites in seconds, and explore free care guides from our journal.',
  },
];

export function AboutPage({ onNavigate }: AboutPageProps) {
  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-[#EDE2DA] bg-gradient-to-br from-[#FDF4EE] via-[#FDF9F5] to-[#F1E8F8] paw-warm-grid">
        <PawMark className="pointer-events-none absolute -right-10 top-6 h-52 w-52 text-[#E86F8F]/14 animate-paw-float" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigate('#/')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F4F6A] transition hover:text-[#4C2A6E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>

          <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
                <Sparkles className="h-3.5 w-3.5" />
                Our Story
              </p>
              <h1 className="mt-2 text-balance text-3xl font-bold leading-[1.08] text-[#211528] min-[400px]:text-4xl sm:text-5xl lg:text-6xl">
                Made by pet lovers for{' '}
                <span className="font-accent font-semibold italic text-gradient-paw">
                  happier homes
                </span>
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5F4F6A]">
                Pawora began with a simple wish: shopping for your cat or dog should feel just as
                warm, joyful, and trustworthy as coming home to a wagging tail. Instead of
                endless clutter, we handpick 24 everyday favorites we genuinely stand behind.
              </p>

              <div className="mt-7 grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
                <motion.button
                  type="button"
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onNavigate('#/shop')}
                  className="cta-shine inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#4C2A6E] px-7 text-sm font-bold text-white shadow-md transition hover:bg-[#371C53] sm:w-auto"
                >
                  Shop All Essentials
                  <ArrowRight className="h-4 w-4" />
                </motion.button>
                <button
                  type="button"
                  onClick={() => onNavigate('#/contact')}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#DFD2E6] bg-white px-7 text-sm font-bold text-[#211528] transition hover:bg-[#F2ECF8] sm:w-auto"
                >
                  Talk to Our Team
                </button>
              </div>
            </Reveal>

            <Reveal delay={0.12} className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12 sm:gap-4">
                <div className="overflow-hidden rounded-[26px] bg-[#FCE6EC] shadow-lg ring-4 ring-white sm:col-span-7 sm:rounded-[28px]">
                  <img
                    src={BRAND_PHOTOS.about}
                    alt="Happy golden retriever beside Pawora food bag and plush toy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105 sm:aspect-[4/5]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3.5 sm:col-span-5 sm:flex sm:flex-col sm:gap-4">
                  <div className="overflow-hidden rounded-[22px] bg-[#FCE6EC] shadow-md ring-4 ring-white sm:rounded-[24px]">
                    <img
                      src={BRAND_PHOTOS.catWorld}
                      alt="Fluffy cat resting on blush pillow"
                      className="aspect-square w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-center rounded-[22px] bg-[#4C2A6E] p-4 text-white shadow-md sm:rounded-[24px] sm:p-5">
                    <Award className="h-6 w-6 text-[#F6C453]" />
                    <p className="mt-2 font-display text-3xl font-bold text-[#F6C453] sm:mt-3">
                      <AnimatedCounter target={4.9} decimals={1} />
                    </p>
                    <p className="text-xs font-medium text-[#E7DCF2]">Average pet-parent rating</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Metrics Strip */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { num: 15000, suffix: '+', label: 'Orders Delivered' },
            { num: 24, suffix: '', label: 'Curated Studio Picks' },
            { num: 50, suffix: '+', label: 'Cities Reached' },
            { num: 24, suffix: 'h', label: 'Dispatch Guarantee' },
          ].map((stat) => (
            <StaggerItem key={stat.label}>
              <div className="rounded-[26px] border border-[#EDE2DA] bg-white p-6 text-center shadow-xs">
                <p className="font-display text-3xl font-bold text-[#4C2A6E] sm:text-4xl">
                  <AnimatedCounter target={stat.num} suffix={stat.suffix} />
                </p>
                <p className="mt-1.5 font-playful text-xs font-semibold uppercase tracking-wider text-[#6B5A76]">
                  {stat.label}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Core Promises */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Reveal className="mb-10 text-center">
          <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            What We Stand For
          </p>
          <h2 className="mt-1 text-3xl font-bold text-[#211528] sm:text-4xl">
            Four promises behind every{' '}
            <span className="font-accent font-semibold italic text-[#4C2A6E]">Pawora box</span>
          </h2>
        </Reveal>

        <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => {
            const Icon = v.icon;
            return (
              <StaggerItem key={v.title}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="flex h-full flex-col rounded-[28px] border border-[#EDE2DA] bg-white p-6 transition-shadow hover:shadow-[0_20px_40px_-20px_rgba(76,42,110,0.28)]"
                >
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${v.bg} ${v.iconColor}`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-[#211528]">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5A76]">{v.desc}</p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Journey Timeline */}
      <section className="border-y border-[#EDE2DA] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 max-w-2xl">
            <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
              From Shelf to Sofa
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#211528] sm:text-4xl">
              How every product earns its{' '}
              <span className="font-accent font-semibold italic text-[#4C2A6E]">paw stamp</span>
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {TIMELINE.map((t) => (
              <StaggerItem key={t.year}>
                <div className="relative h-full rounded-[26px] bg-[#FDF9F5] p-6 ring-1 ring-[#EDE2DA]">
                  <span className="inline-block rounded-full bg-[#4C2A6E] px-3 py-1 font-playful text-xs font-semibold text-[#F6C453]">
                    {t.year}
                  </span>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#211528]">{t.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B5A76]">{t.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[34px] bg-gradient-to-br from-[#4C2A6E] via-[#3F205D] to-[#2C1443] px-6 py-12 text-center text-white shadow-xl sm:px-12">
            <PawMark className="pointer-events-none absolute -left-8 -bottom-8 h-44 w-44 text-white/10 animate-paw-float" />
            <Truck className="mx-auto h-10 w-10 text-[#F6C453]" />
            <h2 className="mt-4 text-3xl font-bold sm:text-4xl">
              Ready to spoil your{' '}
              <span className="font-accent font-semibold italic text-[#F8B6C8]">best friend?</span>
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#EDE5F8] sm:text-base">
              Explore our curated cat and dog favorites with free delivery over $50.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/cats')}
                className="cta-shine rounded-full bg-[#E86F8F] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#C94D71]"
              >
                Shop Cats
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/dogs')}
                className="cta-shine rounded-full bg-white px-7 py-3 text-sm font-bold text-[#4C2A6E] transition hover:bg-[#F2ECF8]"
              >
                Shop Dogs
              </button>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { BRAND_PHOTOS } from '../utils/productImages';
import { Reveal } from './MotionPrimitives';
import { PawMark } from './ProductArt';

interface PetCategoriesProps {
  catCount: number;
  dogCount: number;
  onNavigate: (hash: string) => void;
}

export function PetCategories({ catCount, dogCount, onNavigate }: PetCategoriesProps) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
      <Reveal className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            Shop by Pet
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
            Pick your{' '}
            <span className="font-accent font-semibold italic text-[#4C2A6E]">furry</span> friend
          </h2>
        </div>
        <p className="max-w-md text-sm text-[#6B5A76]">
          Curated food, gentle grooming care, and everyday playthings tailored to each companion.
        </p>
      </Reveal>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {/* Cat World */}
        <Reveal delay={0.05}>
        <motion.div
          whileHover={{ y: -6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="group relative h-full overflow-hidden rounded-[26px] bg-[#FCE6EC] p-5 ring-1 ring-[#F4CED9] transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(201,77,113,0.42)] sm:rounded-[30px] sm:p-7"
        >
          <PawMark className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 text-[#E86F8F]/20 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />
          <div className="relative grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#C94D71]">
                <span className="tabular-nums">{catCount}</span> essentials
              </p>
              <h3 className="mt-1 text-3xl font-extrabold text-[#211528] sm:text-4xl">
                For Cats
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#5E414C]">
                Salmon kibble, hydrating pouches, clumping litter, velvet beds &amp; feather wands.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(['food', 'care', 'accessories'] as const).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => onNavigate(`#/cats/${sub}`)}
                    className="rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold capitalize text-[#211528] shadow-xs transition hover:bg-[#C94D71] hover:text-white"
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('#/cats')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#211528] transition group-hover:text-[#C94D71]"
              >
                Explore cat shop
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            <div className="sm:col-span-5">
              <div className="overflow-hidden rounded-[22px] bg-white shadow-md ring-2 ring-white/80">
                <img
                  src={BRAND_PHOTOS.catWorld}
                  alt="Fluffy cream British Shorthair cat lounging on blush cushion"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-108"
                />
              </div>
            </div>
          </div>
        </motion.div>
        </Reveal>

        {/* Dog World */}
        <Reveal delay={0.14}>
        <motion.div
          whileHover={{ y: -6 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="group relative h-full overflow-hidden rounded-[26px] bg-[#4C2A6E] p-5 text-white ring-1 ring-[#371C53] transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(55,28,83,0.52)] sm:rounded-[30px] sm:p-7"
        >
          <PawMark className="pointer-events-none absolute -right-6 -top-6 h-32 w-32 text-white/10 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
          <div className="relative grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#F6C453]">
                <span className="tabular-nums">{dogCount}</span> essentials
              </p>
              <h3 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
                For Dogs
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#E7DCF2]">
                Hearty kibble, dental chews, oatmeal shampoos, plush bones &amp; woven leashes.
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {(['food', 'care', 'accessories'] as const).map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    onClick={() => onNavigate(`#/dogs/${sub}`)}
                    className="rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold capitalize text-white transition hover:bg-[#E86F8F] hover:text-white"
                  >
                    {sub}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('#/dogs')}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-white transition group-hover:text-[#F6C453]"
              >
                Explore dog shop
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>

            <div className="sm:col-span-5">
              <div className="overflow-hidden rounded-[22px] bg-[#371C53] shadow-md ring-2 ring-white/25">
                <img
                  src={BRAND_PHOTOS.dogWorld}
                  alt="Smiling golden retriever wearing a plum cotton bandana"
                  className="aspect-[4/3] w-full object-cover object-top transition-transform duration-700 group-hover:scale-108"
                />
              </div>
            </div>
          </div>
        </motion.div>
        </Reveal>
      </div>
    </section>
  );
}

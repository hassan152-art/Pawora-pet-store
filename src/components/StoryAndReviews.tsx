import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Heart, Mail, ShieldCheck, Star, Truck } from 'lucide-react';
import { api } from '../api/client';
import { Reveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { PawMark } from './ProductArt';

const REVIEWS = [
  {
    name: 'Ayesha K.',
    pet: 'Milo · British Shorthair',
    quote:
      'Milo refuses ordinary kibble, but he finishes the Salmon Cat Food bowl every morning. Delivery arrived neatly sealed the very next day.',
  },
  {
    name: 'Hamza R.',
    pet: 'Bruno · Golden Retriever',
    quote:
      'The purple ceramic bowl and plush bone toy look adorable in our kitchen. Paying with JazzCash and tracking my order was super easy.',
  },
  {
    name: 'Sana M.',
    pet: 'Luna & Coco',
    quote:
      'Finally a pet store that feels thoughtful and fresh. The gentle oatmeal shampoo leaves both coats soft without any harsh perfume.',
  },
];

export function StoryAndReviews({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('submitting');
    setMessage('');
    try {
      const res = await api.subscribeNewsletter(email.trim());
      setStatus('done');
      setMessage(
        res.alreadySubscribed
          ? "You're already in the Paw Club — stay tuned for fresh drops!"
          : 'Welcome to the Paw Club! Watch your inbox for new arrivals.'
      );
      setEmail('');
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Could not subscribe right now.');
    }
  };

  return (
    <>
      {/* Brand Story / About */}
      <section id="about" className="scroll-mt-24 border-y border-[#EDE2DA] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <Reveal className="lg:col-span-6">
            <div className="overflow-hidden rounded-[30px] bg-[#FCE6EC] shadow-[0_24px_56px_-22px_rgba(55,28,83,0.34)] ring-4 ring-[#FDF9F5]">
              <img
                src="/images/pawora-about.jpg"
                alt="Happy golden retriever sitting beside Pawora Premium Pet Food bag and plush bone toy"
                className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-[1.04]"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1} className="lg:col-span-6">
            <p className="inline-flex items-center gap-2 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
              <PawMark className="h-4 w-4 text-[#E86F8F]" />
              About Pawora
            </p>
            <h2 className="mt-2 text-balance text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
              Built for{' '}
              <span className="font-accent font-semibold italic text-[#4C2A6E]">happier pets</span>{' '}
              and stress-free pet parents.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#5F4F6A]">
              Every bag of food, bottle of shampoo, and squeaky plush toy on Pawora is chosen with
              simple ingredients, durable stitching, and joyful design in mind — because the companions
              who brighten our homes deserve better than dusty shelves.
            </p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: 'Clean Quality', desc: 'Checked stock & fresh seals' },
                { icon: Heart, title: 'Pet-First Pick', desc: 'Gentle on paws & tummies' },
                { icon: Truck, title: 'Easy Checkout', desc: 'Fast doorstep delivery' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.title}
                    whileHover={{ y: -3 }}
                    className="rounded-2xl bg-[#FDF9F5] p-4 ring-1 ring-[#EDE2DA]"
                  >
                    <Icon className="h-5 w-5 text-[#4C2A6E]" />
                    <p className="mt-2 font-display text-sm font-bold text-[#211528]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#6B5A76]">{item.desc}</p>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/cats')}
                className="cta-shine flex-1 rounded-full bg-[#FCE6EC] px-5 py-2.5 text-sm font-bold text-[#211528] transition hover:bg-[#E86F8F] hover:text-white sm:flex-none sm:px-6"
              >
                Browse Cat Picks
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/dogs')}
                className="cta-shine flex-1 rounded-full bg-[#4C2A6E] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#371C53] sm:flex-none sm:px-6"
              >
                Browse Dog Picks
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/about')}
                className="inline-flex items-center gap-1 px-2 text-sm font-bold text-[#4C2A6E] transition hover:text-[#C94D71]"
              >
                Our Story
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pet Parent Reviews */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <Reveal className="text-center">
          <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
            Happy Homes
          </p>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-[#211528] sm:text-4xl">
            Loved by cats, dogs &amp;{' '}
            <span className="font-accent font-semibold italic text-[#4C2A6E]">their humans</span>
          </h2>
        </Reveal>

        <StaggerGrid className="mt-9 grid grid-cols-1 gap-5 md:grid-cols-3">
          {REVIEWS.map((review) => (
            <StaggerItem key={review.name}>
            <motion.blockquote
              whileHover={{ y: -5 }}
              transition={{ type: 'spring', stiffness: 350, damping: 24 }}
              className="flex h-full flex-col rounded-[26px] border border-[#EDE2DA] bg-white p-6 transition-shadow hover:shadow-[0_18px_36px_-20px_rgba(55,28,83,0.3)]"
            >
              <div className="flex items-center gap-0.5 text-[#F6C453]" aria-label="5 out of 5 stars">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-[#52435D]">
                “{review.quote}”
              </p>
              <footer className="mt-5 border-t border-[#F4ECE6] pt-4">
                <p className="font-playful text-sm font-semibold text-[#211528]">{review.name}</p>
                <p className="text-xs font-semibold text-[#C94D71]">{review.pet}</p>
              </footer>
            </motion.blockquote>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Paw Club Newsletter */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <Reveal>
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#4C2A6E] via-[#432361] to-[#32174B] px-5 py-10 text-center text-white shadow-[0_26px_60px_-24px_rgba(55,28,83,0.55)] sm:rounded-[34px] sm:px-12 sm:py-12">
          <PawMark className="pointer-events-none absolute -left-8 -bottom-8 h-44 w-44 text-white/10 animate-paw-float" />
          <PawMark className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 text-[#E86F8F]/20 animate-paw-float-delayed" />

          <div className="relative mx-auto max-w-xl">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
              <Mail className="h-6 w-6 text-[#F6C453]" />
            </span>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Join the{' '}
              <span className="font-accent font-semibold italic text-[#F8B6C8]">Paw Club</span>
            </h2>
            <p className="mt-2 text-sm text-[#EDE5F8] sm:text-base">
              Get first dibs on fresh food restocks, seasonal toys, and pet care notes. No spam — just pawsome updates.
            </p>

            <form
              onSubmit={handleSubscribe}
              className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address"
                className="h-12 flex-1 rounded-full border border-white/20 bg-white px-5 text-sm text-[#211528] placeholder:text-[#8E819E] focus:outline-none focus:ring-2 focus:ring-[#F6C453]"
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                disabled={status === 'submitting'}
                className="cta-shine h-12 shrink-0 rounded-full bg-[#E86F8F] px-7 text-sm font-bold text-white transition hover:bg-[#C94D71] disabled:opacity-60"
              >
                {status === 'submitting' ? 'Joining...' : 'Subscribe'}
              </motion.button>
            </form>

            {message && (
              <p
                className={`mt-3 inline-flex items-center gap-1.5 text-sm font-medium ${
                  status === 'error' ? 'text-[#FFD1DC]' : 'text-[#E3FCEF]'
                }`}
              >
                {status === 'done' && <CheckCircle2 className="h-4 w-4" />}
                {message}
              </p>
            )}
          </div>
        </div>
        </Reveal>
      </section>
    </>
  );
}

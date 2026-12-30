import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Banknote,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
  Smartphone,
  Truck,
} from 'lucide-react';
import { formatPrice } from '../utils/storeLogic';
import { Reveal, StaggerGrid, StaggerItem } from './MotionPrimitives';
import { PawMark } from './ProductArt';

interface ContactPageProps {
  freeDeliveryThreshold: number;
  deliveryFee: number;
  onNavigate: (hash: string) => void;
  onNotify: (msg: string) => void;
}

const FAQS = [
  {
    q: 'How fast do you deliver across Pakistan?',
    a: 'All in-stock items are inspected, sealed, and dispatched within 24 hours. Major cities like Lahore, Karachi, and Islamabad typically receive orders in 1–3 working days.',
  },
  {
    q: 'Which payment methods are accepted?',
    a: 'You can pay with Cash on Delivery (COD), direct Bank Transfer, JazzCash, or Easypaisa. For wallet and bank transfers, just enter your transaction reference ID during checkout.',
  },
  {
    q: 'How do I unlock free doorstep delivery?',
    a: 'Simply reach the free delivery threshold shown in the promo bar and your cart progress bar automatically updates to Free Delivery.',
  },
  {
    q: 'Can I track my past and current orders?',
    a: 'Yes! Sign in with the email you used at checkout and open your Account modal to view live order statuses (Pending, Confirmed, Shipped, Delivered) and payment verification.',
  },
  {
    q: 'What if an item arrives damaged or opened?',
    a: 'Reach out within 48 hours of delivery with your order number and a quick photo. We will gladly replace or refund any damaged item.',
  },
];

const CITIES = ['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta'];

export function ContactPage({
  freeDeliveryThreshold,
  deliveryFee,
  onNavigate,
  onNotify,
}: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Order Help');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
    onNotify('Message received! Our Pawora team will reply shortly.');
  };

  return (
    <div>
      {/* Header Banner */}
      <section className="relative overflow-hidden border-b border-[#EDE2DA] bg-gradient-to-br from-[#FCE6EC] via-[#FDF9F5] to-[#F2ECF8] paw-warm-grid">
        <PawMark className="pointer-events-none absolute -right-10 -top-6 h-48 w-48 text-[#E86F8F]/16 animate-paw-float" />
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <button
            type="button"
            onClick={() => onNavigate('#/')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5F4F6A] transition hover:text-[#4C2A6E]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>

          <Reveal className="mt-5 max-w-2xl">
            <p className="inline-flex items-center gap-2 font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
              <MessageSquare className="h-3.5 w-3.5" />
              We&apos;re Here to Help
            </p>
            <h1 className="mt-2 text-4xl font-bold tracking-tight text-[#211528] sm:text-5xl">
              Contact &amp;{' '}
              <span className="font-accent font-semibold italic text-[#4C2A6E]">support</span>
            </h1>
            <p className="mt-3 text-base text-[#5F4F6A]">
              Questions about choosing the right food, tracking your parcel, or placing a bulk kit
              order? Send us a quick note — we reply warmly and fast.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Contact Cards */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <StaggerGrid className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Mail,
              title: 'Email Us',
              value: 'hello@paworapets.com',
              sub: 'Replies within 1 business day',
              bg: 'bg-[#FCE6EC] text-[#C94D71]',
            },
            {
              icon: Phone,
              title: 'Call / WhatsApp',
              value: '+92 300 000 0000',
              sub: 'Mon – Sat · 10am to 8pm',
              bg: 'bg-[#F2ECF8] text-[#4C2A6E]',
            },
            {
              icon: MapPin,
              title: 'Coverage',
              value: '50+ Cities',
              sub: 'Nationwide doorstep dispatch',
              bg: 'bg-[#E7F6EF] text-[#2E8B64]',
            },
            {
              icon: Clock,
              title: 'Dispatch Speed',
              value: 'Within 24 Hours',
              sub: `Free over ${formatPrice(freeDeliveryThreshold)}`,
              bg: 'bg-[#FFF3DC] text-[#B47209]',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <motion.div
                  whileHover={{ y: -4 }}
                  className="h-full rounded-[26px] border border-[#EDE2DA] bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
                >
                  <span className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${card.bg}`}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="mt-4 font-playful text-xs font-semibold uppercase tracking-wider text-[#8C7F9C]">
                    {card.title}
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-[#211528] tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6B5A76]">{card.sub}</p>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* Form + Shipping Info */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Form */}
          <Reveal className="lg:col-span-7">
            <div className="rounded-[26px] border border-[#EDE2DA] bg-white p-5 shadow-xs sm:rounded-[32px] sm:p-8">
              <h2 className="font-display text-2xl font-bold text-[#211528] sm:text-3xl">
                Send us a message
              </h2>
              <p className="mt-1 text-sm text-[#6B5A76]">
                Tell us about your pet or order and we&apos;ll get right back to you.
              </p>

              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="mt-8 rounded-3xl bg-[#E7F6EF] p-8 text-center"
                  >
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#2E8B64]" />
                    <h3 className="mt-3 font-display text-2xl font-bold text-[#211528]">
                      Thank you for reaching out!
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-[#496356]">
                      We&apos;ve received your note and a pet care specialist will reply soon.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-5 rounded-full bg-[#4C2A6E] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#371C53]"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onSubmit={handleSubmit}
                    className="mt-6 space-y-4"
                  >
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4F445C]">
                          Your Name
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Ayesha Khan"
                          className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-4 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4F445C]">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-4 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#4F445C]">
                        Topic
                      </label>
                      <select
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        className="h-11 w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-4 text-sm font-medium focus:border-[#4C2A6E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                      >
                        <option value="Order Help">Order Help &amp; Tracking</option>
                        <option value="Nutrition Advice">Cat &amp; Dog Food Advice</option>
                        <option value="Payment Verification">Payment Verification</option>
                        <option value="Wholesale / Bulk">Bulk / Rescue Order</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#4F445C]">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share your order ID, pet breed, or question..."
                        className="w-full rounded-xl border border-[#E2D4CB] bg-[#FDF9F5] px-4 py-3 text-sm focus:border-[#4C2A6E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4C2A6E]/15"
                      />
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="cta-shine inline-flex h-12 items-center gap-2 rounded-full bg-[#4C2A6E] px-7 text-sm font-bold text-white shadow-md transition hover:bg-[#371C53]"
                    >
                      <Send className="h-4 w-4" />
                      Send Message
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>

          {/* Delivery & Payment Info */}
          <Reveal delay={0.1} className="space-y-6 lg:col-span-5">
            <div className="rounded-[30px] bg-[#4C2A6E] p-6 text-white shadow-lg sm:p-7">
              <Truck className="h-7 w-7 text-[#F6C453]" />
              <h3 className="mt-3 font-display text-2xl font-bold">Delivery Zones</h3>
              <p className="mt-1.5 text-sm text-[#E7DCF2]">
                Standard delivery is{' '}
                <strong className="text-white tabular-nums">{formatPrice(deliveryFee)}</strong> —
                automatically free on orders over{' '}
                <strong className="text-[#F6C453] tabular-nums">
                  {formatPrice(freeDeliveryThreshold)}
                </strong>
                .
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {CITIES.map((city) => (
                  <span
                    key={city}
                    className="rounded-full bg-white/14 px-3 py-1 text-xs font-semibold text-white"
                  >
                    {city}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[30px] border border-[#EDE2DA] bg-white p-6 sm:p-7">
              <h3 className="font-display text-xl font-bold text-[#211528]">Accepted Payments</h3>
              <div className="mt-4 space-y-3">
                {[
                  { icon: Banknote, label: 'Cash on Delivery', sub: 'Pay comfortably when it arrives' },
                  { icon: Building2, label: 'Bank Transfer', sub: 'Direct HBL / bank deposit' },
                  { icon: Smartphone, label: 'JazzCash & Easypaisa', sub: 'Fast mobile wallet transfer' },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <div key={m.label} className="flex items-center gap-3 rounded-2xl bg-[#FDF9F5] p-3 ring-1 ring-[#EDE2DA]">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FCE6EC] text-[#C94D71]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-[#211528]">{m.label}</p>
                        <p className="text-xs text-[#6B5A76]">{m.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="border-t border-[#EDE2DA] bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-10 text-center">
            <p className="font-playful text-xs font-semibold uppercase tracking-[0.18em] text-[#C94D71]">
              Quick Answers
            </p>
            <h2 className="mt-1 text-3xl font-bold text-[#211528] sm:text-4xl">
              Frequently asked{' '}
              <span className="font-accent font-semibold italic text-[#4C2A6E]">questions</span>
            </h2>
          </Reveal>

          <div className="space-y-3">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className="overflow-hidden rounded-[22px] border border-[#EDE2DA] bg-[#FDF9F5] transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  >
                    <span className="font-display text-base font-bold leading-snug text-[#211528] sm:text-lg">{faq.q}</span>
                    <ChevronDown
                      className={`h-5 w-5 shrink-0 text-[#4C2A6E] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <p className="px-6 pb-5 text-sm leading-relaxed text-[#5F4F6A]">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

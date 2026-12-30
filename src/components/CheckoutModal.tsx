import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, Copy, X } from 'lucide-react';
import { api } from '../api/client';
import type { CartTotals, PaymentMethod, StoreConfig, TrackedOrder } from '../types/store';
import { COUNTRIES } from '../utils/countries';
import { CurrencySelect, useCurrency } from '../utils/currency';
import { saveOrder, trackingHash, type SavedOrder } from '../utils/myOrders';
import { DELIVERY_HOURS } from '../utils/storeLogic';
import { ReceiptPicker } from './ReceiptPicker';

interface CheckoutModalProps {
  open: boolean;
  totals: CartTotals;
  config: StoreConfig;
  onClose: () => void;
  onOrderPlaced: (order: TrackedOrder) => void;
  onNavigate: (hash: string) => void;
}

const EMPTY = {
  name: '', email: '', phone: '', address: '', area: '', city: '', state: '', postalCode: '',
  country: 'Pakistan',
};
type Field = keyof typeof EMPTY;

const inputClass =
  'h-11 w-full rounded-xl border border-[#E6DAE4] bg-white px-3.5 text-base sm:text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15';
const headingClass = 'mb-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#7856A6]';

export function CheckoutModal({ open, totals, config, onClose, onOrderPlaced, onNavigate }: CheckoutModalProps) {
  const { money, currency } = useCurrency();
  const [form, setForm] = useState(EMPTY);
  const [chosen, setChosen] = useState<PaymentMethod | null>(null);
  const [receipt, setReceipt] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [placed, setPlaced] = useState<{ order: TrackedOrder; saved: SavedOrder } | null>(null);

  useEffect(() => {
    if (open) {
      setError('');
      setPlaced(null);
      setReceipt('');
    }
  }, [open]);

  const payment = chosen && config.methods.includes(chosen) ? chosen : config.methods[0];
  const account = payment ? config.instructions[payment] || '' : '';

  const field = (key: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, wide = false) => (
    <label className={wide ? 'sm:col-span-2' : ''}>
      <span className="mb-1 block text-xs font-bold text-[#4F445C]">{label}</span>
      <input
        required
        {...props}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className={inputClass}
      />
    </label>
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!receipt) {
      setError('Please upload your payment slip picture first.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.createOrder({
        ...form,
        payment: payment || '',
        receipt,
        currency,
        items: totals.items.map(({ product, qty }) => ({ id: product.id, qty })),
      });
      const saved = { id: res.order.id, token: res.token };
      saveOrder(saved);
      setPlaced({ order: res.order, saved });
      onOrderPlaced(res.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Checkout">
          <motion.button
            type="button"
            aria-label="Close checkout"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#261F2E]/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE2E8] bg-[#FFF8FA] px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#261F2E]">
                {placed ? 'Order Received' : 'Checkout'}
              </h2>
              <div className="flex items-center gap-2">
                {!placed && <CurrencySelect className="rounded-full border border-[#E2D4CB] bg-white px-3 py-2" />}
                <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#685D75] hover:bg-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
              {placed ? (
                <div className="py-6 text-center">
                  <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E3FCEF] text-[#2F9E68]">
                    <CheckCircle2 className="h-9 w-9" />
                  </span>
                  <h3 className="mt-4 font-display text-3xl font-bold text-[#261F2E]">
                    Thank you, {placed.order.name.split(' ')[0]}!
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm text-[#685D75]">
                    We received your order <b className="text-[#7856A6]">#{placed.order.id}</b> and payment slip.
                    Once we confirm the payment, your order will be approved and delivered within {DELIVERY_HOURS} hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onNavigate(trackingHash(placed.saved));
                    }}
                    className="mt-6 rounded-full bg-[#4C2A6E] px-8 py-3 text-sm font-bold text-white hover:bg-[#371C53]"
                  >
                    Track my order
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <section>
                    <p className={headingClass}>Your details</p>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {field('name', 'Full Name', { autoComplete: 'name' }, true)}
                      {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
                      {field('phone', 'Phone Number', { type: 'tel', autoComplete: 'tel' })}
                    </div>
                  </section>

                  <section>
                    <p className={headingClass}>Delivery address</p>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {field('address', 'House / Flat no. & Street', { autoComplete: 'address-line1' }, true)}
                      {field('area', 'Area / Block', { autoComplete: 'address-line2' }, true)}
                      {field('city', 'City', { autoComplete: 'address-level2' })}
                      {field('state', 'State / Province', { autoComplete: 'address-level1' })}
                      {field('postalCode', 'Postal Code (optional)', { autoComplete: 'postal-code', required: false })}
                      <label>
                        <span className="mb-1 block text-xs font-bold text-[#4F445C]">Country</span>
                        <select
                          value={form.country}
                          onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                          className={inputClass}
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </section>

                  <div className="rounded-2xl border border-[#EFE2E8] bg-[#FFFBFD] p-4 text-xs text-[#685D75]">
                    <div className="flex justify-between">
                      <span>Items ({totals.itemCount})</span>
                      <span className="font-semibold text-[#261F2E] tabular-nums">{money(totals.subtotal)}</span>
                    </div>
                    <div className="mt-1 flex justify-between">
                      <span>Delivery</span>
                      <span className="font-semibold text-[#261F2E] tabular-nums">
                        {totals.deliveryFee === 0 ? 'Free' : money(totals.deliveryFee)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex justify-between border-t border-[#EFE2E8] pt-2.5 text-base font-bold text-[#261F2E]">
                      <span>Total to pay</span>
                      <span className="font-display text-xl text-[#7856A6] tabular-nums">{money(totals.total)}</span>
                    </div>
                  </div>

                  <section>
                    <p className={headingClass}>Payment</p>
                    <div className="flex flex-wrap gap-2">
                      {config.methods.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setChosen(method)}
                          aria-pressed={payment === method}
                          className={`rounded-full border px-4 py-2 text-sm font-bold ${
                            payment === method ? 'border-[#7856A6] bg-[#7856A6] text-white' : 'border-[#E9DCE4] text-[#261F2E]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 space-y-3 rounded-2xl bg-[#FFF6F9] p-4 ring-1 ring-[#F1DFE7]">
                      <p className="text-xs text-[#4F445C]">
                        1. Send <b>{money(totals.total)}</b> to this account.
                      </p>
                      <div className="flex items-start justify-between gap-3 rounded-xl bg-white p-3 ring-1 ring-[#EDE2DA]">
                        <p className="break-words text-sm font-semibold text-[#261F2E]">{account || 'Payment details are not available yet.'}</p>
                        <button
                          type="button"
                          aria-label="Copy account details"
                          onClick={() => {
                            navigator.clipboard?.writeText(account).then(() => {
                              setCopied(true);
                              window.setTimeout(() => setCopied(false), 1500);
                            }, () => {});
                          }}
                          className="shrink-0 text-[#7856A6]"
                        >
                          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                        </button>
                      </div>
                      <p className="text-xs text-[#4F445C]">2. Upload a picture of the slip.</p>
                      <ReceiptPicker value={receipt} onChange={setReceipt} />
                    </div>
                  </section>

                  {error && (
                    <p role="alert" className="rounded-xl bg-[#FCE4EA] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A47]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading || !payment || totals.itemCount === 0}
                    className="h-12 w-full rounded-full bg-[#4C2A6E] text-sm font-bold text-white shadow-sm transition hover:bg-[#371C53] disabled:opacity-60"
                  >
                    {loading ? 'Placing Order...' : `Place Order · ${money(totals.total)}`}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

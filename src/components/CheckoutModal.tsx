import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Banknote, Building2, CheckCircle2, Smartphone, X } from 'lucide-react';
import { api } from '../api/client';
import type {
  CartTotals,
  Order,
  PaymentMethod,
  PublicUser,
  StoreConfig,
} from '../types/store';
import { formatPrice } from '../utils/storeLogic';

interface CheckoutModalProps {
  open: boolean;
  user: PublicUser | null;
  totals: CartTotals;
  config: StoreConfig;
  onClose: () => void;
  onOrderPlaced: (order: Order) => void;
}

const METHOD_META: Record<PaymentMethod, { icon: typeof Banknote; sub: string }> = {
  COD: { icon: Banknote, sub: 'Pay cash at your doorstep' },
  'Bank Transfer': { icon: Building2, sub: 'Direct bank deposit' },
  JazzCash: { icon: Smartphone, sub: 'Mobile wallet transfer' },
  Easypaisa: { icon: Smartphone, sub: 'Mobile wallet transfer' },
};

export function CheckoutModal({
  open,
  user,
  totals,
  config,
  onClose,
  onOrderPlaced,
}: CheckoutModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState<PaymentMethod>('COD');
  const [txn, setTxn] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Order | null>(null);

  useEffect(() => {
    if (open) {
      setError('');
      setConfirmed(null);
      setTxn('');
      if (user) {
        setName((prev) => prev || user.name);
        setPhone((prev) => prev || user.phone);
      }
    }
  }, [open, user]);

  const instruction = payment !== 'COD' ? config.instructions[payment] || '' : '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.createOrder({
        name: name.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        payment,
        txn: txn.trim(),
        items: totals.items.map(({ product, qty }) => ({ id: product.id, qty })),
      });
      setConfirmed(res.order);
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
            <div className="flex items-center justify-between border-b border-[#EFE2E8] bg-[#FFF8FA] px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#261F2E]">
                {confirmed ? 'Order Confirmed' : 'Checkout'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#685D75] hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
              {confirmed ? (
                <div className="py-6 text-center">
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                    className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E3FCEF] text-[#2F9E68]"
                  >
                    <CheckCircle2 className="h-9 w-9" />
                  </motion.div>
                  <h3 className="mt-4 font-display text-3xl font-bold text-[#261F2E]">
                    Thank you, {confirmed.name.split(' ')[0]}!
                  </h3>
                  <p className="mt-1.5 text-sm text-[#685D75]">
                    Your order <span className="font-bold text-[#7856A6] tabular-nums">#{confirmed.id}</span> is saved and being prepared for dispatch.
                  </p>

                  <div className="mx-auto mt-6 max-w-md rounded-2xl border border-[#EFE2E8] bg-[#FFFBFD] p-4 text-left text-sm">
                    <div className="flex justify-between text-[#685D75]">
                      <span>Payment</span>
                      <span className="font-semibold text-[#261F2E]">{confirmed.payment}</span>
                    </div>
                    {confirmed.txn && (
                      <div className="mt-1 flex justify-between text-[#685D75]">
                        <span>Transaction ID</span>
                        <span className="font-semibold text-[#261F2E] tabular-nums">
                          {confirmed.txn}
                        </span>
                      </div>
                    )}
                    <div className="mt-1 flex justify-between text-[#685D75]">
                      <span>Deliver to</span>
                      <span className="font-semibold text-[#261F2E]">{confirmed.city}</span>
                    </div>
                    <div className="mt-3 flex justify-between border-t border-[#EFE2E8] pt-3 font-bold text-[#261F2E]">
                      <span>Total</span>
                      <span className="font-display text-lg tabular-nums">
                        {formatPrice(confirmed.total)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-full bg-[#7856A6] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#5E3E8C]"
                  >
                    Back to Pawora
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#4F445C]">Full Name</label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Recipient name"
                        className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#4F445C]">Phone Number</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0300-1234567"
                        className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#4F445C]">City</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Lahore / Karachi / Islamabad"
                        className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-[#4F445C]">
                        Delivery Address
                      </label>
                      <input
                        type="text"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="House, street, area"
                        className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                      />
                    </div>
                  </div>

                  {/* Payment methods */}
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#7856A6]">
                      Payment Method
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {config.methods.map((method) => {
                        const meta = METHOD_META[method] || { icon: Banknote, sub: '' };
                        const Icon = meta.icon;
                        const active = payment === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            onClick={() => setPayment(method)}
                            className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition ${
                              active
                                ? 'border-[#7856A6] bg-[#F6F0FC] ring-1 ring-[#7856A6]'
                                : 'border-[#E9DCE4] bg-white hover:border-[#CBBCD7]'
                            }`}
                          >
                            <span
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                active ? 'bg-[#7856A6] text-white' : 'bg-[#FCE4EA] text-[#7856A6]'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <div>
                              <p className="text-sm font-bold text-[#261F2E]">{method}</p>
                              <p className="text-[11px] text-[#685D75]">{meta.sub}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {payment !== 'COD' && (
                      <div className="mt-3 rounded-2xl bg-[#FFF6F9] p-4 ring-1 ring-[#F1DFE7]">
                        <p className="text-xs font-bold text-[#5E3E8C]">Transfer Details</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#4F445C]">{instruction}</p>
                        <label className="mt-3 block text-xs font-bold text-[#4F445C]">
                          Transaction / Reference ID
                        </label>
                        <input
                          type="text"
                          required
                          value={txn}
                          onChange={(e) => setTxn(e.target.value)}
                          placeholder="Enter transfer reference ID"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E6DAE4] bg-white px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                        />
                      </div>
                    )}
                  </div>

                  {/* Order summary */}
                  <div className="rounded-2xl border border-[#EFE2E8] bg-[#FFFBFD] p-4">
                    <div className="flex justify-between text-xs text-[#685D75]">
                      <span>Items ({totals.itemCount})</span>
                      <span className="font-semibold text-[#261F2E] tabular-nums">
                        {formatPrice(totals.subtotal)}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between text-xs text-[#685D75]">
                      <span>Delivery</span>
                      <span className="font-semibold text-[#261F2E] tabular-nums">
                        {totals.deliveryFee === 0 ? 'Free' : formatPrice(totals.deliveryFee)}
                      </span>
                    </div>
                    <div className="mt-2.5 flex justify-between border-t border-[#EFE2E8] pt-2.5 text-base font-bold text-[#261F2E]">
                      <span>Total Payable</span>
                      <span className="font-display text-xl text-[#7856A6] tabular-nums">
                        {formatPrice(totals.total)}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <p className="rounded-xl bg-[#FCE4EA] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A47]">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="h-12 w-full rounded-full bg-[#4C2A6E] text-sm font-bold text-white shadow-sm transition hover:bg-[#371C53] disabled:opacity-60"
                  >
                    {loading ? 'Placing Order...' : `Place Order · ${formatPrice(totals.total)}`}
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

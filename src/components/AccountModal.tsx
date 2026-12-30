import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  LogOut,
  Package,
  Shield,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { Order, OrderStatus, PublicUser } from '../types/store';
import { formatPrice } from '../utils/storeLogic';

interface AccountModalProps {
  open: boolean;
  user: PublicUser | null;
  onClose: () => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
}

const STATUS_BADGE: Record<OrderStatus, string> = {
  Pending: 'bg-[#FFF3DC] text-[#B47209]',
  Confirmed: 'bg-[#E8F1FD] text-[#245DA8]',
  Shipped: 'bg-[#F2ECF8] text-[#4C2A6E]',
  Delivered: 'bg-[#E7F6EF] text-[#2E8B64]',
  Cancelled: 'bg-[#FCE6EC] text-[#B83B5E]',
};

export function AccountModal({ open, user, onClose, onLogout, onOpenAdmin }: AccountModalProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !user) return;
    setLoading(true);
    api
      .getMyOrders()
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [open, user]);

  const summary = useMemo(() => {
    const activeCount = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Confirmed' || o.status === 'Shipped'
    ).length;
    const totalSpent = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.total, 0);
    return { total: orders.length, activeCount, totalSpent };
  }, [orders]);

  return (
    <AnimatePresence>
      {open && user && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="My account dashboard"
        >
          <motion.button
            type="button"
            aria-label="Close account modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#261F2E]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] bg-white shadow-2xl"
          >
            {/* Header banner */}
            <div className="relative flex items-center justify-between gap-3 bg-gradient-to-r from-[#4C2A6E] to-[#371C53] px-5 py-5 text-white sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 font-display text-xl font-bold text-[#F6C453]">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-xl font-bold sm:text-2xl">
                    {user.name}
                  </h2>
                  <p className="truncate text-xs font-medium text-[#E7DCF2]">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white transition hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              {/* Customer mini dashboard stats */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                <div className="rounded-2xl bg-[#FDF9F5] p-3 text-center ring-1 ring-[#EDE2DA] sm:p-4 sm:text-left">
                  <ShoppingBag className="mx-auto h-4 w-4 text-[#4C2A6E] sm:mx-0" />
                  <p className="mt-1.5 font-display text-xl font-bold text-[#211528] tabular-nums sm:text-2xl">
                    {summary.total}
                  </p>
                  <p className="text-[11px] font-semibold text-[#6B5A76]">Orders</p>
                </div>
                <div className="rounded-2xl bg-[#FFF3DC]/60 p-3 text-center ring-1 ring-[#F5DFB0] sm:p-4 sm:text-left">
                  <Clock className="mx-auto h-4 w-4 text-[#B47209] sm:mx-0" />
                  <p className="mt-1.5 font-display text-xl font-bold text-[#211528] tabular-nums sm:text-2xl">
                    {summary.activeCount}
                  </p>
                  <p className="text-[11px] font-semibold text-[#6B5A76]">Active</p>
                </div>
                <div className="rounded-2xl bg-[#E7F6EF]/75 p-3 text-center ring-1 ring-[#C2E5D4] sm:p-4 sm:text-left">
                  <CheckCircle2 className="mx-auto h-4 w-4 text-[#2E8B64] sm:mx-0" />
                  <p className="mt-1.5 truncate font-display text-lg font-bold text-[#211528] tabular-nums sm:text-2xl">
                    {formatPrice(summary.totalSpent)}
                  </p>
                  <p className="text-[11px] font-semibold text-[#6B5A76]">Total Spent</p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 font-playful text-sm font-semibold text-[#211528]">
                <Package className="h-4 w-4 text-[#4C2A6E]" />
                Order History
              </div>

              {loading ? (
                <div className="mt-3 space-y-3">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-24 animate-pulse rounded-2xl bg-[#F5EEF8]" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-[#E2D4E6] bg-[#FFFBFD] px-4 py-10 text-center">
                  <Truck className="mx-auto h-8 w-8 text-[#CBBAD2]" />
                  <p className="mt-2 font-playful text-sm font-semibold text-[#211528]">
                    No orders yet
                  </p>
                  <p className="mt-1 text-xs text-[#685D75]">
                    Once you place an order, live tracking updates will appear right here.
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#EDE2DA] bg-[#FDF9F5] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display text-base font-bold text-[#211528] tabular-nums">
                          Order #{order.id}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 font-playful text-[11px] font-semibold ${
                              STATUS_BADGE[order.status]
                            }`}
                          >
                            {order.status}
                          </span>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              order.pay_status === 'Paid'
                                ? 'bg-[#E7F6EF] text-[#2E8B64]'
                                : 'bg-[#F2ECF8] text-[#5F4F6A]'
                            }`}
                          >
                            {order.pay_status}
                          </span>
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-[#6B5A76]">
                        {new Date(order.created).toLocaleDateString()} · {order.payment} ·{' '}
                        {order.city}
                      </p>
                      <ul className="mt-2.5 space-y-1 border-t border-[#EDE2DA] pt-2.5 text-xs text-[#4F445C]">
                        {order.items.map((item, idx) => (
                          <li key={`${order.id}-${idx}`} className="flex justify-between gap-2">
                            <span className="min-w-0 truncate">
                              {item.qty}× {item.name}
                            </span>
                            <span className="shrink-0 font-semibold tabular-nums">
                              {formatPrice(item.price * item.qty)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-2.5 flex justify-between border-t border-[#EDE2DA] pt-2 text-sm font-bold text-[#211528]">
                        <span>Total</span>
                        <span className="font-display text-base tabular-nums text-[#4C2A6E]">
                          {formatPrice(order.total)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="flex flex-col-reverse gap-2 border-t border-[#EFE2E8] bg-[#FDF9F5] px-4 py-3.5 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
              {user.role === 'admin' ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdmin();
                  }}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#4C2A6E] px-5 text-sm font-bold text-white transition hover:bg-[#371C53]"
                >
                  <Shield className="h-4 w-4" />
                  Open Admin Portal
                </button>
              ) : (
                <span className="hidden sm:inline" />
              )}

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-[#E2D4CB] bg-white px-5 text-sm font-bold text-[#211528] transition hover:bg-[#FCE6EC] hover:text-[#B83B5E]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

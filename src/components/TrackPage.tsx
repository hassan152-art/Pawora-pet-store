import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, PackageCheck, XCircle } from 'lucide-react';
import { api } from '../api/client';
import type { TrackedOrder } from '../types/store';
import { formatMoney } from '../utils/currency';
import { readSavedOrders, saveOrder, trackingHash } from '../utils/myOrders';
import { DELIVERY_HOURS } from '../utils/storeLogic';

interface TrackPageProps {
  id?: number;
  token?: string;
  onNavigate: (hash: string) => void;
}

function statusView(order: TrackedOrder) {
  if (order.status === 'Cancelled') {
    return { icon: XCircle, tone: 'bg-[#FCE6EC] text-[#B83B5E]', title: 'Order cancelled', text: 'Please contact us if you have any questions.' };
  }
  if (order.status === 'Delivered') {
    return { icon: PackageCheck, tone: 'bg-[#E7F6EF] text-[#2E8B64]', title: 'Delivered', text: 'Your parcel has been delivered. Thank you!' };
  }
  if (order.status === 'Confirmed' || order.status === 'Shipped') {
    const by = order.approvedAt
      ? new Date(new Date(order.approvedAt).getTime() + DELIVERY_HOURS * 3600_000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
      : '';
    return {
      icon: CheckCircle2,
      tone: 'bg-[#E7F6EF] text-[#2E8B64]',
      title: order.status === 'Shipped' ? 'On the way' : 'Order confirmed',
      text: `Your order will be delivered to your doorstep within ${DELIVERY_HOURS} hours${by ? ` (by ${by})` : ''}. Pay in cash when it arrives.`,
    };
  }
  return { icon: Clock, tone: 'bg-[#FFF3DC] text-[#B47209]', title: 'Order received', text: 'This page updates as soon as we confirm your order.' };
}

export function TrackPage({ id, token, onNavigate }: TrackPageProps) {
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    if (!id || !token) return;
    api.trackOrder(id, token).then(
      (o) => {
        setOrder(o);
        setError('');
        saveOrder({ id, token });
      },
      (err) => setError(err instanceof Error ? err.message : 'Could not load the order.')
    );
  }, [id, token]);

  useEffect(() => {
    setOrder(null);
    setError('');
    load();
    const timer = window.setInterval(load, 20000);
    return () => window.clearInterval(timer);
  }, [load]);

  const saved = readSavedOrders();

  if (!id || !token) {
    return (
      <section className="mx-auto max-w-xl px-4 py-12">
        <h1 className="font-display text-3xl font-bold">Track your order</h1>
        {saved.length === 0 ? (
          <p className="mt-3 text-sm text-[#685D75]">No orders have been placed from this device yet.</p>
        ) : (
          <div className="mt-5 space-y-2.5">
            {saved.map((o) => (
              <button key={o.id} type="button" onClick={() => onNavigate(trackingHash(o))} className="flex w-full justify-between rounded-2xl border border-[#EDE2DA] bg-white p-4 text-sm font-bold">
                <span>Order #{o.id}</span>
                <span className="text-[#4C2A6E]">View status →</span>
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (!order) {
    return <p className="mx-auto max-w-xl px-4 py-16 text-center text-sm text-[#685D75]">{error || 'Loading your order…'}</p>;
  }

  const view = statusView(order);
  const Icon = view.icon;

  return (
    <section className="mx-auto max-w-xl space-y-4 px-4 py-10">
      <div className="rounded-[24px] border border-[#EDE2DA] bg-white p-6 text-center" role="status">
        <span className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${view.tone}`}>
          <Icon className="h-8 w-8" />
        </span>
        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#8C7F9C]">Order #{order.id}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">{view.title}</h1>
        <p className="mt-2 text-sm text-[#685D75]">{view.text}</p>
      </div>

      <div className="rounded-[24px] border border-[#EDE2DA] bg-white p-5 text-sm">
        {order.items.map((it) => (
          <p key={it.productId} className="flex justify-between gap-3 py-0.5">
            <span>{it.qty}× {it.name}</span>
          </p>
        ))}
        <p className="mt-3 flex justify-between border-t border-[#EDE2DA] pt-3 font-bold">
          <span>Total ({order.payment})</span>
          <span>{formatMoney(order.totalLocal, order.currency)}</span>
        </p>
        <p className="mt-3 text-xs text-[#685D75]">
          Deliver to: {[order.address, order.area, order.city, order.state, order.postalCode, order.country].filter(Boolean).join(', ')}
        </p>
      </div>
      <p className="text-center text-xs text-[#8C7F9C]">Keep this page's link to check your order from any device.</p>
    </section>
  );
}

import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../api/client';
import type { Order, OrderStatus, PayStatus } from '../types/store';
import { trackingHash } from '../utils/myOrders';
import { DELIVERY_HOURS } from '../utils/storeLogic';

interface OrderReviewProps {
  order: Order;
  onDecide: (patch: { status?: OrderStatus; pay_status?: PayStatus }) => void;
}

/** Admin: view the payment slip, approve or reject, then tell the customer. */
export function OrderReview({ order, onDecide }: OrderReviewProps) {
  const [slip, setSlip] = useState('');
  const [error, setError] = useState('');

  const openSlip = () => {
    setError('');
    api.getReceipt(order.id).then(
      (r) => setSlip(r.receipt),
      (err) => setError(err instanceof Error ? err.message : 'Could not load the slip.')
    );
  };

  const link = `${window.location.origin}/${trackingHash(order)}`;
  const message =
    order.pay_status === 'Paid'
      ? `Hi ${order.name}, your payment for Pawora order #${order.id} is approved. It will be delivered within ${DELIVERY_HOURS} hours. Track: ${link}`
      : `Hi ${order.name}, we could not verify the payment for Pawora order #${order.id}. Please upload the slip again: ${link}`;
  // Local Pakistani numbers (03xx...) need the country code for WhatsApp.
  let phone = order.phone.replace(/\D/g, '').replace(/^00/, '');
  if (order.country === 'Pakistan' && phone.startsWith('0')) phone = `92${phone.slice(1)}`;

  const button = 'rounded-full px-3 py-1.5 text-xs font-bold';

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <button type="button" onClick={openSlip} className={`${button} bg-[#F2ECF8] text-[#4C2A6E]`}>
        View slip
      </button>
      {order.pay_status !== 'Unpaid' && (
        <>
          <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={`${button} bg-[#E7F6EF] text-[#2E8B64]`}>
            WhatsApp customer
          </a>
          <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Pawora order #${order.id}`)}&body=${encodeURIComponent(message)}`} className={`${button} bg-[#E8F1FD] text-[#245DA8]`}>
            Email
          </a>
        </>
      )}
      {error && <span className="text-xs font-semibold text-[#9E2A47]">{error}</span>}

      {slip && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label={`Payment slip for order ${order.id}`}>
          <div className="flex max-h-[92dvh] w-full max-w-md flex-col rounded-3xl bg-white p-4">
            <div className="flex items-center justify-between">
              <p className="font-bold">Order #{order.id} · payment slip</p>
              <button type="button" onClick={() => setSlip('')} aria-label="Close slip">
                <X className="h-5 w-5" />
              </button>
            </div>
            <img src={slip} alt="Payment slip" className="mt-3 min-h-0 flex-1 rounded-xl object-contain" />
            <p className="mt-2 text-xs text-[#6B5A76]">Check your bank / wallet first: approve only after the money has arrived.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => { onDecide({ pay_status: 'Rejected' }); setSlip(''); }} className="h-11 rounded-full bg-[#FCE6EC] text-sm font-bold text-[#B83B5E]">
                Reject
              </button>
              <button type="button" onClick={() => { onDecide({ pay_status: 'Paid' }); setSlip(''); }} className="h-11 rounded-full bg-[#2E8B64] text-sm font-bold text-white">
                Approve payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

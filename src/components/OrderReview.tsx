import type { Order, OrderStatus, PayStatus } from '../types/store';
import { trackingHash } from '../utils/myOrders';
import { DELIVERY_HOURS } from '../utils/storeLogic';

interface OrderReviewProps {
  order: Order;
  onDecide: (patch: { status?: OrderStatus; pay_status?: PayStatus }) => void;
}

/** Admin: confirm or cancel a cash order, note the cash, and tell the customer. */
export function OrderReview({ order, onDecide }: OrderReviewProps) {
  const link = `${window.location.origin}/${trackingHash(order)}`;
  const message =
    order.status === 'Cancelled'
      ? `Hi ${order.name}, your Pawora order #${order.id} has been cancelled. Details: ${link}`
      : `Hi ${order.name}, your Pawora order #${order.id} is confirmed. It will be delivered within ${DELIVERY_HOURS} hours, cash on delivery. Track: ${link}`;
  // Local Pakistani numbers (03xx...) need the country code for WhatsApp.
  let phone = order.phone.replace(/\D/g, '').replace(/^00/, '');
  if (order.country === 'Pakistan' && phone.startsWith('0')) phone = `92${phone.slice(1)}`;

  const button = 'rounded-full px-3 py-1.5 text-xs font-bold';

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {order.status === 'Pending' && (
        <>
          <button type="button" onClick={() => onDecide({ status: 'Confirmed' })} className={`${button} bg-[#2E8B64] text-white`}>
            Confirm order
          </button>
          <button type="button" onClick={() => onDecide({ status: 'Cancelled' })} className={`${button} bg-[#FCE6EC] text-[#B83B5E]`}>
            Cancel
          </button>
        </>
      )}
      {order.status !== 'Pending' && order.status !== 'Cancelled' && order.pay_status === 'Unpaid' && (
        <button type="button" onClick={() => onDecide({ pay_status: 'Paid' })} className={`${button} bg-[#F2ECF8] text-[#4C2A6E]`}>
          Cash received
        </button>
      )}
      {order.status !== 'Pending' && (
        <>
          <a href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className={`${button} bg-[#E7F6EF] text-[#2E8B64]`}>
            WhatsApp customer
          </a>
          <a href={`mailto:${order.email}?subject=${encodeURIComponent(`Pawora order #${order.id}`)}&body=${encodeURIComponent(message)}`} className={`${button} bg-[#E8F1FD] text-[#245DA8]`}>
            Email
          </a>
        </>
      )}
    </div>
  );
}

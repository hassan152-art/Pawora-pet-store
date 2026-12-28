// Guests have no account, so this browser remembers the orders it placed.
export interface SavedOrder {
  id: number;
  token: string;
}

const KEY = 'pawora_my_orders';

export function readSavedOrders(): SavedOrder[] {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((o) => o && o.id && o.token) : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: SavedOrder): void {
  try {
    const rest = readSavedOrders().filter((o) => o.id !== order.id);
    window.localStorage.setItem(KEY, JSON.stringify([order, ...rest].slice(0, 20)));
  } catch {
    // storage blocked: the tracking link still works
  }
}

export const trackingHash = (o: SavedOrder) => `#/track/${o.id}/${o.token}`;

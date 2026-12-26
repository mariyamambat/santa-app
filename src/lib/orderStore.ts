import { MOCK_FLASH_DROPS, MOCK_VENDORS } from '@/data/mockDrops';
import type { FlashDropWithVendor, OrderStatus, PickupOrder } from '@/types/santa';

const STORAGE_KEY = 'santa_buyer_orders_v1';

export interface StoredOrder extends PickupOrder {
  originalPriceInr: number;
  dropPriceInr: number;
  savedInr: number;
}

const DEFAULT_ORDERS: StoredOrder[] = [
  {
    id: 'ord-9001',
    dropId: 'drop-101',
    buyerName: 'Aarav Menon',
    buyerPhone: '+91 99001 23456',
    quantity: 1,
    originalPriceInr: 299,
    dropPriceInr: 89,
    totalPaidInr: 89,
    savedInr: 210,
    pickupCode: '4821',
    status: 'RESERVED',
    createdAt: new Date(Date.now() - 10 * 60_000).toISOString(),
  },
  {
    id: 'ord-8990',
    dropId: 'drop-103',
    buyerName: 'Aarav Menon',
    buyerPhone: '+91 99001 23456',
    quantity: 1,
    originalPriceInr: 560,
    dropPriceInr: 195,
    totalPaidInr: 195,
    savedInr: 365,
    pickupCode: '7314',
    status: 'PICKED_UP',
    createdAt: new Date(Date.now() - 24 * 60 * 60_000).toISOString(),
    pickedUpAt: new Date(Date.now() - 22 * 60 * 60_000).toISOString(),
  },
];

export function loadOrders(): StoredOrder[] {
  if (typeof window === 'undefined') return DEFAULT_ORDERS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ORDERS));
      return DEFAULT_ORDERS;
    }
    const parsed = JSON.parse(raw) as StoredOrder[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ORDERS;
  } catch {
    return DEFAULT_ORDERS;
  }
}

export function saveOrders(orders: StoredOrder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function createOrder(params: {
  drop: FlashDropWithVendor;
  quantity: number;
}): StoredOrder {
  const { drop, quantity } = params;
  const order: StoredOrder = {
    id: `ord-${Math.floor(1000 + Math.random() * 9000)}`,
    dropId: drop.id,
    buyerName: 'Aarav Menon',
    buyerPhone: '+91 99001 23456',
    quantity,
    originalPriceInr: drop.originalPriceInr,
    dropPriceInr: drop.dropPriceInr,
    totalPaidInr: drop.dropPriceInr * quantity,
    savedInr: (drop.originalPriceInr - drop.dropPriceInr) * quantity,
    pickupCode: String(Math.floor(1000 + Math.random() * 9000)),
    status: 'RESERVED',
    createdAt: new Date().toISOString(),
  };

  const existing = loadOrders();
  saveOrders([order, ...existing]);
  return order;
}

export function getOrderById(id: string): StoredOrder | undefined {
  return loadOrders().find((o) => o.id === id);
}

export function updateOrderStatus(id: string, status: OrderStatus): StoredOrder[] {
  const updated = loadOrders().map((order) =>
    order.id === id
      ? {
          ...order,
          status,
          pickedUpAt:
            status === 'PICKED_UP' ? new Date().toISOString() : order.pickedUpAt,
        }
      : order,
  );
  saveOrders(updated);
  return updated;
}

export function getDropForOrder(dropId: string): FlashDropWithVendor | undefined {
  const drop = MOCK_FLASH_DROPS.find((d) => d.id === dropId);
  if (!drop) return undefined;
  const vendor = MOCK_VENDORS.find((v) => v.id === drop.vendorId);
  if (!vendor) return undefined;
  return { ...drop, vendor };
}

export type Neighborhood = 'Koramangala' | 'Indiranagar' | 'HSR Layout';

export type VendorCategory =
  | 'Bakery'
  | 'Cafe'
  | 'Sweet Shop'
  | 'Fruits & Veg'
  | 'Meals';

export type ConditionTag =
  | 'Fresh Lot'
  | 'Baked This Morning'
  | 'Ripe · Best used today'
  | "Kitchen's Pick"
  | 'Closing Deal';

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  neighborhood: Neighborhood;
  address: string;
  landmark: string;
  pickupInstructions: string;
  rating: number;
  distanceMeters: number;
  isVerified: boolean;
  phone: string;
}

export interface FlashDrop {
  id: string;
  vendorId: string;
  title: string;
  description: string;
  category: VendorCategory;
  originalPriceInr: number;
  dropPriceInr: number;
  discountPercent: number;
  totalQuantity: number;
  remainingQuantity: number;
  /** Shown on Buyer Home Feed: clean, appetizing curated photography */
  curatedImageUrl: string;
  /** Shown on Buyer Checkout / Detail screen as "Live Batch Photo" */
  liveBatchPhotoUrl: string;
  conditionTag: ConditionTag;
  vendorBatchNote: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  /** ISO timestamp when the flash drop closes */
  expiresAt: string;
  isFeatured: boolean;
  createdAt: string;
}

export type OrderStatus = 'RESERVED' | 'PICKED_UP' | 'EXPIRED';

export interface PickupOrder {
  id: string;
  dropId: string;
  buyerName: string;
  buyerPhone: string;
  quantity: number;
  totalPaidInr: number;
  /** 4-digit verification PIN shown at self-pickup counter */
  pickupCode: string;
  status: OrderStatus;
  createdAt: string;
  pickedUpAt?: string;
}

export interface FlashDropWithVendor extends FlashDrop {
  vendor: Vendor;
}

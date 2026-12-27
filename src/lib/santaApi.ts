import { LIVE_BATCH_BUCKET, supabase } from '@/lib/supabase';
import type { StoredOrder } from '@/lib/orderStore';
import type {
  ConditionTag,
  FlashDropWithVendor,
  Neighborhood,
  VendorCategory,
} from '@/types/santa';
import type {
  DropMode,
  VendorCondition,
  VendorDropItem,
} from '@/components/vendor/QuickPostView';

export type DbShopCategory = 'bakery' | 'cafe' | 'sweets' | 'produce' | 'meals';

export interface VendorShop {
  id: string;
  ownerId: string;
  name: string;
  category: DbShopCategory;
  neighborhood: string;
  mapsUrl: string | null;
  fssaiNumber: string | null;
  rating: number;
}

const CATEGORY_MAP: Record<DbShopCategory, VendorCategory> = {
  bakery: 'Bakery',
  cafe: 'Cafe',
  sweets: 'Sweet Shop',
  produce: 'Fruits & Veg',
  meals: 'Meals',
};

interface DbShopRow {
  id: string;
  name: string;
  category: DbShopCategory;
  neighborhood: string;
  maps_url: string | null;
  rating: number;
}

interface DbDealRow {
  id: string;
  shop_id: string;
  listing_type: 'kitchen_pick' | 'exact_item';
  title: string;
  curated_image_url: string;
  live_photo_url: string | null;
  condition_tag: VendorCondition;
  vendor_note: string | null;
  original_price: number;
  flash_price: number;
  quantity_total: number;
  quantity_left: number;
  pickup_window: string;
  expires_at: string;
  is_active: boolean;
  created_at: string;
  shops?: DbShopRow | null;
}

interface DbOrderRow {
  id: string;
  deal_id: string;
  shop_id: string;
  quantity: number;
  total_price: number;
  pickup_pin: string;
  status: 'pending' | 'paid' | 'ready' | 'redeemed' | 'cancelled';
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  issue_photo_url: string | null;
  issue_note: string | null;
  created_at: string;
  deals?: DbDealRow | null;
  shops?: DbShopRow | null;
}

function mapDbDealToUi(row: DbDealRow): FlashDropWithVendor {
  const shop = row.shops;
  const category = shop ? CATEGORY_MAP[shop.category] : 'Bakery';
  const [winStart = '8:00 PM', winEnd = '9:30 PM'] = row.pickup_window
    .split(/[–-]/)
    .map((s) => s.trim());

  const discountPercent = Math.max(
    1,
    Math.round(
      ((row.original_price - row.flash_price) / row.original_price) * 100,
    ),
  );

  return {
    id: row.id,
    vendorId: row.shop_id,
    title: row.title,
    description:
      row.vendor_note ||
      'Freshly prepared batch available for strict self-pickup before closing.',
    category,
    originalPriceInr: row.original_price,
    dropPriceInr: row.flash_price,
    discountPercent,
    totalQuantity: row.quantity_total,
    remainingQuantity: row.quantity_left,
    curatedImageUrl: row.curated_image_url,
    liveBatchPhotoUrl: row.live_photo_url || row.curated_image_url,
    conditionTag: row.condition_tag as ConditionTag,
    vendorBatchNote:
      row.vendor_note || 'Packed fresh today — ready at the pickup counter.',
    pickupWindowStart: winStart,
    pickupWindowEnd: winEnd,
    expiresAt: row.expires_at,
    isFeatured: discountPercent >= 60,
    createdAt: row.created_at,
    vendor: {
      id: shop?.id ?? row.shop_id,
      name: shop?.name ?? 'Santa Partner Kitchen',
      category,
      neighborhood: (shop?.neighborhood as Neighborhood) ?? 'Indiranagar',
      address: `${shop?.neighborhood ?? 'Indiranagar'}, Bengaluru`,
      landmark: 'Show Santa Pass at counter',
      pickupInstructions: 'Show your 4-digit Santa PIN at the main counter.',
      rating: Number(shop?.rating ?? 4.8),
      distanceMeters: 450,
      isVerified: true,
      phone: '+91 98450 11223',
    },
  };
}

function mapDbOrderToUi(row: DbOrderRow): StoredOrder {
  const deal = row.deals;
  const orig = deal?.original_price ?? Math.round(row.total_price * 2.5);
  const flash = deal?.flash_price ?? Math.round(row.total_price / row.quantity);

  return {
    id: row.id,
    dropId: row.deal_id,
    buyerName: 'Santa Buyer',
    buyerPhone: '',
    quantity: row.quantity,
    originalPriceInr: orig,
    dropPriceInr: flash,
    totalPaidInr: row.total_price,
    savedInr: Math.max(0, (orig - flash) * row.quantity),
    pickupCode: row.pickup_pin,
    status:
      row.status === 'redeemed'
        ? 'PICKED_UP'
        : row.status === 'cancelled'
          ? 'EXPIRED'
          : 'RESERVED',
    createdAt: row.created_at,
  };
}

// ============================================================================
// 1. BUYER HOME FEED: Active deals where is_active = true, quantity_left > 0, expires_at > now()
// ============================================================================
export async function fetchActiveDeals(): Promise<FlashDropWithVendor[]> {
  if (!supabase) {
    return [];
  }

  const { data, error } = await supabase
    .from('deals')
    .select('*, shops(*)')
    .eq('is_active', true)
    .gt('quantity_left', 0)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as DbDealRow[]).map(mapDbDealToUi);
}

// ============================================================================
// 2. DEAL DETAIL: Fetch single deal by ID
// ============================================================================
export async function fetchDealById(
  id: string,
): Promise<FlashDropWithVendor | undefined> {
  if (!supabase) {
    return undefined;
  }

  const { data, error } = await supabase
    .from('deals')
    .select('*, shops(*)')
    .eq('id', id)
    .maybeSingle();

  if (error || !data) {
    return undefined;
  }

  return mapDbDealToUi(data as DbDealRow);
}

// ============================================================================
// 3. INSTANT CHECKOUT: Insert order with 4-digit PIN & decrement quantity_left
// ============================================================================
export async function checkoutDeal(params: {
  drop: FlashDropWithVendor;
  quantity: number;
  buyerId?: string;
}): Promise<StoredOrder> {
  const { drop, quantity, buyerId } = params;

  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const pickupPin = String(Math.floor(1000 + Math.random() * 9000));
  const totalPrice = drop.dropPriceInr * quantity;

  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert({
      deal_id: drop.id,
      ...(buyerId ? { buyer_id: buyerId } : {}),
      shop_id: drop.vendor.id,
      quantity,
      total_price: totalPrice,
      pickup_pin: pickupPin,
      status: 'ready',
    })
    .select('*')
    .single();

  if (orderError || !orderData) {
    throw new Error(orderError?.message ?? 'Could not create order.');
  }

  const nextQtyLeft = Math.max(0, drop.remainingQuantity - quantity);
  await supabase
    .from('deals')
    .update({
      quantity_left: nextQtyLeft,
      is_active: nextQtyLeft > 0,
    })
    .eq('id', drop.id);

  return mapDbOrderToUi({
    ...(orderData as DbOrderRow),
    deals: {
      id: drop.id,
      shop_id: drop.vendor.id,
      listing_type: 'kitchen_pick',
      title: drop.title,
      curated_image_url: drop.curatedImageUrl,
      live_photo_url: drop.liveBatchPhotoUrl,
      condition_tag: 'Fresh Lot',
      vendor_note: drop.vendorBatchNote,
      original_price: drop.originalPriceInr,
      flash_price: drop.dropPriceInr,
      quantity_total: drop.totalQuantity,
      quantity_left: nextQtyLeft,
      pickup_window: `${drop.pickupWindowStart} - ${drop.pickupWindowEnd}`,
      expires_at: drop.expiresAt,
      is_active: nextQtyLeft > 0,
      created_at: drop.createdAt,
    },
  });
}

// ============================================================================
// 4. MY ORDERS & PICKUP PASS
// ============================================================================
export interface OrderWithDrop {
  order: StoredOrder;
  drop?: FlashDropWithVendor;
}

export async function fetchBuyerOrders(
  buyerId?: string,
): Promise<OrderWithDrop[]> {
  if (!supabase) {
    return [];
  }

  let query = supabase
    .from('orders')
    .select('*, deals(*, shops(*))')
    .in('status', ['paid', 'ready', 'redeemed'])
    .order('created_at', { ascending: false });

  if (buyerId) {
    query = query.eq('buyer_id', buyerId);
  }

  const { data, error } = await query;

  if (error || !data) {
    return [];
  }

  return (data as DbOrderRow[]).map((row) => ({
    order: mapDbOrderToUi(row),
    drop: row.deals ? mapDbDealToUi(row.deals) : undefined,
  }));
}

export async function fetchOrderWithDrop(
  orderId: string,
): Promise<OrderWithDrop | null> {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, deals(*, shops(*))')
    .eq('id', orderId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const row = data as DbOrderRow;
  return {
    order: mapDbOrderToUi(row),
    drop: row.deals ? mapDbDealToUi(row.deals) : undefined,
  };
}

export async function redeemOrderById(orderId: string): Promise<void> {
  if (!supabase) {
    return;
  }

  await supabase
    .from('orders')
    .update({ status: 'redeemed' })
    .eq('id', orderId);
}

export async function uploadToLiveBatchBucket(
  file: File,
  folder: 'vendor-drops' | 'issue-reports',
): Promise<string | null> {
  if (!supabase) return null;
  const ext = file.name.split('.').pop() || 'jpg';
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage
    .from(LIVE_BATCH_BUCKET)
    .upload(filePath, file, { upsert: false });

  if (error) return null;

  const { data } = supabase.storage
    .from(LIVE_BATCH_BUCKET)
    .getPublicUrl(filePath);

  return data.publicUrl;
}

export async function submitOrderIssue(params: {
  orderId: string;
  note: string;
  photoFile?: File | null;
}): Promise<void> {
  if (!supabase) return;

  let photoUrl: string | null = null;
  if (params.photoFile) {
    photoUrl = await uploadToLiveBatchBucket(
      params.photoFile,
      'issue-reports',
    );
  }

  await supabase
    .from('orders')
    .update({
      issue_note: params.note,
      ...(photoUrl ? { issue_photo_url: photoUrl } : {}),
    })
    .eq('id', params.orderId);
}

// ============================================================================
// 5. VENDOR PORTAL: Shop Onboarding, Quick Post, Active Drops, Verify Pickup PIN
// ============================================================================
export async function fetchMyVendorShop(
  ownerId: string,
): Promise<VendorShop | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('shops')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return {
    id: data.id,
    ownerId: data.owner_id,
    name: data.name,
    category: data.category as DbShopCategory,
    neighborhood: data.neighborhood,
    mapsUrl: data.maps_url,
    fssaiNumber: data.fssai_number,
    rating: Number(data.rating ?? 4.8),
  };
}

export async function createVendorShop(params: {
  ownerId: string;
  name: string;
  category: DbShopCategory;
  neighborhood: string;
  mapsUrl?: string;
  fssaiNumber?: string;
}): Promise<{ shop?: VendorShop; error?: string }> {
  if (!supabase) {
    return { error: 'Supabase is not configured.' };
  }

  const { data, error } = await supabase
    .from('shops')
    .insert({
      owner_id: params.ownerId,
      name: params.name.trim(),
      category: params.category,
      neighborhood: params.neighborhood,
      maps_url: params.mapsUrl?.trim() || null,
      fssai_number: params.fssaiNumber?.trim() || null,
    })
    .select('*')
    .single();

  if (error || !data) {
    return { error: error?.message ?? 'Failed to create shop.' };
  }

  return {
    shop: {
      id: data.id,
      ownerId: data.owner_id,
      name: data.name,
      category: data.category as DbShopCategory,
      neighborhood: data.neighborhood,
      mapsUrl: data.maps_url,
      fssaiNumber: data.fssai_number,
      rating: Number(data.rating ?? 4.8),
    },
  };
}

/**
 * Computes the Postgres UTC ISO timestamp for the end of a vendor's pickup_window
 * in IST (Asia/Kolkata, +05:30). If the end time has already passed today in IST,
 * rolls over to tomorrow's date so the deal does not expire immediately.
 */
export function computePickupWindowExpiresAt(pickupWindow: string): string {
  const parts = pickupWindow.split(/[–-]/);
  const endPart = (parts[parts.length - 1] ?? '').trim();
  const match = endPart.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/i);

  if (!match) {
    return new Date(Date.now() + 90 * 60_000).toISOString();
  }

  let hour = Number(match[1]);
  const minute = Number(match[2] ?? '0');
  const meridiem = match[3].toUpperCase();

  if (meridiem === 'PM' && hour < 12) hour += 12;
  if (meridiem === 'AM' && hour === 12) hour = 0;

  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const nowUtcMs = Date.now();
  const istNow = new Date(nowUtcMs + IST_OFFSET_MS);

  let targetUtcMs =
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate(),
      hour,
      minute,
      0,
      0,
    ) - IST_OFFSET_MS;

  if (targetUtcMs <= nowUtcMs) {
    targetUtcMs += 24 * 60 * 60 * 1000;
  }

  return new Date(targetUtcMs).toISOString();
}

export async function publishVendorDeal(params: {
  shopId: string;
  title: string;
  mode: DropMode;
  condition: VendorCondition;
  originalPriceInr: number;
  flashPriceInr: number;
  quantity: number;
  pickupWindow: string;
  curatedImageUrl: string;
  photoFile?: File | null;
}): Promise<VendorDropItem> {
  const fallbackItem: VendorDropItem = {
    id: `vdrop-${Date.now().toString().slice(-4)}`,
    title: params.title,
    mode: params.mode,
    condition: params.condition,
    originalPriceInr: params.originalPriceInr,
    flashPriceInr: params.flashPriceInr,
    quantity: params.quantity,
    pickupWindow: params.pickupWindow,
    status: 'LIVE',
  };

  if (!supabase) {
    return fallbackItem;
  }

  let livePhotoUrl: string | null = null;
  if (params.photoFile) {
    livePhotoUrl = await uploadToLiveBatchBucket(
      params.photoFile,
      'vendor-drops',
    );
  }

  const expiresAt = computePickupWindowExpiresAt(params.pickupWindow);

  const { data, error } = await supabase
    .from('deals')
    .insert({
      shop_id: params.shopId,
      listing_type:
        params.mode === 'KITCHENS_PICK' ? 'kitchen_pick' : 'exact_item',
      title: params.title,
      curated_image_url: params.curatedImageUrl,
      live_photo_url: livePhotoUrl ?? params.curatedImageUrl,
      condition_tag: params.condition,
      vendor_note: `Freshly posted for ${params.pickupWindow} pickup.`,
      original_price: params.originalPriceInr,
      flash_price: params.flashPriceInr,
      quantity_total: params.quantity,
      quantity_left: params.quantity,
      pickup_window: params.pickupWindow,
      expires_at: expiresAt,
      is_active: true,
    })
    .select('*')
    .single();

  if (error || !data) {
    return fallbackItem;
  }

  const row = data as DbDealRow;
  return {
    id: row.id,
    title: row.title,
    mode: row.listing_type === 'kitchen_pick' ? 'KITCHENS_PICK' : 'EXACT_ITEM',
    condition: row.condition_tag,
    originalPriceInr: row.original_price,
    flashPriceInr: row.flash_price,
    quantity: row.quantity_left,
    pickupWindow: row.pickup_window,
    status: row.is_active ? 'LIVE' : 'PAUSED',
    photoPreviewUrl: row.live_photo_url ?? undefined,
  };
}

export async function fetchVendorDeals(
  shopId: string,
): Promise<VendorDropItem[] | null> {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('deals')
    .select('*')
    .eq('shop_id', shopId)
    .order('created_at', { ascending: false });

  if (error || !data) return null;

  return (data as DbDealRow[]).map((row) => ({
    id: row.id,
    title: row.title,
    mode: row.listing_type === 'kitchen_pick' ? 'KITCHENS_PICK' : 'EXACT_ITEM',
    condition: row.condition_tag,
    originalPriceInr: row.original_price,
    flashPriceInr: row.flash_price,
    quantity: row.quantity_left,
    pickupWindow: row.pickup_window,
    status:
      row.quantity_left <= 0
        ? 'SOLD_OUT'
        : row.is_active
          ? 'LIVE'
          : 'PAUSED',
    photoPreviewUrl: row.live_photo_url ?? undefined,
  }));
}

export async function setVendorDealStatus(
  id: string,
  status: 'LIVE' | 'PAUSED' | 'SOLD_OUT',
): Promise<void> {
  if (!supabase) return;

  if (status === 'SOLD_OUT') {
    await supabase
      .from('deals')
      .update({ is_active: false, quantity_left: 0 })
      .eq('id', id);
    return;
  }

  await supabase
    .from('deals')
    .update({ is_active: status === 'LIVE' })
    .eq('id', id);
}

export async function verifyAndRedeemPin(
  shopId: string,
  pin: string,
): Promise<{
  ok: boolean;
  message: string;
}> {
  if (!supabase) {
    return {
      ok: true,
      message: `Marked Picked Up! (Order PIN ${pin} · Local Demo)`,
    };
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, deals(title)')
    .eq('shop_id', shopId)
    .eq('pickup_pin', pin)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    return {
      ok: false,
      message: error.message || 'Could not verify PIN. Please try again.',
    };
  }

  if (!data) {
    return {
      ok: false,
      message: `PIN ${pin} not found at your shop.`,
    };
  }

  const row = data as DbOrderRow & { deals?: { title: string } | null };

  if (row.status === 'redeemed') {
    return {
      ok: false,
      message: `PIN ${pin} was already redeemed.`,
    };
  }

  if (row.status !== 'ready' && row.status !== 'paid') {
    return {
      ok: false,
      message: `Order for PIN ${pin} is ${row.status} and cannot be picked up.`,
    };
  }

  const { error: updateError } = await supabase
    .from('orders')
    .update({ status: 'redeemed' })
    .eq('id', row.id);

  if (updateError) {
    return {
      ok: false,
      message: 'Could not mark order as redeemed. Please try again.',
    };
  }

  return {
    ok: true,
    message: `Marked Picked Up! (${row.quantity}x ${row.deals?.title ?? 'Flash Drop'})`,
  };
}

import type { FlashDrop, FlashDropWithVendor, PickupOrder, Vendor } from '@/types/santa';

const minsFromNow = (minutes: number): string =>
  new Date(Date.now() + minutes * 60_000).toISOString();

export const MOCK_VENDORS: Vendor[] = [
  {
    id: 'v-indiranagar-bakery',
    name: 'Flour & Ember Bakehouse',
    category: 'Bakery',
    neighborhood: 'Indiranagar',
    address: '12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    landmark: 'Opposite New Horizon School',
    pickupInstructions: 'Show your 4-digit Santa PIN at the main pastry counter.',
    rating: 4.8,
    distanceMeters: 420,
    isVerified: true,
    phone: '+91 98450 11223',
  },
  {
    id: 'v-indiranagar-cafe',
    name: 'Third Wave Roastery & Kitchen',
    category: 'Cafe',
    neighborhood: 'Indiranagar',
    address: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    landmark: 'Next to CMH Road Metro Exit',
    pickupInstructions: 'Walk to the Express Pickup shelf near the espresso bar.',
    rating: 4.7,
    distanceMeters: 650,
    isVerified: true,
    phone: '+91 98450 44556',
  },
  {
    id: 'v-hsr-sweets',
    name: 'Sri Krishna Ghee Sweets',
    category: 'Sweet Shop',
    neighborhood: 'HSR Layout',
    address: '27th Main Road, Sector 1, HSR Layout, Bengaluru',
    landmark: 'Near BDA Complex',
    pickupInstructions: 'Ask for the Santa Flash Drop box at the billing desk.',
    rating: 4.9,
    distanceMeters: 310,
    isVerified: true,
    phone: '+91 98450 77889',
  },
  {
    id: 'v-koramangala-fruits',
    name: 'Namma Fresh Mandis',
    category: 'Fruits & Veg',
    neighborhood: 'Koramangala',
    address: '1st Cross, 5th Block, Koramangala, Bengaluru',
    landmark: 'Behind Jyoti Nivas College',
    pickupInstructions: 'Show PIN to Raju at the front produce crate counter.',
    rating: 4.6,
    distanceMeters: 280,
    isVerified: true,
    phone: '+91 98450 99001',
  },
  {
    id: 'v-koramangala-bakery',
    name: 'Lavonne Artisanal Patisserie',
    category: 'Bakery',
    neighborhood: 'Koramangala',
    address: '3rd Block, 80 Feet Road, Koramangala, Bengaluru',
    landmark: 'Near Sony World Signal',
    pickupInstructions: 'Collect your sealed box from the Patisserie Pickup Desk.',
    rating: 4.9,
    distanceMeters: 540,
    isVerified: true,
    phone: '+91 98450 33445',
  },
  {
    id: 'v-indiranagar-meals',
    name: 'Taza Tiffin & Bowl Co.',
    category: 'Meals',
    neighborhood: 'Indiranagar',
    address: '80 Feet Road, Indiranagar, Bengaluru',
    landmark: 'Above Starbucks, 1st Floor',
    pickupInstructions: 'Show your PIN at the express takeaway counter.',
    rating: 4.7,
    distanceMeters: 490,
    isVerified: true,
    phone: '+91 98450 66778',
  },
];

export const MOCK_FLASH_DROPS: FlashDrop[] = [
  {
    id: 'drop-101',
    vendorId: 'v-indiranagar-bakery',
    title: "Kitchen's Pick Pastry Box (4 pcs)",
    description:
      'Flaky French-butter croissants, almond danishes, and dark chocolate tartlets from our afternoon oven batch.',
    category: 'Bakery',
    originalPriceInr: 299,
    dropPriceInr: 89,
    discountPercent: 70,
    totalQuantity: 6,
    remainingQuantity: 3,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    conditionTag: 'Baked This Morning',
    vendorBatchNote: 'Fresh 4 PM tray — crisp crust, packed warm in Kraft boxes.',
    pickupWindowStart: '8:30 PM',
    pickupWindowEnd: '9:30 PM',
    expiresAt: minsFromNow(38),
    isFeatured: true,
    createdAt: minsFromNow(-45),
  },
  {
    id: 'drop-102',
    vendorId: 'v-indiranagar-cafe',
    title: 'Pesto Focaccia & Cold Brew Combo',
    description:
      'Two toasted basil pesto focaccia sandwiches paired with a chilled 300ml house cold brew bottle.',
    category: 'Cafe',
    originalPriceInr: 520,
    dropPriceInr: 179,
    discountPercent: 66,
    totalQuantity: 5,
    remainingQuantity: 2,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1509722747041-616f39b57569?auto=format&fit=crop&w=600&q=80',
    conditionTag: "Kitchen's Pick",
    vendorBatchNote: 'Sealed focaccia wraps + chilled cold brew ready at the bar.',
    pickupWindowStart: '7:45 PM',
    pickupWindowEnd: '9:00 PM',
    expiresAt: minsFromNow(24),
    isFeatured: true,
    createdAt: minsFromNow(-30),
  },
  {
    id: 'drop-103',
    vendorId: 'v-hsr-sweets',
    title: 'Pure Ghee Mysore Pak & Kaju Katli Lot (500g)',
    description:
      'Fresh Nandini ghee Mysore Pak and cashew barfi packed in a sealed festive box. Best used today.',
    category: 'Sweet Shop',
    originalPriceInr: 560,
    dropPriceInr: 195,
    discountPercent: 65,
    totalQuantity: 8,
    remainingQuantity: 4,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1589119908995-c6837fa14848?auto=format&fit=crop&w=600&q=80',
    conditionTag: 'Fresh Lot',
    vendorBatchNote: 'Cut from today’s afternoon ghee tray, sealed in 500g box.',
    pickupWindowStart: '8:00 PM',
    pickupWindowEnd: '9:30 PM',
    expiresAt: minsFromNow(55),
    isFeatured: true,
    createdAt: minsFromNow(-20),
  },
  {
    id: 'drop-104',
    vendorId: 'v-koramangala-fruits',
    title: 'Farm Fresh Tomato & Sweet Mango Lot (2 kg)',
    description:
      'Vine-ripened Nati tomatoes and sweet table mangoes hand-picked from this morning’s mandi lot.',
    category: 'Fruits & Veg',
    originalPriceInr: 320,
    dropPriceInr: 99,
    discountPercent: 69,
    totalQuantity: 10,
    remainingQuantity: 3,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1546470427-227c7369a9b0?auto=format&fit=crop&w=600&q=80',
    conditionTag: 'Ripe · Best used today',
    vendorBatchNote: 'Sorted firm-ripe tomatoes & sweet mangoes in 2 kg mesh bags.',
    pickupWindowStart: '7:30 PM',
    pickupWindowEnd: '8:45 PM',
    expiresAt: minsFromNow(42),
    isFeatured: false,
    createdAt: minsFromNow(-50),
  },
  {
    id: 'drop-105',
    vendorId: 'v-indiranagar-meals',
    title: 'Ghee Roast Paneer & Malabar Parotta Bowl',
    description:
      'Hot chef-prepared Kundapur ghee roast paneer with two flaky Malabar parottas and mint chutney.',
    category: 'Meals',
    originalPriceInr: 380,
    dropPriceInr: 149,
    discountPercent: 61,
    totalQuantity: 6,
    remainingQuantity: 2,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
    conditionTag: 'Closing Deal',
    vendorBatchNote: 'Prepared at 6:30 PM, packed in microwave-safe bowls.',
    pickupWindowStart: '8:30 PM',
    pickupWindowEnd: '9:45 PM',
    expiresAt: minsFromNow(68),
    isFeatured: false,
    createdAt: minsFromNow(-15),
  },
  {
    id: 'drop-106',
    vendorId: 'v-koramangala-bakery',
    title: 'Belgian Chocolate Cruffin & Brioche Duo',
    description:
      'Freshly glazed hazelnut chocolate cruffin and butter brioche bun from today’s evening bake.',
    category: 'Bakery',
    originalPriceInr: 440,
    dropPriceInr: 159,
    discountPercent: 64,
    totalQuantity: 5,
    remainingQuantity: 1,
    curatedImageUrl:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
    liveBatchPhotoUrl:
      'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80',
    conditionTag: 'Fresh Lot',
    vendorBatchNote: 'Last 1 hazelnut cruffin + brioche duo from our evening oven.',
    pickupWindowStart: '8:15 PM',
    pickupWindowEnd: '9:15 PM',
    expiresAt: minsFromNow(19),
    isFeatured: true,
    createdAt: minsFromNow(-60),
  },
];

export const MOCK_ORDERS: PickupOrder[] = [
  {
    id: 'ord-9001',
    dropId: 'drop-101',
    buyerName: 'Aarav Menon',
    buyerPhone: '+91 99001 23456',
    quantity: 1,
    totalPaidInr: 89,
    pickupCode: '4829',
    status: 'RESERVED',
    createdAt: minsFromNow(-12),
  },
];

export function getFlashDropsWithVendors(): FlashDropWithVendor[] {
  const vendorMap = new Map(MOCK_VENDORS.map((v) => [v.id, v]));
  return MOCK_FLASH_DROPS.flatMap((drop) => {
    const vendor = vendorMap.get(drop.vendorId);
    return vendor ? [{ ...drop, vendor }] : [];
  });
}

export function getFlashDropById(id: string): FlashDropWithVendor | undefined {
  return getFlashDropsWithVendors().find((drop) => drop.id === id);
}

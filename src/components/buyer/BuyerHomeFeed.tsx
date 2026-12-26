'use client';

import { useMemo, useState } from 'react';
import { Flame, ShoppingBag, User } from 'lucide-react';
import type { FlashDropWithVendor } from '@/types/santa';
import {
  BuyerHeader,
  type NeighborhoodFilter,
} from '@/components/buyer/BuyerHeader';
import {
  CategoryFilterBar,
  type CategoryFilter,
} from '@/components/buyer/CategoryFilterBar';
import { FlashDropCard } from '@/components/buyer/FlashDropCard';
import {
  BuyerBottomNav,
  type BuyerTab,
} from '@/components/buyer/BuyerBottomNav';

interface BuyerHomeFeedProps {
  drops: FlashDropWithVendor[];
}

export function BuyerHomeFeed({ drops }: BuyerHomeFeedProps) {
  const [selectedNeighborhood, setSelectedNeighborhood] =
    useState<NeighborhoodFilter>('Indiranagar');
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>('All Drops');
  const [activeTab, setActiveTab] = useState<BuyerTab>('drops');

  const visibleDrops = useMemo(() => {
    const byCategory =
      selectedCategory === 'All Drops'
        ? drops
        : drops.filter((d) => d.category === selectedCategory);

    if (selectedNeighborhood === 'All Nearby') {
      return byCategory;
    }

    if (selectedNeighborhood === 'Indiranagar') {
      // Prioritize Indiranagar drops first while keeping nearby Bangalore drops visible
      return [...byCategory].sort((a, b) => {
        const aMatch = a.vendor.neighborhood === 'Indiranagar' ? 0 : 1;
        const bMatch = b.vendor.neighborhood === 'Indiranagar' ? 0 : 1;
        return aMatch - bMatch;
      });
    }

    return byCategory.filter(
      (d) => d.vendor.neighborhood === selectedNeighborhood,
    );
  }, [drops, selectedCategory, selectedNeighborhood]);

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <BuyerHeader
        selectedNeighborhood={selectedNeighborhood}
        onSelectNeighborhood={setSelectedNeighborhood}
      />

      {activeTab === 'drops' && (
        <main className="flex-1 pb-6">
          <CategoryFilterBar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <section
            aria-label="Live Flash Drops"
            className="flex flex-col gap-4 px-4 pt-1"
          >
            {visibleDrops.length > 0 ? (
              visibleDrops.map((drop) => (
                <FlashDropCard key={drop.id} drop={drop} />
              ))
            ) : (
              <div className="mt-8 rounded-2xl border border-border-warm bg-surface p-6 text-center">
                <Flame className="mx-auto h-7 w-7 text-appetite" />
                <p className="mt-2 text-sm font-bold text-ink">
                  No Flash Drops in this category right now
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Try switching categories or checking All Nearby drops.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All Drops');
                    setSelectedNeighborhood('All Nearby');
                  }}
                  className="mt-4 rounded-full bg-urgency px-4 py-2 text-xs font-bold text-white"
                >
                  Show All Drops
                </button>
              </div>
            )}
          </section>
        </main>
      )}

      {activeTab === 'orders' && (
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-urgency-soft text-urgency">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-extrabold text-ink">My Orders</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Your prepaid self-pickup passes and 4-digit counter PINs will appear
            here.
          </p>
        </main>
      )}

      {activeTab === 'profile' && (
        <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-appetite-soft text-appetite">
            <User className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-extrabold text-ink">Profile</h2>
          <p className="mt-1 text-xs text-ink-muted">
            Manage your Bengaluru pickup preferences and drop alerts.
          </p>
        </main>
      )}

      <BuyerBottomNav activeTab={activeTab} onTabChange={setActiveTab} />
    </div>
  );
}

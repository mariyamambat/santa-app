'use client';

import Link from 'next/link';
import { Flame, ShoppingBag, User } from 'lucide-react';

export type BuyerTab = 'drops' | 'orders' | 'profile';

interface BuyerBottomNavProps {
  activeTab: BuyerTab;
  onTabChange?: (tab: BuyerTab) => void;
}

export function BuyerBottomNav({
  activeTab,
  onTabChange,
}: BuyerBottomNavProps) {
  const itemClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-bold transition ${
      isActive ? 'text-urgency' : 'text-ink-muted hover:text-ink'
    }`;

  return (
    <nav
      aria-label="Primary buyer navigation"
      className="sticky bottom-0 z-30 border-t border-border-warm bg-surface/95 px-4 py-2 backdrop-blur-md"
    >
      <div className="grid grid-cols-3 gap-1">
        <Link
          href="/"
          onClick={() => onTabChange?.('drops')}
          className={itemClass(activeTab === 'drops')}
        >
          <Flame
            className={`h-5 w-5 ${activeTab === 'drops' ? 'stroke-[2.5]' : 'stroke-2'}`}
          />
          <span>Drops</span>
        </Link>

        <Link
          href="/orders"
          onClick={() => onTabChange?.('orders')}
          className={itemClass(activeTab === 'orders')}
        >
          <ShoppingBag
            className={`h-5 w-5 ${activeTab === 'orders' ? 'stroke-[2.5]' : 'stroke-2'}`}
          />
          <span>My Orders</span>
        </Link>

        <Link
          href="/profile"
          onClick={() => onTabChange?.('profile')}
          className={itemClass(activeTab === 'profile')}
        >
          <User
            className={`h-5 w-5 ${activeTab === 'profile' ? 'stroke-[2.5]' : 'stroke-2'}`}
          />
          <span>Profile</span>
        </Link>
      </div>
    </nav>
  );
}

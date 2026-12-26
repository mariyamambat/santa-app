'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Flame,
  KeyRound,
  LogOut,
  PlusCircle,
  Store,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  fetchMyVendorShop,
  fetchVendorDeals,
  setVendorDealStatus,
  type VendorShop,
} from '@/lib/santaApi';
import {
  QuickPostView,
  type VendorDropItem,
} from '@/components/vendor/QuickPostView';
import { ActiveDropsView } from '@/components/vendor/ActiveDropsView';
import { VerifyPickupView } from '@/components/vendor/VerifyPickupView';
import { ShopOnboardingForm } from '@/components/vendor/ShopOnboardingForm';

type VendorTab = 'quick-post' | 'active-drops' | 'verify-pickup';

export function VendorPortalShell() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [shop, setShop] = useState<VendorShop | null>(null);
  const [activeTab, setActiveTab] = useState<VendorTab>('quick-post');
  const [drops, setDrops] = useState<VendorDropItem[]>([]);

  useEffect(() => {
    let active = true;

    async function initVendor() {
      if (!supabase) {
        setAuthChecked(true);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace('/vendor/login');
        return;
      }

      setUserId(user.id);
      const myShop = await fetchMyVendorShop(user.id);
      if (!active) return;

      if (myShop) {
        setShop(myShop);
        const shopDrops = await fetchVendorDeals(myShop.id);
        if (active && shopDrops) {
          setDrops(shopDrops);
        }
      }

      setAuthChecked(true);
    }

    void initVendor();
    return () => {
      active = false;
    };
  }, [router]);

  const handleShopCreated = async (newShop: VendorShop) => {
    setShop(newShop);
    const shopDrops = await fetchVendorDeals(newShop.id);
    if (shopDrops) {
      setDrops(shopDrops);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.replace('/vendor/login');
  };

  const handleGoLive = (newDrop: VendorDropItem) => {
    setDrops((prev) => [newDrop, ...prev]);
  };

  const handleTogglePause = (id: string) => {
    const target = drops.find((d) => d.id === id);
    if (!target) return;
    const nextStatus = target.status === 'PAUSED' ? 'LIVE' : 'PAUSED';
    setDrops((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: nextStatus } : d)),
    );
    void setVendorDealStatus(id, nextStatus);
  };

  const handleMarkSoldOut = (id: string) => {
    setDrops((prev) =>
      prev.map((d) =>
        d.id === id ? { ...d, status: 'SOLD_OUT', quantity: 0 } : d,
      ),
    );
    void setVendorDealStatus(id, 'SOLD_OUT');
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
        <p className="text-xs font-bold text-ink-muted">
          Checking Partner session...
        </p>
      </div>
    );
  }

  if (userId && !shop) {
    return (
      <ShopOnboardingForm ownerId={userId} onCreated={handleShopCreated} />
    );
  }

  const activeShopId = shop?.id ?? '11111111-1111-4111-8111-111111111101';
  const liveCount = drops.filter((d) => d.status === 'LIVE').length;

  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      {/* Separate Vendor Top Header */}
      <header className="sticky top-0 z-30 border-b border-border-warm bg-surface/95 backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-appetite text-white">
              <Store className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-black leading-tight text-ink">
                {shop?.name ?? 'Santa Partner'}
              </p>
              <p className="truncate text-[11px] font-semibold text-ink-muted">
                {shop?.neighborhood ?? 'Indiranagar'} · {liveCount} LIVE
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="inline-flex items-center gap-1 rounded-full border border-border-warm bg-canvas px-3 py-1.5 text-[11px] font-bold text-ink-muted transition hover:border-urgency hover:text-urgency"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>

        {/* Simple Top Tab Bar (3 Clean Views) */}
        <nav
          aria-label="Seller Portal navigation"
          className="grid grid-cols-3 gap-1.5 px-3 pb-3"
        >
          <button
            type="button"
            onClick={() => setActiveTab('quick-post')}
            className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition ${
              activeTab === 'quick-post'
                ? 'bg-appetite text-white shadow-xs'
                : 'bg-canvas text-ink'
            }`}
          >
            <PlusCircle className="h-4 w-4 shrink-0" />
            <span>Quick Post</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('active-drops')}
            className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition ${
              activeTab === 'active-drops'
                ? 'bg-appetite text-white shadow-xs'
                : 'bg-canvas text-ink'
            }`}
          >
            <Flame className="h-4 w-4 shrink-0" />
            <span>Active ({drops.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('verify-pickup')}
            className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition ${
              activeTab === 'verify-pickup'
                ? 'bg-urgency text-white shadow-xs'
                : 'bg-canvas text-ink'
            }`}
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>Verify PIN</span>
          </button>
        </nav>
      </header>

      {/* Active Tab Content */}
      <main className="flex-1 bg-canvas/40">
        {activeTab === 'quick-post' && (
          <QuickPostView shopId={activeShopId} onGoLive={handleGoLive} />
        )}
        {activeTab === 'active-drops' && (
          <ActiveDropsView
            drops={drops}
            onTogglePause={handleTogglePause}
            onMarkSoldOut={handleMarkSoldOut}
          />
        )}
        {activeTab === 'verify-pickup' && (
          <VerifyPickupView shopId={activeShopId} />
        )}
      </main>
    </div>
  );
}

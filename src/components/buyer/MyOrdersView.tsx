'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Clock,
  ShoppingBag,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchBuyerOrders, type OrderWithDrop } from '@/lib/santaApi';
import { BuyerBottomNav } from '@/components/buyer/BuyerBottomNav';

export function MyOrdersView() {
  const [items, setItems] = useState<OrderWithDrop[]>([]);
  const [needsLogin, setNeedsLogin] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      let buyerId: string | undefined;
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) {
          setNeedsLogin(true);
          setLoaded(true);
          return;
        }
        buyerId = user.id;
      }

      const data = await fetchBuyerOrders(buyerId);
      if (!active) return;
      setItems(data);
      setLoaded(true);
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  const activeOrders = items.filter((i) => i.order.status === 'RESERVED');
  const pastOrders = items.filter((i) => i.order.status !== 'RESERVED');
  const totalSavedAllTime = pastOrders.reduce(
    (sum, i) => sum + i.order.savedInr,
    0,
  );

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-border-warm bg-canvas/95 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-black tracking-tight text-ink">
            My Orders
          </h1>
          {totalSavedAllTime > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-3 py-1 text-xs font-extrabold text-ink">
              <Sparkles className="h-3.5 w-3.5 text-appetite" />
              Saved ₹{totalSavedAllTime}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 space-y-6 px-4 py-4 pb-8">
        {!loaded ? (
          <p className="py-12 text-center text-xs font-semibold text-ink-muted">
            Loading your orders...
          </p>
        ) : needsLogin ? (
          <div className="mt-8 rounded-3xl border border-border-warm bg-surface p-6 text-center shadow-xs">
            <ShoppingBag className="mx-auto h-8 w-8 text-urgency" />
            <h2 className="mt-3 text-base font-black text-ink">
              Sign in to view your Pickup Passes
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Your active 4-digit PINs and past savings are linked to your
              account.
            </p>
            <Link
              href="/login?next=/orders"
              className="mt-5 inline-block w-full rounded-2xl bg-urgency py-3.5 text-xs font-extrabold text-white"
            >
              Sign In / Create Account
            </Link>
          </div>
        ) : (
          <>
            {/* Active Orders: Ready for Pickup */}
            <section aria-label="Ready for Pickup">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-xs font-extrabold tracking-wider text-ink-muted uppercase">
                  Ready for Pickup ({activeOrders.length})
                </h2>
              </div>

              {activeOrders.length > 0 ? (
                <div className="space-y-3">
                  {activeOrders.map(({ order, drop }) => (
                    <Link
                      key={order.id}
                      href={`/order/${order.id}`}
                      className="block overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-[0_2px_12px_rgba(26,26,26,0.05)] transition active:scale-[0.99]"
                    >
                      <div className="flex items-center justify-between bg-gradient-to-r from-appetite to-gold px-4 py-2 text-white">
                        <span className="inline-flex items-center gap-1.5 text-xs font-black tracking-wide uppercase">
                          <Ticket className="h-3.5 w-3.5" />
                          Ready for Pickup
                        </span>
                        <span className="font-mono text-xs font-black tracking-widest">
                          PIN {order.pickupCode}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 p-4">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-ink-muted">
                            {drop?.vendor.name ?? 'Santa Partner'}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-extrabold text-ink">
                            {order.quantity}x {drop?.title ?? 'Flash Drop'}
                          </p>
                          {drop && (
                            <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-appetite">
                              <Clock className="h-3 w-3" />
                              Pickup: {drop.pickupWindowStart} –{' '}
                              {drop.pickupWindowEnd}
                            </p>
                          )}
                        </div>

                        <ChevronRight className="h-5 w-5 shrink-0 text-ink-muted" />
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-border-warm bg-surface p-5 text-center">
                  <ShoppingBag className="mx-auto h-6 w-6 text-ink-muted" />
                  <p className="mt-2 text-xs font-bold text-ink">
                    No active pickups right now
                  </p>
                  <Link
                    href="/"
                    className="mt-3 inline-block rounded-full bg-urgency px-4 py-1.5 text-xs font-bold text-white"
                  >
                    Browse Flash Drops
                  </Link>
                </div>
              )}
            </section>

            {/* Past Drops */}
            <section aria-label="Past Drops">
              <h2 className="mb-2.5 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
                Past Drops ({pastOrders.length})
              </h2>

              {pastOrders.length > 0 ? (
                <div className="space-y-3">
                  {pastOrders.map(({ order, drop }) => (
                    <Link
                      key={order.id}
                      href={`/order/${order.id}`}
                      className="block rounded-2xl border border-border-warm bg-surface p-4 transition hover:border-appetite/40"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-ink-muted">
                            {drop?.vendor.name ?? 'Santa Partner'}
                          </p>
                          <p className="mt-0.5 truncate text-sm font-bold text-ink">
                            {order.quantity}x {drop?.title ?? 'Flash Drop'}
                          </p>
                        </div>
                        <span className="shrink-0 rounded-full bg-fresh-soft px-2.5 py-0.5 text-[11px] font-bold text-fresh">
                          Picked Up
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-t border-border-warm/70 pt-2.5">
                        <span className="inline-flex items-center gap-1 text-xs font-extrabold text-appetite">
                          <Sparkles className="h-3.5 w-3.5 text-gold" />
                          You saved ₹{order.savedInr} with Santa!
                        </span>
                        <span className="text-xs font-semibold text-ink-muted">
                          Paid ₹{order.totalPaidInr}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-ink-muted">
                  Your redeemed Flash Drops and savings will appear here.
                </p>
              )}
            </section>
          </>
        )}
      </main>

      <BuyerBottomNav activeTab="orders" />
    </div>
  );
}

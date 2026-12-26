'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  fetchOrderWithDrop,
  redeemOrderById,
  type OrderWithDrop,
} from '@/lib/santaApi';
import { QrCodePlaceholder } from '@/components/buyer/QrCodePlaceholder';
import { ReportIssueModal } from '@/components/buyer/ReportIssueModal';

function formatDeadlineCountdown(expiresAt: string, nowMs: number): string {
  const diffMs = Math.max(0, new Date(expiresAt).getTime() - nowMs);
  const totalMinutes = Math.ceil(diffMs / 60_000);
  if (totalMinutes <= 0) return 'Ending soon';
  if (totalMinutes < 60) return `${totalMinutes}m left to pick up`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0
    ? `${hours}h ${mins}m left to pick up`
    : `${hours}h left to pick up`;
}

interface PickupPassViewProps {
  orderId: string;
}

export function PickupPassView({ orderId }: PickupPassViewProps) {
  const [data, setData] = useState<OrderWithDrop | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [reportOpen, setReportOpen] = useState(false);

  useEffect(() => {
    let active = true;

    fetchOrderWithDrop(orderId).then((res) => {
      if (!active) return;
      setData(res);
      setLoaded(true);
    });

    const interval = setInterval(() => setNowMs(Date.now()), 30_000);

    // Subscribe to real-time order status updates when vendor marks PIN redeemed
    const channel = supabase
      ? supabase
          .channel(`order-pass-${orderId}`)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'orders',
              filter: `id=eq.${orderId}`,
            },
            (payload) => {
              const nextStatus = payload.new?.status as string | undefined;
              if (nextStatus === 'redeemed') {
                setData((prev) =>
                  prev
                    ? {
                        ...prev,
                        order: {
                          ...prev.order,
                          status: 'PICKED_UP',
                          pickedUpAt: new Date().toISOString(),
                        },
                      }
                    : prev,
                );
              }
            },
          )
          .subscribe()
      : null;

    return () => {
      active = false;
      clearInterval(interval);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [orderId]);

  if (!loaded) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-canvas px-4">
        <p className="text-xs font-semibold text-ink-muted">
          Loading Santa Pass...
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
        <h1 className="text-lg font-extrabold text-ink">
          Pickup Pass not found
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          This order may have expired or moved to Past Drops.
        </p>
        <Link
          href="/orders"
          className="mt-4 rounded-full bg-urgency px-5 py-2.5 text-xs font-bold text-white"
        >
          Go to My Orders
        </Link>
      </main>
    );
  }

  const { order, drop } = data;
  const isRedeemed = order.status === 'PICKED_UP';

  const mapsUrl = drop
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${drop.vendor.name}, ${drop.vendor.address}`,
      )}`
    : '#';

  const handleMarkRedeemed = async () => {
    await redeemOrderById(order.id);
    setData((prev) =>
      prev
        ? {
            ...prev,
            order: {
              ...prev.order,
              status: 'PICKED_UP',
              pickedUpAt: new Date().toISOString(),
            },
          }
        : prev,
    );
  };

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-canvas px-4 pt-4 pb-8">
      <div>
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/orders"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-3 py-1.5 text-xs font-bold text-ink transition hover:border-appetite"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            My Orders
          </Link>
          <span className="text-xs font-bold text-ink-muted">
            Order #{order.id.slice(0, 8)}
          </span>
        </div>

        {/* Ticket-Style Pickup Pass Card */}
        <article className="mt-4 overflow-hidden rounded-3xl border border-border-warm bg-surface shadow-[0_6px_24px_rgba(26,26,26,0.06)]">
          {/* Bold Golden/Orange Header */}
          <header
            className={`px-5 py-4 ${
              isRedeemed
                ? 'bg-fresh text-white'
                : 'bg-gradient-to-r from-appetite to-gold text-white'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black tracking-wide uppercase">
                {isRedeemed ? 'Redeemed · Picked Up' : 'Ready for Pickup'}
              </span>
              {!isRedeemed && drop && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-1 text-[11px] font-bold backdrop-blur-xs">
                  <Clock className="h-3 w-3" />
                  {formatDeadlineCountdown(drop.expiresAt, nowMs)}
                </span>
              )}
            </div>
          </header>

          {/* Shop & Item Summary */}
          <div className="border-b border-dashed border-border-warm px-5 py-4">
            <p className="text-xs font-bold text-ink-muted">
              {drop?.vendor.name ?? 'Santa Partner Kitchen'}
            </p>
            <h1 className="mt-0.5 text-lg font-black text-ink">
              {order.quantity}x {drop?.title ?? 'Flash Drop Box'}
            </h1>

            {drop && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                <span className="font-semibold text-ink">
                  Window: {drop.pickupWindowStart} – {drop.pickupWindowEnd}
                </span>
                <span>·</span>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-appetite hover:underline"
                >
                  <MapPin className="h-3 w-3" />
                  Directions
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>

          {/* QR Code + 4-Digit Pickup PIN OR Redeemed Savings Banner */}
          {isRedeemed ? (
            <div className="px-5 py-8 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-fresh" />
              <p className="mt-3 text-lg font-black text-ink">
                You saved ₹{order.savedInr} with Santa!
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Paid ₹{order.totalPaidInr} instead of ₹
                {order.originalPriceInr * order.quantity}. Enjoy your fresh
                pickup!
              </p>
              <Link
                href="/orders"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-xs font-bold text-white"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                View in Past Drops
              </Link>
            </div>
          ) : (
            <div className="px-5 py-6 text-center">
              <QrCodePlaceholder
                value={`SANTA:${order.id}:${order.pickupCode}`}
              />

              <div className="mt-5 rounded-2xl bg-canvas px-4 py-3.5">
                <p className="text-[11px] font-bold tracking-widest text-ink-muted uppercase">
                  4-Digit Pickup PIN
                </p>
                <p className="mt-1 font-mono text-4xl font-black tracking-[0.28em] text-urgency">
                  {order.pickupCode}
                </p>
                <p className="mt-1 text-[11px] text-ink-muted">
                  Share this PIN if the shopkeeper prefers manual verification
                </p>
              </div>

              {drop && (
                <p className="mt-3 text-xs text-ink-muted">
                  {drop.vendor.pickupInstructions}
                </p>
              )}

              <button
                type="button"
                onClick={handleMarkRedeemed}
                className="mt-5 w-full rounded-2xl bg-urgency py-3.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-urgency-hover active:scale-[0.99]"
              >
                Mark as Picked Up
              </button>
            </div>
          )}
        </article>
      </div>

      {/* Subtle Report Issue Link at the Very Bottom */}
      <footer className="mt-8 text-center">
        <button
          type="button"
          onClick={() => setReportOpen(true)}
          className="text-xs font-medium text-ink-muted underline decoration-border-warm underline-offset-4 transition hover:text-urgency"
        >
          Report an issue with this order
        </button>
      </footer>

      <ReportIssueModal
        orderId={order.id}
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
}

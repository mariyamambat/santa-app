'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Clock, Star } from 'lucide-react';
import type { FlashDropWithVendor } from '@/types/santa';

function formatCountdown(expiresAt: string, nowMs: number): string {
  const diffMs = Math.max(0, new Date(expiresAt).getTime() - nowMs);
  const totalMinutes = Math.ceil(diffMs / 60_000);
  if (totalMinutes <= 0) return 'Closing now';
  if (totalMinutes < 60) return `${totalMinutes}m left`;
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return mins > 0 ? `${hours}h ${mins}m left` : `${hours}h left`;
}

interface FlashDropCardProps {
  drop: FlashDropWithVendor;
}

export function FlashDropCard({ drop }: FlashDropCardProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(interval);
  }, []);

  const countdownLabel = formatCountdown(drop.expiresAt, nowMs);

  return (
    <Link
      href={`/deal/${drop.id}`}
      className="group block overflow-hidden rounded-2xl border border-border-warm bg-surface shadow-[0_2px_12px_rgba(26,26,26,0.04)] transition active:scale-[0.99]"
    >
      {/* Curated Appetizing Food Photo (Hybrid Visual Rule) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-border-warm/40">
        <img
          src={drop.curatedImageUrl}
          alt={drop.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />

        {/* Top-left floating discount badge */}
        <span className="absolute top-3 left-3 rounded-full bg-urgency px-2.5 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
          -{drop.discountPercent}% OFF
        </span>

        {/* Top-right floating live countdown chip */}
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <Clock className="h-3 w-3" />
          {countdownLabel}
        </span>
      </div>

      {/* Card Body */}
      <div className="p-3.5">
        {/* Shop name + rating */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-semibold text-ink-muted">
            {drop.vendor.name}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-bold text-ink">
            <Star className="h-3.5 w-3.5 fill-gold text-gold" />
            {drop.vendor.rating.toFixed(1)}
          </span>
        </div>

        {/* Deal Title */}
        <h2 className="mt-1 line-clamp-1 text-base font-extrabold tracking-tight text-ink">
          {drop.title}
        </h2>

        {/* Price Row + Orange Urgency Pill */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-ink">
              ₹{drop.dropPriceInr}
            </span>
            <span className="text-sm font-medium text-ink-muted line-through">
              ₹{drop.originalPriceInr}
            </span>
          </div>

          <span className="rounded-full bg-appetite-soft px-2.5 py-1 text-xs font-bold text-appetite">
            Only {drop.remainingQuantity} left!
          </span>
        </div>

        {/* Subtle Pickup Time Window */}
        <div className="mt-2.5 flex items-center justify-between border-t border-border-warm/70 pt-2 text-[11px] font-medium text-ink-muted">
          <span>
            Pickup: {drop.pickupWindowStart} – {drop.pickupWindowEnd}
          </span>
          <span className="text-ink-muted/75">{drop.vendor.neighborhood}</span>
        </div>
      </div>
    </Link>
  );
}

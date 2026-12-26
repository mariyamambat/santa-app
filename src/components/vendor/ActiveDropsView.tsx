'use client';

import { CheckCircle2, PauseCircle, PlayCircle, XCircle } from 'lucide-react';
import type { VendorDropItem } from '@/components/vendor/QuickPostView';

interface ActiveDropsViewProps {
  drops: VendorDropItem[];
  onTogglePause: (id: string) => void;
  onMarkSoldOut: (id: string) => void;
}

export function ActiveDropsView({
  drops,
  onTogglePause,
  onMarkSoldOut,
}: ActiveDropsViewProps) {
  return (
    <div className="space-y-3 px-4 py-4 pb-10">
      <div className="flex items-center justify-between">
        <p className="text-xs font-extrabold tracking-wider text-ink-muted uppercase">
          Today&apos;s Drops ({drops.length})
        </p>
      </div>

      {drops.map((drop) => {
        const isPaused = drop.status === 'PAUSED';
        const isSoldOut = drop.status === 'SOLD_OUT';

        return (
          <article
            key={drop.id}
            className="rounded-2xl border-2 border-border-warm bg-surface p-4 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-black uppercase ${
                      isSoldOut
                        ? 'bg-ink/10 text-ink-muted'
                        : isPaused
                          ? 'bg-gold-soft text-ink'
                          : 'bg-fresh-soft text-fresh'
                    }`}
                  >
                    {isSoldOut ? 'SOLD OUT' : isPaused ? 'PAUSED' : 'LIVE'}
                  </span>
                  <span className="text-xs font-bold text-ink-muted">
                    {drop.pickupWindow}
                  </span>
                </div>

                <h2 className="mt-1.5 text-base font-black text-ink">
                  {drop.title}
                </h2>
                <p className="mt-1 text-sm font-extrabold text-urgency">
                  ₹{drop.flashPriceInr}{' '}
                  <span className="text-xs font-semibold text-ink-muted line-through">
                    ₹{drop.originalPriceInr}
                  </span>
                  <span className="ml-2 text-xs font-bold text-ink">
                    · {isSoldOut ? 0 : drop.quantity} left
                  </span>
                </p>
              </div>
            </div>

            {/* 1-Tap PAUSE & SOLD OUT Buttons */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => onTogglePause(drop.id)}
                className={`flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 text-xs font-black tracking-wide uppercase transition active:scale-[0.98] disabled:opacity-40 ${
                  isPaused
                    ? 'border-fresh bg-fresh-soft text-fresh'
                    : 'border-appetite bg-appetite-soft text-appetite'
                }`}
              >
                {isPaused ? (
                  <>
                    <PlayCircle className="h-4 w-4" />
                    RESUME
                  </>
                ) : (
                  <>
                    <PauseCircle className="h-4 w-4" />
                    PAUSE
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isSoldOut}
                onClick={() => onMarkSoldOut(drop.id)}
                className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 border-urgency bg-urgency-soft text-xs font-black tracking-wide text-urgency uppercase transition active:scale-[0.98] disabled:border-border-warm disabled:bg-canvas disabled:text-ink-muted"
              >
                {isSoldOut ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    SOLD OUT
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4" />
                    SOLD OUT
                  </>
                )}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}

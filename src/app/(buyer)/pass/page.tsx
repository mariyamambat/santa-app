import Link from 'next/link';
import { CheckCircle2, Clock, MapPin, ShieldCheck } from 'lucide-react';
import { getFlashDropById, MOCK_FLASH_DROPS } from '@/data/mockDrops';

interface PickupPassPageProps {
  searchParams: Promise<{
    dropId?: string;
    qty?: string;
    pin?: string;
    total?: string;
  }>;
}

export default async function PickupPassPage({
  searchParams,
}: PickupPassPageProps) {
  const { dropId, qty, pin, total } = await searchParams;
  const drop = getFlashDropById(dropId ?? MOCK_FLASH_DROPS[0].id);
  const quantity = Number(qty) || 1;
  const pickupPin = pin || '4829';
  const totalPaid = Number(total) || (drop ? drop.dropPriceInr * quantity : 89);

  return (
    <main className="flex min-h-dvh flex-col justify-between bg-canvas px-4 py-6">
      <div>
        <div className="flex items-center gap-2 text-fresh">
          <CheckCircle2 className="h-5 w-5" />
          <span className="text-xs font-extrabold tracking-wide uppercase">
            UPI Confirmed · Self-Pickup Pass
          </span>
        </div>

        <h1 className="mt-2 text-2xl font-black tracking-tight text-ink">
          You snagged it!
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Show this 4-digit Santa Pass at the counter during your pickup window.
        </p>

        {/* 4-Digit Pickup PIN Card */}
        <section className="mt-5 rounded-3xl border border-border-warm bg-surface p-6 text-center shadow-sm">
          <p className="text-xs font-bold tracking-widest text-ink-muted uppercase">
            Counter Pickup PIN
          </p>
          <p className="mt-2 font-mono text-5xl font-black tracking-[0.25em] text-urgency">
            {pickupPin}
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-fresh-soft px-3 py-1 text-xs font-bold text-fresh">
            <ShieldCheck className="h-3.5 w-3.5" />
            Paid ₹{totalPaid} · {quantity}x Reserved
          </div>
        </section>

        {drop && (
          <section className="mt-4 space-y-2.5 rounded-2xl border border-border-warm bg-surface p-4">
            <p className="text-sm font-extrabold text-ink">{drop.title}</p>
            <p className="text-xs font-semibold text-ink-muted">
              {drop.vendor.name}
            </p>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <Clock className="h-3.5 w-3.5 text-appetite" />
              Pickup: {drop.pickupWindowStart} – {drop.pickupWindowEnd}
            </div>
            <div className="flex items-start gap-1.5 text-xs text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-urgency" />
              <span>
                {drop.vendor.address} · {drop.vendor.pickupInstructions}
              </span>
            </div>
          </section>
        )}
      </div>

      <Link
        href="/"
        className="mt-6 block w-full rounded-2xl border border-border-warm bg-surface py-3.5 text-center text-sm font-extrabold text-ink transition hover:border-appetite"
      >
        Back to Flash Drops
      </Link>
    </main>
  );
}

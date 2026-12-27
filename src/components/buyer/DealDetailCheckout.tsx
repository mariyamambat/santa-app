'use client';

import { useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  Clock,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { FlashDropWithVendor } from '@/types/santa';
import { supabase } from '@/lib/supabase';

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    email?: string;
  };
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
  handler: (response: RazorpayHandlerResponse) => void | Promise<void>;
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface DealDetailCheckoutProps {
  drop: FlashDropWithVendor;
}

export function DealDetailCheckout({ drop }: DealDetailCheckoutProps) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const maxQty = Math.max(1, drop.remainingQuantity);
  const totalPrice = drop.dropPriceInr * quantity;
  const totalSavings = (drop.originalPriceInr - drop.dropPriceInr) * quantity;

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${drop.vendor.name}, ${drop.vendor.address}`,
  )}`;

  const handleRazorpayCheckout = async () => {
    if (isProcessing) return;
    setErrorMsg(null);
    setIsProcessing(true);

    try {
      let accessToken: string | undefined;
      let buyerId: string | undefined;
      let buyerEmail: string | undefined;

      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!session?.user) {
          router.push(`/login?next=${encodeURIComponent(`/deal/${drop.id}`)}`);
          return;
        }

        accessToken = session.access_token;
        buyerId = session.user.id;
        buyerEmail = session.user.email;
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
      }

      const createRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          dealId: drop.id,
          quantity,
          buyerId,
        }),
      });

      const createData = (await createRes.json()) as {
        orderId?: string;
        amount?: number;
        currency?: string;
        dbOrderId?: string;
        error?: string;
      };

      if (!createRes.ok || !createData.orderId || !createData.dbOrderId) {
        setErrorMsg(
          createData.error ?? 'Could not initiate Razorpay checkout.',
        );
        setIsProcessing(false);
        return;
      }

      const rzpKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!rzpKey || !window.Razorpay || !scriptLoaded) {
        setErrorMsg(
          'Razorpay Checkout is still loading or NEXT_PUBLIC_RAZORPAY_KEY_ID is missing.',
        );
        setIsProcessing(false);
        return;
      }

      const { orderId, amount, currency, dbOrderId } = createData;

      const rzp = new window.Razorpay({
        key: rzpKey,
        amount: amount ?? totalPrice * 100,
        currency: currency ?? 'INR',
        name: 'Santa',
        description: `${quantity}x ${drop.title}`,
        order_id: orderId,
        prefill: {
          email: buyerEmail,
        },
        theme: {
          color: '#E53935',
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/payments/verify', {
              method: 'POST',
              headers,
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                dbOrderId,
              }),
            });

            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              dbOrderId?: string;
              pickupPin?: string;
              error?: string;
            };

            if (!verifyRes.ok || !verifyData.verified) {
              setErrorMsg(
                verifyData.error ?? 'Payment signature verification failed.',
              );
              setIsProcessing(false);
              return;
            }

            router.push(`/order/${verifyData.dbOrderId ?? dbOrderId}`);
          } catch {
            setErrorMsg('Could not verify payment. Please check My Orders.');
            setIsProcessing(false);
          }
        },
      });

      rzp.open();
    } catch {
      setErrorMsg('Unable to start checkout. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      {/* Hero Curated Photo + Floating Back Button */}
      <div className="relative h-64 w-full overflow-hidden bg-border-warm/40">
        <img
          src={drop.curatedImageUrl}
          alt={drop.title}
          className="h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/45 to-transparent"
          aria-hidden="true"
        />

        <Link
          href="/"
          aria-label="Back to Flash Drops"
          className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-surface/95 text-ink shadow-md backdrop-blur-sm transition hover:bg-surface"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>

        <span className="absolute right-4 bottom-4 rounded-full bg-urgency px-3 py-1 text-xs font-extrabold tracking-wide text-white shadow-sm">
          -{drop.discountPercent}% OFF
        </span>
      </div>

      {/* Main Content */}
      <main className="flex-1 space-y-4 px-4 pt-4 pb-28">
        {/* Shop Name, Pickup Window Badge & Title */}
        <section>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-ink-muted">
              <span>{drop.vendor.name}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-0.5 text-ink">
                <Star className="h-3.5 w-3.5 fill-gold text-gold" />
                {drop.vendor.rating.toFixed(1)}
              </span>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-bold text-ink">
              <Clock className="h-3 w-3 text-appetite" />
              {drop.pickupWindowStart} – {drop.pickupWindowEnd}
            </span>
          </div>

          <h1 className="mt-2 text-xl font-black tracking-tight text-ink">
            {drop.title}
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {drop.description}
          </p>

          {/* Strikethrough Original Price vs Bold Red Deal Price */}
          <div className="mt-3 flex items-baseline gap-2.5">
            <span className="text-3xl font-black text-urgency">
              ₹{drop.dropPriceInr}
            </span>
            <span className="text-base font-semibold text-ink-muted line-through">
              ₹{drop.originalPriceInr}
            </span>
            <span className="rounded-full bg-urgency-soft px-2 py-0.5 text-[11px] font-bold text-urgency">
              Save ₹{drop.originalPriceInr - drop.dropPriceInr}
            </span>
          </div>
        </section>

        {/* Live Batch Photo Section (Trust Layer) */}
        <section
          aria-label="Live Batch Photo"
          className="rounded-2xl border border-border-warm bg-surface p-3.5 shadow-[0_2px_10px_rgba(26,26,26,0.03)]"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-ink uppercase">
              <Camera className="h-3.5 w-3.5 text-appetite" />
              Live Batch Photo
            </span>
            <span className="rounded-full bg-appetite-soft px-2.5 py-0.5 text-[11px] font-bold text-appetite">
              {drop.conditionTag}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-border-warm bg-canvas">
              <img
                src={drop.liveBatchPhotoUrl}
                alt={`Live batch photo from ${drop.vendor.name}`}
                className="h-full w-full object-cover brightness-105 contrast-[1.03]"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs leading-snug font-medium text-ink">
                &ldquo;{drop.vendorBatchNote}&rdquo;
              </p>
              <p className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-fresh">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified today by {drop.vendor.name}
              </p>
            </div>
          </div>
        </section>

        {/* Quantity Selector */}
        <section className="flex items-center justify-between rounded-2xl border border-border-warm bg-surface px-4 py-3">
          <div>
            <p className="text-sm font-bold text-ink">Quantity</p>
            <p className="text-xs font-semibold text-appetite">
              Only {drop.remainingQuantity} left in this lot
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-canvas text-ink transition hover:border-appetite disabled:opacity-40"
            >
              <Minus className="h-4 w-4" />
            </button>

            <span className="w-5 text-center text-base font-extrabold text-ink">
              {quantity}
            </span>

            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty}
              aria-label="Increase quantity"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-canvas text-ink transition hover:border-appetite disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Pickup Info Note + Subtle Open in Maps Link */}
        <section className="rounded-2xl border border-border-warm bg-surface p-4">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-urgency" />
            <div className="flex-1">
              <p className="text-xs font-bold text-ink">
                Self-pickup only · Show your Santa Pass at the counter.
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                {drop.vendor.address} ({drop.vendor.landmark})
              </p>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-appetite hover:underline"
              >
                <MapPin className="h-3.5 w-3.5" />
                Open in Maps
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </section>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl bg-urgency-soft px-4 py-3 text-xs font-bold text-urgency"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </main>

      {/* Sticky Bottom Checkout Bar */}
      <footer className="sticky bottom-0 z-30 border-t border-border-warm bg-surface/95 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold text-ink-muted">
              Razorpay UPI · Save ₹{totalSavings}
            </p>
            <p className="text-xl font-black text-ink">₹{totalPrice}</p>
          </div>

          <button
            type="button"
            onClick={handleRazorpayCheckout}
            disabled={isProcessing}
            className="flex-1 rounded-2xl bg-urgency px-5 py-3.5 text-center text-sm font-extrabold text-white shadow-sm transition hover:bg-urgency-hover active:scale-[0.99] disabled:opacity-75"
          >
            {isProcessing
              ? 'Opening Razorpay...'
              : `Grab Deal · ₹${totalPrice}`}
          </button>
        </div>
      </footer>
    </div>
  );
}
